import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDB } from '../store/db'
import { searchEvents } from '../services/events'
import { CATEGORIES } from '../config/categories'
import { CULTURES } from '../config/cultures'
import { BRAND } from '../config/brand'
import { getPlan } from '../config/plans'
import { EventCard } from '../components/EventCard'
import { ProducerCard } from '../components/ProducerCard'
import { Thumb } from '../components/Thumb'
import { Icon } from '../components/Icon'
import logoDark from '../assets/brand/logo-dark.webp'

const QUICK = ['tranças', 'maracatu', 'dança afro', 'feira negra']

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const events = useDB((db) => db.events)
  const users = useDB((db) => db.users)
  const upcoming = searchEvents(events, users, {}).slice(0, 6)
  // Plano Comunidade ganha destaque na página inicial
  const producers = users
    .filter((u) => u.role === 'producer' && u.producer?.plan)
    .sort((a, b) => Number(getPlan(b.producer!.plan)?.id === 'comunidade') - Number(getPlan(a.producer!.plan)?.id === 'comunidade'))
    .slice(0, 3)

  const go = (term: string) => navigate(`/eventos?q=${encodeURIComponent(term)}`)

  return (
    <>
      <section className="hero">
        <div>
          <span className="hero-tag">{BRAND.meaning}</span>
          <h1>
            Tecendo raízes, <span>encontros</span> e futuros.
          </h1>
          <p>
            Encontre eventos, trancistas, ateliês, grupos de dança, mestres e feiras da cultura afro-brasileira no Recife. Quem faz a cultura ganha um
            lugar para ser encontrado, reconhecido e contratado.
          </p>
          <form
            className="hero-search"
            onSubmit={(e) => {
              e.preventDefault()
              go(q)
            }}
          >
            <Icon name="search" size={18} />
            <input placeholder='Busque "maracatu", "tranças", "Boa Vista"...' aria-label="Buscar eventos" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn">Buscar</button>
          </form>
          <div className="chip-row" style={{ marginTop: 14 }}>
            {QUICK.map((t) => (
              <button key={t} className="chip" onClick={() => go(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="hero-art">
          <img src={logoDark} alt="" />
        </div>
      </section>

      <div className="section-title">
        <h2>Explore por categoria</h2>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 140px), 1fr))', gap: 12 }}>
        {CATEGORIES.map((c) => (
          <Link key={c.id} to={`/eventos?categoria=${c.id}`} className="card card-link" style={{ padding: 10, gap: 8 }}>
            <Thumb category={c.id} seed="cat" label={c.name} />
            <strong className="small" style={{ padding: '0 4px 2px' }}>
              {c.name}
            </strong>
          </Link>
        ))}
      </div>

      <div className="section-title">
        <h2>Próximos eventos</h2>
        <Link to="/eventos">
          Ver todos <Icon name="arrowRight" size={16} />
        </Link>
      </div>
      <div className="grid grid-3">
        {upcoming.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </div>

      <div className="section-title">
        <h2>Produtores em destaque</h2>
        <Link to="/produtores">
          Ver todos <Icon name="arrowRight" size={16} />
        </Link>
      </div>
      <div className="grid grid-3">
        {producers.map((p) => (
          <ProducerCard key={p.id} producer={p} />
        ))}
      </div>

      <div className="section-title">
        <h2>Como a TECE funciona</h2>
      </div>
      <div className="grid grid-3">
        <div className="card feature-card">
          <span className="feature-icon">
            <Icon name="search" size={22} />
          </span>
          <h3>Para o público</h3>
          <p className="muted">Busque eventos e serviços por cidade, bairro, categoria, data, preço e acessibilidade. Comente, diga "Eu vou" e siga quem você admira.</p>
          <Link to="/cadastro" className="btn btn-outline btn-sm">
            Criar conta grátis
          </Link>
        </div>
        <div className="card feature-card">
          <span className="feature-icon">
            <Icon name="inbox" size={22} />
          </span>
          <h3>Para quem produz</h3>
          <p className="muted">Perfil permanente com portfólio, agenda, avaliações e selo de verificação. Receba pedidos de interesse e orçamento direto no painel.</p>
          <Link to="/planos" className="btn btn-outline btn-sm">
            Ver planos
          </Link>
        </div>
        <div className="card feature-card">
          <span className="feature-icon">
            <Icon name="link" size={22} />
          </span>
          <h3>Raiz → Presente</h3>
          <p className="muted">Cada perfil conta a origem da prática ao lado da oferta de hoje. Valoriza quem faz e ajuda a distinguir tradição de apropriação.</p>
          <Link to="/produtor/p_dandara" className="btn btn-outline btn-sm">
            Ver um exemplo
          </Link>
        </div>
      </div>

      <div className="section-title">
        <h2>Uma trama para muitas culturas</h2>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))' }}>
        {CULTURES.map((c) => (
          <div key={c.id} className={`card culture-card ${c.active ? '' : 'soon'}`}>
            <div className="row between" style={{ marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>{c.name}</h3>
              {!c.active && <span className="chip small">Em breve</span>}
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              {c.description}
            </p>
          </div>
        ))}
      </div>
    </>
  )
}
