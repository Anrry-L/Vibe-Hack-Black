import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDB } from '../store/db'
import { searchEvents, type EventFilters } from '../services/events'
import { CATEGORIES } from '../config/categories'
import { CITIES, LOCATIONS } from '../config/locations'
import { ACCESSIBILITY } from '../config/accessibility'
import { CULTURES } from '../config/cultures'
import { EventCard } from '../components/EventCard'
import { EmptyState } from '../components/ui'

export default function Events() {
  const [params, setParams] = useSearchParams()
  const events = useDB((db) => db.events)
  const users = useDB((db) => db.users)

  const filters: EventFilters = {
    q: params.get('q') ?? '',
    city: params.get('cidade') ?? '',
    neighborhood: params.get('bairro') ?? '',
    category: params.get('categoria') ?? '',
    culture: params.get('cultura') ?? '',
    dateFrom: params.get('data') ?? '',
    price: (params.get('preco') as EventFilters['price']) ?? '',
    accessibility: params.get('acess')?.split(',').filter(Boolean) ?? [],
  }

  const results = useMemo(() => searchEvents(events, users, filters), [events, users, params.toString()]) // eslint-disable-line

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'cidade') next.delete('bairro')
    setParams(next, { replace: true })
  }

  const toggleAccess = (id: string) => {
    const list = filters.accessibility!.includes(id)
      ? filters.accessibility!.filter((a) => a !== id)
      : [...filters.accessibility!, id]
    set('acess', list.join(','))
  }

  const neighborhoods = filters.city ? LOCATIONS[filters.city] ?? [] : []

  return (
    <div className="sidebar-layout">
      <aside className="card">
        <h3>Filtros</h3>
        <div className="field">
          <label htmlFor="q">Busca</label>
          <input id="q" placeholder="maracatu, tranças..." value={filters.q} onChange={(e) => set('q', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cidade">Cidade</label>
          <select id="cidade" value={filters.city} onChange={(e) => set('cidade', e.target.value)}>
            <option value="">Todas</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="bairro">Bairro</label>
          <select id="bairro" value={filters.neighborhood} disabled={!filters.city} onChange={(e) => set('bairro', e.target.value)}>
            <option value="">{filters.city ? 'Todos' : 'Escolha a cidade'}</option>
            {neighborhoods.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="categoria">Categoria</label>
          <select id="categoria" value={filters.category} onChange={(e) => set('categoria', e.target.value)}>
            <option value="">Todas</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cultura">Cultura</label>
          <select id="cultura" value={filters.culture} onChange={(e) => set('cultura', e.target.value)}>
            <option value="">Todas</option>
            {CULTURES.filter((c) => c.active).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="data">A partir de</label>
          <input id="data" type="date" value={filters.dateFrom} onChange={(e) => set('data', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="preco">Preço</label>
          <select id="preco" value={filters.price} onChange={(e) => set('preco', e.target.value)}>
            <option value="">Qualquer</option>
            <option value="gratis">Gratuito</option>
            <option value="ate30">Até R$ 30</option>
            <option value="ate60">Até R$ 60</option>
          </select>
        </div>
        <div className="field">
          <label>Acessibilidade</label>
          {ACCESSIBILITY.map((a) => (
            <label key={a.id} className="check">
              <input type="checkbox" checked={filters.accessibility!.includes(a.id)} onChange={() => toggleAccess(a.id)} />
              {a.label}
            </label>
          ))}
        </div>
        <button className="btn btn-ghost btn-sm btn-block" onClick={() => setParams({}, { replace: true })}>
          Limpar filtros
        </button>
      </aside>

      <section>
        <div className="row between" style={{ marginBottom: 16 }}>
          <h1 style={{ margin: 0 }}>Eventos</h1>
          <span className="muted">
            {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
          </span>
        </div>
        {results.length ? (
          <div className="grid grid-2">
            {results.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        ) : (
          <div className="card">
            <EmptyState emoji="🧺" title="Nenhum evento encontrado">
              <p>Tente remover algum filtro ou buscar por outro termo.</p>
            </EmptyState>
          </div>
        )}
      </section>
    </div>
  )
}
