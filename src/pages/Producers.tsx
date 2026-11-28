import { useState } from 'react'
import { useDB } from '../store/db'
import { CATEGORIES } from '../config/categories'
import { CITIES } from '../config/locations'
import { ProducerCard } from '../components/ProducerCard'
import { EmptyState } from '../components/ui'

export default function Producers() {
  const users = useDB((db) => db.users)
  const [category, setCategory] = useState('')
  const [city, setCity] = useState('')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [q, setQ] = useState('')

  const list = users.filter((u) => {
    const p = u.producer
    if (u.role !== 'producer' || !p?.plan) return false
    if (category && p.category !== category) return false
    if (city && u.city !== city) return false
    if (verifiedOnly && p.verification !== 'verified') return false
    if (q && !`${u.name} ${p.headline} ${u.neighborhood}`.toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Produtores culturais</h1>
          <p className="muted">Trancistas, ateliês, grupos, mestres, cozinheiras e feiras da cultura afro-brasileira.</p>
        </div>
      </div>
      <div className="card row" style={{ marginBottom: 16 }}>
        <input className="input" style={{ flex: '1 1 220px' }} placeholder="Buscar por nome ou bairro" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" style={{ flex: '1 1 180px' }} value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">Todas as cidades</option>
          {CITIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} /> Só verificados
        </label>
      </div>
      <div className="chip-row scroll-mobile" style={{ marginBottom: 20 }}>
        <button className={`chip ${category === '' ? 'active' : ''}`} onClick={() => setCategory('')}>
          Todas
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`chip ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>
            {c.name}
          </button>
        ))}
      </div>
      {list.length ? (
        <div className="grid grid-3">
          {list.map((p) => (
            <ProducerCard key={p.id} producer={p} />
          ))}
        </div>
      ) : (
        <EmptyState icon="users" title="Nenhum produtor encontrado" />
      )}
    </>
  )
}
