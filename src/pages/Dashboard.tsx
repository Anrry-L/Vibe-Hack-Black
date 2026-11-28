import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { assertCanPublishEvent, createEvent, deleteEvent, PermissionError } from '../services/events'
import { replyRequest } from '../services/requests'
import { requestVerification, updateProducer, updateProfile, followersOf } from '../services/users'
import { ratingOf } from '../services/social'
import { getPlan } from '../config/plans'
import { CATEGORIES } from '../config/categories'
import { CULTURES } from '../config/cultures'
import { CITIES, LOCATIONS } from '../config/locations'
import { ACCESSIBILITY } from '../config/accessibility'
import { formatDate, formatPrice, timeAgo, todayISO } from '../utils/format'
import type { ServiceRequest, User } from '../types'
import { Avatar, EmptyState, Stars, VerifiedBadge } from '../components/ui'

type Tab = 'resumo' | 'pedidos' | 'eventos' | 'perfil'

export default function Dashboard() {
  const me = useCurrentUser()!
  const [tab, setTab] = useState<Tab>('resumo')
  const plan = getPlan(me.producer?.plan)

  if (!plan) {
    return (
      <div className="card center" style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ fontSize: '3rem' }}>🔒</div>
        <h1>Ative seu perfil de Produtor</h1>
        <p className="muted">Para publicar eventos e receber pedidos, escolha um plano. O plano Raiz é gratuito.</p>
        <Link to="/planos" className="btn">
          Escolher plano
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="row between" style={{ marginBottom: 8 }}>
        <div className="row">
          <Avatar user={me} size={52} />
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Painel de {me.name}</h1>
            <div className="row small">
              <span className="badge-plan">Plano {plan.name}</span>
              <VerifiedBadge status={me.producer?.verification} showPending />
            </div>
          </div>
        </div>
        <div className="row">
          <Link to={`/produtor/${me.id}`} className="btn btn-ghost btn-sm">
            Ver perfil público
          </Link>
          <Link to="/feed" className="btn btn-outline btn-sm">
            Publicar no feed
          </Link>
        </div>
      </div>
      <div className="tabs">
        {(
          [
            ['resumo', 'Visão geral'],
            ['pedidos', 'Pedidos'],
            ['eventos', 'Meus eventos'],
            ['perfil', 'Editar perfil'],
          ] as [Tab, string][]
        ).map(([k, l]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'resumo' && <Overview me={me} goTo={setTab} />}
      {tab === 'pedidos' && <Requests me={me} />}
      {tab === 'eventos' && <MyEvents me={me} />}
      {tab === 'perfil' && <EditProfile me={me} />}
    </>
  )
}

function Overview({ me, goTo }: { me: User; goTo: (t: Tab) => void }) {
  const users = useDB((db) => db.users)
  const events = useDB((db) => db.events).filter((e) => e.producerId === me.id)
  const requests = useDB((db) => db.requests).filter((r) => r.producerId === me.id)
  const reviews = useDB((db) => db.reviews)
  const plan = getPlan(me.producer!.plan)!
  const { avg, count } = ratingOf(me.id, reviews)
  const going = events.reduce((s, e) => s + e.going.length, 0)
  const newReq = requests.filter((r) => r.status === 'novo').length
  const verification = me.producer!.verification

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="grid grid-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
        <div className="stat">
          <span className="small muted">Pedidos novos</span>
          <strong>{newReq}</strong>
        </div>
        <div className="stat">
          <span className="small muted">Confirmações "Eu vou"</span>
          <strong>{going}</strong>
        </div>
        <div className="stat">
          <span className="small muted">Seguidores</span>
          <strong>{followersOf(me.id, users).length}</strong>
        </div>
        <div className="stat">
          <span className="small muted">Conexões</span>
          <strong>{me.producer!.connections.length}</strong>
        </div>
        <div className="stat">
          <span className="small muted">Avaliação</span>
          <strong>{count ? avg.toFixed(1) : '–'}</strong>
          <Stars value={avg} />
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div className="card">
          <h3>Pedidos recentes</h3>
          {requests.slice(0, 3).map((r) => (
            <RequestRow key={r.id} r={r} />
          ))}
          {!requests.length && <p className="muted">Nenhum pedido ainda. Complete seu perfil para aparecer melhor nas buscas.</p>}
          <button className="btn btn-ghost btn-sm" onClick={() => goTo('pedidos')}>
            Ver todos →
          </button>
        </div>
        <div className="stack">
          <div className="card">
            <h3>Seu plano: {plan.name}</h3>
            <ul className="small" style={{ paddingLeft: 18 }}>
              {plan.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {plan.id !== 'comunidade' && (
              <Link to="/planos" className="btn btn-sm">
                Fazer upgrade
              </Link>
            )}
          </div>
          <div className="card">
            <h3>Selo de verificação</h3>
            {verification === 'verified' && <p className="success">✔ Seu perfil é verificado pela curadoria da TECE.</p>}
            {verification === 'pending' && <p className="notice small">Solicitação em análise pela curadoria da comunidade.</p>}
            {verification === 'none' &&
              (plan.limits.canRequestVerification ? (
                <>
                  <p className="small muted">O selo mostra ao público que você é quem faz, não quem só usa a estética.</p>
                  <button className="btn btn-green btn-sm" onClick={() => requestVerification(me.id)}>
                    Solicitar verificação
                  </button>
                </>
              ) : (
                <p className="small muted">
                  Disponível a partir do plano Semente. <Link to="/planos">Ver planos</Link>
                </p>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function RequestRow({ r }: { r: ServiceRequest }) {
  const from = useDB((db) => db.users.find((u) => u.id === r.fromUserId))
  return (
    <div className="comment">
      {from && <Avatar user={from} size={32} />}
      <div style={{ flex: 1 }}>
        <div className="row between small">
          <strong>{from?.name}</strong>
          <span className={`status status-${r.status}`}>{r.status}</span>
        </div>
        <div className="small muted">
          {r.type === 'orcamento' ? 'Orçamento' : 'Interesse'} · {r.service} · {timeAgo(r.createdAt)}
        </div>
      </div>
    </div>
  )
}

function Requests({ me }: { me: User }) {
  const users = useDB((db) => db.users)
  const requests = useDB((db) => db.requests).filter((r) => r.producerId === me.id)
  const [replies, setReplies] = useState<Record<string, string>>({})
  if (!requests.length) return <EmptyState emoji="📨" title="Nenhum pedido ainda" />
  return (
    <div className="stack">
      {requests.map((r) => {
        const from = users.find((u) => u.id === r.fromUserId)
        return (
          <div key={r.id} className="card">
            <div className="row between">
              <div className="row">
                {from && <Avatar user={from} size={40} />}
                <div>
                  <strong>{from?.name}</strong>
                  <div className="small muted">
                    {from?.neighborhood}, {from?.city} · {timeAgo(r.createdAt)}
                  </div>
                </div>
              </div>
              <div className="row">
                <span className="chip">{r.type === 'orcamento' ? '💰 Orçamento' : '✋ Interesse'}</span>
                <span className={`status status-${r.status}`}>{r.status}</span>
              </div>
            </div>
            <p>
              <strong>{r.service}</strong>
              {r.preferredDate && <span className="muted"> · para {formatDate(r.preferredDate, { day: '2-digit', month: 'long' })}</span>}
              <br />
              {r.message}
            </p>
            {r.reply && (
              <div className="comment-body small" style={{ marginBottom: 10 }}>
                <strong>Sua resposta:</strong> {r.reply}
              </div>
            )}
            {r.status !== 'fechado' && (
              <form
                className="row"
                style={{ flexWrap: 'nowrap' }}
                onSubmit={(e) => {
                  e.preventDefault()
                  replyRequest(me.id, r.id, replies[r.id] ?? '')
                  setReplies((x) => ({ ...x, [r.id]: '' }))
                }}
              >
                <input
                  className="input"
                  placeholder={r.type === 'orcamento' ? 'Responda com valor, prazo e disponibilidade...' : 'Responda ao interesse...'}
                  value={replies[r.id] ?? ''}
                  onChange={(e) => setReplies((x) => ({ ...x, [r.id]: e.target.value }))}
                />
                <button className="btn btn-sm" disabled={!(replies[r.id] ?? '').trim()}>
                  Responder
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => replyRequest(me.id, r.id, '', 'fechado')}>
                  Concluir
                </button>
              </form>
            )}
          </div>
        )
      })}
    </div>
  )
}

const EMPTY_EVENT = {
  title: '',
  description: '',
  category: '',
  city: 'Recife',
  neighborhood: LOCATIONS.Recife[0],
  address: '',
  date: '',
  time: '19:00',
  price: '0',
  accessibility: [] as string[],
}

function MyEvents({ me }: { me: User }) {
  const navigate = useNavigate()
  const events = useDB((db) => db.events)
    .filter((e) => e.producerId === me.id)
    .sort((a, b) => b.date.localeCompare(a.date))
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_EVENT, category: me.producer!.category, city: me.city, neighborhood: me.neighborhood })
  const [error, setError] = useState('')
  const set = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v, ...(k === 'city' ? { neighborhood: LOCATIONS[v]?.[0] ?? '' } : {}) }))

  const open = () => {
    try {
      assertCanPublishEvent(me)
      setError('')
      setShowForm(true)
    } catch (e) {
      setError(e instanceof PermissionError ? e.message : 'Erro')
    }
  }

  return (
    <div className="stack">
      <div className="row between">
        <h2 style={{ margin: 0 }}>Meus eventos</h2>
        {!showForm && (
          <button className="btn" onClick={open}>
            + Publicar evento
          </button>
        )}
      </div>
      {error && (
        <div className="notice row between">
          <span>{error}</span>
          <Link to="/planos" className="btn btn-sm">
            Ver planos
          </Link>
        </div>
      )}
      {showForm && (
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault()
            try {
              const ev = createEvent(me, {
                ...form,
                culture: me.producer!.culture,
                price: Number(form.price) || 0,
                emoji: CATEGORIES.find((c) => c.id === form.category)?.emoji ?? '✨',
              })
              navigate(`/evento/${ev.id}`)
            } catch (err) {
              setError(err instanceof PermissionError ? err.message : 'Não foi possível publicar.')
            }
          }}
        >
          <h3>Novo evento</h3>
          <div className="field">
            <label htmlFor="t">Título</label>
            <input id="t" required placeholder="Ex.: Oficina de tranças nagô" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="d">Descrição</label>
            <textarea id="d" required value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="c">Categoria</label>
              <select id="c" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="p">Preço (R$, 0 = gratuito)</label>
              <input id="p" type="number" min="0" step="0.01" value={form.price} onChange={(e) => set('price', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="dt">Data</label>
              <input id="dt" type="date" required min={todayISO()} value={form.date} onChange={(e) => set('date', e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="hr">Horário</label>
              <input id="hr" type="time" required value={form.time} onChange={(e) => set('time', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="ci">Cidade</label>
              <select id="ci" value={form.city} onChange={(e) => set('city', e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="nb">Bairro</label>
              <select id="nb" value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)}>
                {(LOCATIONS[form.city] ?? []).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="ad">Endereço</label>
            <input id="ad" required value={form.address} onChange={(e) => set('address', e.target.value)} />
          </div>
          <div className="field">
            <label>Acessibilidade</label>
            <div className="row">
              {ACCESSIBILITY.map((a) => (
                <label key={a.id} className="check">
                  <input
                    type="checkbox"
                    checked={form.accessibility.includes(a.id)}
                    onChange={() =>
                      setForm((f) => ({
                        ...f,
                        accessibility: f.accessibility.includes(a.id) ? f.accessibility.filter((x) => x !== a.id) : [...f.accessibility, a.id],
                      }))
                    }
                  />
                  {a.short}
                </label>
              ))}
            </div>
          </div>
          <div className="row">
            <button className="btn">Publicar evento</button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
      {events.length ? (
        <div className="card">
          {events.map((e) => (
            <div key={e.id} className="row between comment">
              <div>
                <Link to={`/evento/${e.id}`}>
                  <strong>
                    {e.emoji} {e.title}
                  </strong>
                </Link>
                <div className="small muted">
                  {formatDate(e.date)} · {e.time} · {e.neighborhood} · {formatPrice(e.price)} · 🙋🏾 {e.going.length}
                  {e.date < todayISO() && ' · encerrado'}
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => deleteEvent(me, e.id)}>
                Remover
              </button>
            </div>
          ))}
        </div>
      ) : (
        !showForm && <EmptyState emoji="📅" title="Você ainda não publicou eventos" />
      )}
    </div>
  )
}

function EditProfile({ me }: { me: User }) {
  const p = me.producer!
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    name: me.name,
    bio: me.bio,
    headline: p.headline,
    category: p.category,
    culture: p.culture,
    territory: p.territory,
    instagram: p.instagram ?? '',
    whatsapp: p.whatsapp ?? '',
    rootsTitle: p.roots.title,
    rootsOrigin: p.roots.origin,
    rootsPresent: p.roots.present,
    services: p.services.map((s) => `${s.name} | ${s.price}`).join('\n'),
    portfolio: p.portfolio.map((s) => `${s.emoji} ${s.title}`).join('\n'),
  })
  const set = (k: keyof typeof form, v: string) => {
    setSaved(false)
    setForm((f) => ({ ...f, [k]: v }))
  }

  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault()
        updateProfile(me.id, { name: form.name.trim(), bio: form.bio })
        updateProducer(me.id, {
          headline: form.headline,
          category: form.category,
          culture: form.culture,
          territory: form.territory,
          instagram: form.instagram || undefined,
          whatsapp: form.whatsapp || undefined,
          roots: { title: form.rootsTitle, origin: form.rootsOrigin, present: form.rootsPresent },
          services: form.services
            .split('\n')
            .map((l) => l.split('|').map((x) => x.trim()))
            .filter(([n]) => n)
            .map(([name, price]) => ({ name, price: price ?? '' })),
          portfolio: form.portfolio
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .map((l) => {
              const [first, ...rest] = [...l]
              const isEmoji = /\p{Extended_Pictographic}/u.test(first)
              return isEmoji ? { emoji: first, title: rest.join('').trim() } : { emoji: '✨', title: l }
            }),
        })
        setSaved(true)
      }}
    >
      <h2>Perfil público</h2>
      <div className="form-row">
        <div className="field">
          <label htmlFor="n">Nome</label>
          <input id="n" required value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="h">Frase de apresentação</label>
          <input id="h" value={form.headline} onChange={(e) => set('headline', e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="b">Sobre</label>
        <textarea id="b" value={form.bio} onChange={(e) => set('bio', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="cat">Categoria</label>
          <select id="cat" value={form.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cul">Cultura</label>
          <select id="cul" value={form.culture} onChange={(e) => set('culture', e.target.value)}>
            {CULTURES.filter((c) => c.active).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="ter">Território de atuação</label>
          <input id="ter" value={form.territory} onChange={(e) => set('territory', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ig">Instagram</label>
          <input id="ig" value={form.instagram} onChange={(e) => set('instagram', e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="wa">WhatsApp (visível só para quem está logado)</label>
        <input id="wa" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
      </div>

      <h2 className="mt">Raiz → Presente</h2>
      <p className="small muted">Conte a origem da sua prática e como ela vive no seu trabalho hoje.</p>
      <div className="field">
        <label htmlFor="rt">Título</label>
        <input id="rt" placeholder="Ex.: Tranças como mapas" value={form.rootsTitle} onChange={(e) => set('rootsTitle', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="ro">Raiz (origem e história)</label>
          <textarea id="ro" value={form.rootsOrigin} onChange={(e) => set('rootsOrigin', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="rp">Presente (seu trabalho hoje)</label>
          <textarea id="rp" value={form.rootsPresent} onChange={(e) => set('rootsPresent', e.target.value)} />
        </div>
      </div>

      <h2 className="mt">Serviços e portfólio</h2>
      <div className="form-row">
        <div className="field">
          <label htmlFor="sv">Serviços (um por linha: nome | preço)</label>
          <textarea id="sv" style={{ minHeight: 130 }} value={form.services} onChange={(e) => set('services', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="pf">Portfólio (um por linha, comece com um emoji)</label>
          <textarea id="pf" style={{ minHeight: 130 }} value={form.portfolio} onChange={(e) => set('portfolio', e.target.value)} />
        </div>
      </div>
      <div className="row">
        <button className="btn">Salvar perfil</button>
        {saved && <span className="success small">✔ Perfil salvo</span>}
      </div>
    </form>
  )
}
