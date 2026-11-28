import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useDB } from '../store/db'
import { searchEvents } from '../services/events'
import { DEFAULT_CENTER, distanceKm, eventCoords, formatKm } from '../config/geo'
import { CATEGORIES, getCategory } from '../config/categories'
import { formatDate, formatPrice } from '../utils/format'
import { useTheme } from '../hooks/useTheme'
import { Icon } from '../components/Icon'
import { EmptyState } from '../components/ui'

type GeoState = 'loading' | 'ok' | 'denied' | 'unsupported'

const RADII = [
  { km: 2, label: 'Até 2 km' },
  { km: 5, label: 'Até 5 km' },
  { km: 10, label: 'Até 10 km' },
  { km: 0, label: 'Todos' },
]

const TILES = {
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  light: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export default function MapPage() {
  const events = useDB((db) => db.events)
  const users = useDB((db) => db.users)
  const { theme } = useTheme()
  const [geo, setGeo] = useState<GeoState>('loading')
  const [me, setMe] = useState<[number, number]>(DEFAULT_CENTER)
  const [radius, setRadius] = useState(0)
  const [category, setCategory] = useState('')
  const [tilesFailed, setTilesFailed] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const mapEl = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const tiles = useRef<L.TileLayer | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)
  const markers = useRef<Record<string, L.Marker>>({})

  // 1. Localização atual
  const locate = () => {
    if (!('geolocation' in navigator)) return setGeo('unsupported')
    setGeo('loading')
    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setMe([pos.coords.latitude, pos.coords.longitude])
          setGeo('ok')
          setRadius((r) => r || 10)
        },
        () => setGeo('denied'),
        { enableHighAccuracy: true, timeout: 8000 },
      )
    } catch {
      setGeo('denied')
    }
  }
  useEffect(locate, [])

  // 2. Eventos com distância
  const list = useMemo(() => {
    return searchEvents(events, users, { category })
      .map((e) => ({ e, coords: eventCoords(e), km: distanceKm(me, eventCoords(e)) }))
      .filter((x) => !radius || x.km <= radius)
      .sort((a, b) => a.km - b.km)
  }, [events, users, category, me, radius])

  // 3. Cria o mapa uma vez
  useEffect(() => {
    if (!mapEl.current || map.current) return
    map.current = L.map(mapEl.current, { zoomControl: true, attributionControl: true }).setView(DEFAULT_CENTER, 13)
    layer.current = L.layerGroup().addTo(map.current)
    return () => {
      map.current?.remove()
      map.current = null
    }
  }, [])

  // 4. Camada de mapa conforme o tema
  useEffect(() => {
    if (!map.current) return
    tiles.current?.remove()
    tiles.current = L.tileLayer(TILES[theme], {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    })
      .on('tileerror', () => setTilesFailed(true))
      .on('tileload', () => setTilesFailed(false))
      .addTo(map.current)
  }, [theme])

  // 5. Pinos
  useEffect(() => {
    if (!map.current || !layer.current) return
    layer.current.clearLayers()
    markers.current = {}
    const meIcon = L.divIcon({ className: 'map-me', html: '<span></span>', iconSize: [22, 22] })
    L.marker(me, { icon: meIcon, zIndexOffset: 1000 })
      .bindTooltip(geo === 'ok' ? 'Você está aqui' : 'Marco Zero (centro do Recife)')
      .addTo(layer.current)
    if (geo === 'ok' && radius) L.circle(me, { radius: radius * 1000, className: 'map-radius' }).addTo(layer.current)
    for (const { e, coords, km } of list) {
      const icon = L.divIcon({ className: 'map-pin', html: `<span>${e.price <= 0 ? 'Grátis' : 'R$'}</span>`, iconSize: [44, 28], iconAnchor: [22, 28] })
      const m = L.marker(coords, { icon })
        .bindPopup(
          `<strong>${escapeHtml(e.title)}</strong><br/>${escapeHtml(formatDate(e.date))} · ${escapeHtml(e.time)} · ${escapeHtml(e.neighborhood)}<br/>${escapeHtml(formatPrice(e.price))} · ${escapeHtml(formatKm(km))}<br/><a href="#/evento/${encodeURIComponent(e.id)}">Ver evento</a>`,
        )
        .on('click', () => setSelected(e.id))
        .addTo(layer.current)
      markers.current[e.id] = m
    }
    const points: [number, number][] = [me, ...list.map((x) => x.coords)]
    if (points.length > 1) map.current.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 })
    else map.current.setView(me, 14)
  }, [list, me, geo, radius])

  const focus = (id: string) => {
    setSelected(id)
    const m = markers.current[id]
    if (m && map.current) {
      map.current.setView(m.getLatLng(), 15)
      m.openPopup()
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Perto de você</h1>
          <p className="muted">
            {geo === 'loading' && 'Buscando sua localização...'}
            {geo === 'ok' && 'Eventos ordenados pela distância de onde você está agora.'}
            {(geo === 'denied' || geo === 'unsupported') && 'Não conseguimos sua localização. Mostrando a partir do Marco Zero, no centro do Recife.'}
          </p>
        </div>
        {geo !== 'ok' && geo !== 'loading' && (
          <button className="btn btn-outline btn-sm" onClick={locate}>
            <Icon name="pin" size={15} /> Tentar localizar de novo
          </button>
        )}
      </div>

      <div className="chip-row scroll-mobile" style={{ marginBottom: 12 }}>
        {RADII.map((r) => (
          <button key={r.km} className={`chip ${radius === r.km ? 'active' : ''}`} onClick={() => setRadius(r.km)}>
            {r.label}
          </button>
        ))}
        <select className="input" style={{ width: 'auto', minHeight: 34, padding: '4px 12px', fontSize: 14 }} aria-label="Categoria" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Todas as categorias</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="map-layout">
        <div className="map-wrap card">
          <div ref={mapEl} className="map" role="application" aria-label="Mapa de eventos" />
          {tilesFailed && <div className="map-notice small">O fundo do mapa não carregou aqui (sem internet ou bloqueado), mas os pinos e a lista continuam funcionando.</div>}
        </div>
        <div className="card map-list">
          <strong className="small muted">
            {list.length} {list.length === 1 ? 'evento' : 'eventos'}
            {radius ? ` em até ${radius} km` : ''}
          </strong>
          {list.length ? (
            list.map(({ e, km }) => (
              <div key={e.id} className={`map-item ${selected === e.id ? 'on' : ''}`}>
                <button className="map-item-main" onClick={() => focus(e.id)}>
                  <span className="map-km">{formatKm(km)}</span>
                  <span className="map-item-info">
                    <strong>{e.title}</strong>
                    <span className="small muted">
                      {formatDate(e.date)} · {e.time} · {e.neighborhood} · {getCategory(e.category)?.name}
                    </span>
                  </span>
                </button>
                <Link to={`/evento/${e.id}`} className="btn btn-ghost btn-icon" aria-label={`Abrir ${e.title}`}>
                  <Icon name="arrowRight" size={17} />
                </Link>
              </div>
            ))
          ) : (
            <EmptyState icon="pin" title="Nada nesse raio">
              <button className="btn btn-sm" onClick={() => setRadius(0)}>
                Ver todos
              </button>
            </EmptyState>
          )}
        </div>
      </div>
    </>
  )
}
