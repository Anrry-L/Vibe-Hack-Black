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
import { Avatar, CategoryChip, Meta, VerifiedBadge } from '../components/ui'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { addDaysISO, formatDate, formatPrice, formatWeekday } from '../utils/format'
import { getCategory } from '../config/categories'
import { Icon } from '../components/Icon'
import logoDark from '../assets/brand/logo-dark.webp'

const QUICK = ['tranças', 'maracatu', 'dança afro', 'feira negra']

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const events = useDB((db) => db.events)
  const users = useDB((db) => db.users)
  const me = useCurrentUser()
  const upcoming = searchEvents(events, users, {})
  const upcoming30 = upcoming.filter((e) => e.date <= addDaysISO(30))
  const featured = [...upcoming.slice(0, 6)].sort((a, b) => b.going.length - a.going.length)[0]
  const agenda = upcoming.filter((e) => e.id !== featured?.id).slice(0, 5)
  const producersAll = users.filter((u) => u.role === 'producer' && u.producer?.plan)
  const verified = producersAll.filter((u) => u.producer?.verification === 'verified').length
  const neighborhoods = new Set(upcoming.map((e) => e.neighborhood)).size
  const freeCount = upcoming.filter((e) => e.price <= 0).length
  const recommended = me?.interests?.length ? upcoming.filter((e) => me.interests!.includes(e.category)).slice(0, 8) : []
  // Plano Comunidade ganha destaque na página inicial
  const ranked = [...producersAll].sort(
    (a, b) => Number(getPlan(b.producer!.plan)?.id === 'comunidade') - Number(getPlan(a.producer!.plan)?.id === 'comunidade'),
  )
  const spotlight = users.find((u) => u.id === 'p_dandara') ?? ranked[0]
  const others = ranked.filter((u) => u.id !== spotlight?.id).slice(0, 2)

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

      <section className="stats-strip" aria-label="A TECE em números">
        <div>
          <strong>{upcoming30.length}</strong>
          <span>eventos nos próximos 30 dias</span>
        </div>
        <div>
          <strong>{verified}</strong>
          <span>produtores verificados</span>
        </div>
        <div>
          <strong>{neighborhoods}</strong>
          <span>bairros com programação</span>
        </div>
        <div>
          <strong>{freeCount}</strong>
          <span>eventos gratuitos</span>
        </div>
      </section>

      {recommended.length > 0 && (
        <>
          <div className="section-title">
            <div>
              <span className="eyebrow">
                <Icon name="sparkle" size={14} /> Para você, {me!.name.split(' ')[0]}
              </span>
              <h2>Com base nos seus interesses</h2>
            </div>
            <Link to="/minha-conta">
              Ajustar interesses <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="h-scroll">
            {recommended.map((e) => (
              <div key={e.id} className="h-scroll-item">
                <EventCard event={e} />
              </div>
            ))}
          </div>
        </>
      )}

      <div className="section-title">
        <div>
          <span className="eyebrow">Agenda</span>
          <h2>O que rola nos próximos dias</h2>
        </div>
        <Link to="/eventos">
          Ver agenda completa <Icon name="arrowRight" size={16} />
        </Link>
      </div>
      <div className="agenda">
        {featured && (
          <Link to={`/evento/${featured.id}`} className="card card-link agenda-featured">
            <div className="cover">
              <Thumb category={featured.category} seed={featured.id} className="big" label={getCategory(featured.category)?.name} />
              <span className="pill left">Destaque</span>
            </div>
            <CategoryChip id={featured.category} />
            <h3 className="agenda-featured-title">{featured.title}</h3>
            <p className="muted small" style={{ margin: 0 }}>
              {featured.description}
            </p>
            <div className="meta-list" style={{ marginTop: 12 }}>
              <Meta icon="calendar">{formatWeekday(featured.date)}</Meta>
              <Meta icon="pin">
                {featured.neighborhood}, {featured.city}
              </Meta>
              <Meta icon="money">{formatPrice(featured.price)}</Meta>
            </div>
          </Link>
        )}
        <div className="card agenda-list">
          {agenda.map((e) => {
            const [, m, d] = e.date.split('-')
            return (
              <Link key={e.id} to={`/evento/${e.id}`} className="agenda-row">
                <div className="agenda-date">
                  <strong>{d}</strong>
                  <span>{formatDate(e.date, { month: 'short' })}</span>
                  <span className="sr-only">{m}</span>
                </div>
                <div className="agenda-info">
                  <strong>{e.title}</strong>
                  <span className="small muted">
                    {formatDate(e.date, { weekday: 'short' })} · {e.time} · {e.neighborhood}
                  </span>
                </div>
                <span className={`agenda-price ${e.price <= 0 ? 'free' : ''}`}>{formatPrice(e.price)}</span>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="section-title">
        <div>
          <span className="eyebrow">Categorias</span>
          <h2>Explore pelo que você ama</h2>
        </div>
      </div>
      <div className="h-scroll">
        {CATEGORIES.map((c) => (
          <Link key={c.id} to={`/eventos?categoria=${c.id}`} className="cat-tile">
            <Thumb category={c.id} seed="cat" label={c.name} />
            <span>{c.name}</span>
          </Link>
        ))}
      </div>

      {spotlight?.producer && (
        <>
          <div className="section-title">
            <div>
              <span className="eyebrow">Quem faz a cultura</span>
              <h2>Produtores em destaque</h2>
            </div>
            <Link to="/produtores">
              Ver todos <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="spotlight">
            <div className="spotlight-main">
              <div className="row nowrap" style={{ gap: 14 }}>
                <Avatar user={spotlight} size={64} />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.3rem' }}>{spotlight.name}</h3>
                  <VerifiedBadge status={spotlight.producer.verification} />
                  <div className="small" style={{ color: '#cbbfb3' }}>
                    {spotlight.neighborhood}, {spotlight.city}
                  </div>
                </div>
              </div>
              <span className="panel-label" style={{ marginTop: 20, display: 'block' }}>
                Raiz → Presente · {spotlight.producer.roots.title}
              </span>
              <blockquote>{spotlight.producer.roots.present}</blockquote>
              <Link to={`/produtor/${spotlight.id}`} className="btn" style={{ alignSelf: 'flex-start' }}>
                Conhecer o perfil
              </Link>
            </div>
            <div className="spotlight-side">
              {others.map((p) => (
                <ProducerCard key={p.id} producer={p} />
              ))}
            </div>
          </div>
        </>
      )}

      <section className="how">
        <h2>Como a TECE funciona</h2>
        <div className="how-grid">
          <div>
            <span className="feature-icon">
              <Icon name="search" size={22} />
            </span>
            <h3>Você encontra</h3>
            <p>Busque por cidade, bairro, categoria, data, preço e acessibilidade. Tudo num lugar só, sem depender de stories que somem.</p>
          </div>
          <div>
            <span className="feature-icon">
              <Icon name="hand" size={22} />
            </span>
            <h3>Você participa</h3>
            <p>Diga "Eu vou", comente, siga e avalie. A confiança vem de quem esteve lá e do selo de verificação.</p>
          </div>
          <div>
            <span className="feature-icon">
              <Icon name="money" size={22} />
            </span>
            <h3>A cultura gera renda</h3>
            <p>Pedidos de interesse e orçamento chegam direto no painel do produtor. Visibilidade que vira trabalho.</p>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div>
          <h2 style={{ margin: 0 }}>Você faz cultura afro-brasileira?</h2>
          <p className="muted" style={{ margin: '6px 0 0' }}>
            Crie seu perfil de Produtor Cultural e comece grátis no plano Raiz.
          </p>
        </div>
        <div className="row">
          <Link to="/planos" className="btn btn-outline">
            Ver planos
          </Link>
          <Link to="/cadastro" className="btn">
            Criar perfil grátis
          </Link>
        </div>
      </section>

      <div className="section-title">
        <div>
          <span className="eyebrow">Uma trama para muitas culturas</span>
          <h2>Feita para crescer com outras comunidades</h2>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))' }}>
        {CULTURES.map((c) => (
          <div key={c.id} className={`card culture-card ${c.active ? '' : 'soon'}`}>
            <div className="row between" style={{ marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>{c.name}</h3>
              <span className="chip small">{c.active ? 'Disponível' : 'Em breve'}</span>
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
