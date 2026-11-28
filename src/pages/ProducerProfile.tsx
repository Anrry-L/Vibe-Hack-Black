import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { followersOf, toggleConnection, toggleFollow } from '../services/users'
import { addReview, ratingOf } from '../services/social'
import { acceptsQuotes, createRequest } from '../services/requests'
import { todayISO, timeAgo } from '../utils/format'
import { getCulture } from '../config/cultures'
import { getPlan } from '../config/plans'
import type { RequestType } from '../types'
import { RootsSection } from '../components/RootsSection'
import { EventCard } from '../components/EventCard'
import { PostCard } from '../components/PostCard'
import { ProducerCard } from '../components/ProducerCard'
import { Avatar, CategoryChip, EmptyState, Meta, Stars, VerifiedBadge } from '../components/ui'
import { Media } from '../components/Media'
import { Icon } from '../components/Icon'

type Tab = 'sobre' | 'agenda' | 'portfolio' | 'publicacoes' | 'avaliacoes' | 'conexoes'

export default function ProducerProfile() {
  const { id } = useParams()
  const me = useCurrentUser()
  const users = useDB((db) => db.users)
  const allEvents = useDB((db) => db.events)
  const allPosts = useDB((db) => db.posts)
  const reviews = useDB((db) => db.reviews)
  const [tab, setTab] = useState<Tab>('sobre')

  const producer = users.find((u) => u.id === id && u.role === 'producer')
  if (!producer?.producer) {
    return (
      <EmptyState title="Perfil não encontrado">
        <Link to="/produtores">Ver produtores</Link>
      </EmptyState>
    )
  }
  const p = producer.producer
  const isMe = me?.id === producer.id
  const events = allEvents.filter((e) => e.producerId === producer.id && e.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))
  const posts = allPosts.filter((x) => x.producerId === producer.id)
  const myReviews = reviews.filter((r) => r.producerId === producer.id)
  const { avg, count } = ratingOf(producer.id, reviews)
  const followers = followersOf(producer.id, users)
  const connections = users.filter((u) => p.connections.includes(u.id))
  const following = me ? me.following.includes(producer.id) : false
  const connected = me?.producer ? me.producer.connections.includes(producer.id) : false
  const plan = getPlan(p.plan)

  const tabs: [Tab, string][] = [
    ['sobre', 'Sobre'],
    ['agenda', `Agenda (${events.length})`],
    ['portfolio', 'Portfólio'],
    ['publicacoes', `Publicações (${posts.length})`],
    ['avaliacoes', `Avaliações (${count})`],
    ['conexoes', `Conexões (${connections.length})`],
  ]

  return (
    <div className="two-col">
      <div className="stack">
        <div className="card profile-card">
          <div className="profile-banner">
            <Media category={p.category} seed={producer.id} label={producer.name} width={1200} />
          </div>
          <div className="profile-body">
          <div className="profile-head">
            <Avatar user={producer} size={96} />
            <div className="actions">
              {isMe ? (
                <Link to="/painel" className="btn btn-outline btn-sm">
                  Editar no painel
                </Link>
              ) : me ? (
                <>
                  <button className={`btn btn-sm ${following ? 'btn-outline' : ''}`} onClick={() => toggleFollow(me.id, producer.id)}>
                    <Icon name={following ? 'check' : 'plus'} size={16} /> {following ? 'Seguindo' : 'Seguir'}
                  </button>
                  {me.role === 'producer' && (
                    <button className="btn btn-sm btn-outline" onClick={() => toggleConnection(me.id, producer.id)}>
                      <Icon name={connected ? 'check' : 'link'} size={16} /> {connected ? 'Conectado' : 'Conectar'}
                    </button>
                  )}
                </>
              ) : (
                <Link to="/entrar" className="btn btn-sm">
                  <Icon name="plus" size={16} /> Seguir
                </Link>
              )}
            </div>
          </div>
          <div className="profile-title">
            <div className="row" style={{ gap: 10 }}>
              <h1>{producer.name}</h1>
              {plan && plan.id !== 'raiz' && <span className="badge-plan">{plan.name}</span>}
            </div>
            <VerifiedBadge status={p.verification} showPending={isMe} />
          </div>
          <p style={{ fontSize: '1.05rem', margin: '10px 0 8px' }}>{p.headline}</p>
          <div className="meta-list">
            <Meta icon="pin">
              {producer.neighborhood}, {producer.city}
            </Meta>
            <Meta icon="users">{followers.length} seguidores</Meta>
            <Meta icon="link">{connections.length} conexões</Meta>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <CategoryChip id={p.category} />
            <span className="chip">{getCulture(p.culture)?.name}</span>
            <Stars value={avg} count={count} />
          </div>

          <div className="tabs">
            {tabs.map(([key, label]) => (
              <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
                {label}
              </button>
            ))}
          </div>

          {tab === 'sobre' && (
            <div className="stack" style={{ gap: 24 }}>
              {producer.bio && <p style={{ margin: 0 }}>{producer.bio}</p>}
              <RootsSection roots={p.roots} />
              {p.services.length > 0 && (
                <section>
                  <h2>Serviços e ofertas</h2>
                  <div>
                    {p.services.map((s) => (
                      <div key={s.name} className="service-row">
                        <span>{s.name}</span>
                        <strong>{s.price}</strong>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <section>
                <h2>Território</h2>
                <p className="muted" style={{ margin: 0 }}>
                  {p.territory}
                </p>
                <div className="row small" style={{ marginTop: 8 }}>
                  {p.instagram && (
                    <span className="chip">
                      <Icon name="camera" size={14} /> {p.instagram}
                    </span>
                  )}
                  {p.whatsapp && me && (
                    <span className="chip">
                      <Icon name="phone" size={14} /> {p.whatsapp}
                    </span>
                  )}
                </div>
              </section>
            </div>
          )}

          {tab === 'agenda' &&
            (events.length ? (
              <div className="grid grid-2">
                {events.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            ) : (
              <EmptyState icon="calendar" title="Nenhum evento agendado" />
            ))}

          {tab === 'portfolio' &&
            (p.portfolio.length ? (
              <div className="grid grid-3">
                {p.portfolio.map((item) => (
                  <div key={item.title} className="portfolio-item">
                    <Media category={p.category} seed={item.title} label={item.title} width={600} />
                    <strong className="small">{item.title}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon="camera" title="Portfólio vazio" />
            ))}

          {tab === 'publicacoes' &&
            (posts.length ? (
              <div className="stack">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <EmptyState icon="comment" title="Nenhuma publicação ainda" />
            ))}

          {tab === 'avaliacoes' && (
            <div className="stack">
              {me && !isMe && <ReviewForm producerId={producer.id} />}
              {myReviews.map((r) => {
                const author = users.find((u) => u.id === r.authorId)
                if (!author) return null
                return (
                  <div key={r.id} className="comment">
                    <Avatar user={author} size={36} />
                    <div style={{ flex: 1 }}>
                      <div className="row between">
                        <strong>{author.name}</strong>
                        <span className="small muted">{timeAgo(r.createdAt)}</span>
                      </div>
                      <Stars value={r.rating} />
                      <p style={{ margin: '4px 0 0' }}>{r.text}</p>
                    </div>
                  </div>
                )
              })}
              {!myReviews.length && <EmptyState icon="star" title="Ainda sem avaliações" />}
            </div>
          )}

          {tab === 'conexoes' &&
            (connections.length ? (
              <div className="grid grid-2">
                {connections.map((c) => (
                  <ProducerCard key={c.id} producer={c} />
                ))}
              </div>
            ) : (
              <EmptyState icon="users" title="Nenhuma conexão ainda" />
            ))}
          </div>
        </div>
      </div>

      <aside className="stack sticky">
        {!isMe && <RequestBox producerId={producer.id} />}
        <div className="card">
          <h3>Seguidores</h3>
          <div className="row" style={{ gap: 6 }}>
            {followers.slice(0, 10).map((f) => (
              <span key={f.id} title={f.name}>
                <Avatar user={f} size={32} />
              </span>
            ))}
            {!followers.length && <span className="muted small">Seja a primeira pessoa a seguir.</span>}
          </div>
        </div>
      </aside>
    </div>
  )
}

function ReviewForm({ producerId }: { producerId: string }) {
  const me = useCurrentUser()!
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)
  if (done) return <div className="success">Obrigado pela avaliação!</div>
  return (
    <form
      className="card"
      style={{ boxShadow: 'none', background: 'var(--c-muted)' }}
      onSubmit={(e) => {
        e.preventDefault()
        addReview(me, producerId, rating, text.trim())
        setDone(true)
      }}
    >
      <strong>Deixe sua avaliação</strong>
      <div className="star-input">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)} aria-label={`${n} estrelas`}>
            <Icon name="star" size={26} filled />
          </button>
        ))}
      </div>
      <div className="field">
        <textarea placeholder="Como foi sua experiência?" value={text} onChange={(e) => setText(e.target.value)} required />
      </div>
      <button className="btn btn-sm">Publicar avaliação</button>
    </form>
  )
}

function RequestBox({ producerId }: { producerId: string }) {
  const me = useCurrentUser()
  const producer = useDB((db) => db.users.find((u) => u.id === producerId))!
  const quotes = acceptsQuotes(producer)
  const services = producer.producer?.services ?? []
  const [type, setType] = useState<RequestType>(quotes ? 'orcamento' : 'interesse')
  const [service, setService] = useState(services[0]?.name ?? '')
  const [message, setMessage] = useState('')
  const [date, setDate] = useState('')
  const [sent, setSent] = useState(false)

  if (!me) {
    return (
      <div className="card">
        <h3>Contratar ou participar</h3>
        <p className="small muted">Entre para enviar um pedido de interesse ou orçamento.</p>
        <Link to="/entrar" className="btn btn-block">
          Entrar
        </Link>
      </div>
    )
  }

  if (sent) {
    return (
      <div className="card">
        <div className="success">
          <strong>Pedido enviado!</strong> {producer.name} vai receber no painel e responder por aqui.
        </div>
        <Link to="/minha-conta" className="btn btn-ghost btn-sm btn-block" style={{ marginTop: 10 }}>
          Acompanhar meus pedidos
        </Link>
      </div>
    )
  }

  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault()
        createRequest(me, producer, { type, service, message, preferredDate: date })
        setSent(true)
      }}
    >
      <h3>Contratar ou participar</h3>
      <div className="row" style={{ marginBottom: 12 }}>
        <button type="button" className={`chip ${type === 'interesse' ? 'active' : ''}`} onClick={() => setType('interesse')}>
          Tenho interesse
        </button>
        {quotes && (
          <button type="button" className={`chip ${type === 'orcamento' ? 'active' : ''}`} onClick={() => setType('orcamento')}>
            Pedir orçamento
          </button>
        )}
      </div>
      {services.length > 0 && (
        <div className="field">
          <label htmlFor="srv">Serviço</label>
          <select id="srv" value={service} onChange={(e) => setService(e.target.value)}>
            {services.map((s) => (
              <option key={s.name}>{s.name}</option>
            ))}
          </select>
        </div>
      )}
      {type === 'orcamento' && (
        <div className="field">
          <label htmlFor="dt">Data desejada</label>
          <input id="dt" type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      )}
      <div className="field">
        <label htmlFor="msg">Mensagem</label>
        <textarea id="msg" required placeholder="Conte o que você precisa..." value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      <button className="btn btn-block">{type === 'orcamento' ? 'Enviar pedido de orçamento' : 'Enviar interesse'}</button>
    </form>
  )
}
