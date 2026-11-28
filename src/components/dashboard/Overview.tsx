import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useDB } from '../../store/db'
import { followersOf, requestVerification } from '../../services/users'
import { ratingOf } from '../../services/social'
import { getPlan } from '../../config/plans'
import { formatDate, formatWeekday, timeAgo, todayISO } from '../../utils/format'
import type { User } from '../../types'
import { Avatar, Stars } from '../ui'
import { Icon } from '../Icon'
import { Media } from '../Media'

type Tab = 'resumo' | 'pedidos' | 'eventos' | 'perfil'
type Period = 7 | 14 | 30

const DAY = 86400000

/** AAAA-MM-DD no fuso local. */
function dayKey(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function daysUntil(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const target = new Date(y, m - 1, d).getTime()
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return Math.round((target - today) / DAY)
}

function countdownLabel(n: number) {
  if (n <= 0) return 'Hoje'
  if (n === 1) return 'Amanhã'
  return `Em ${n} dias`
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

/** Número que "sobe" até o valor final, para dar vida aos indicadores. */
function useCountUp(value: number, decimals = 0) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(value)
      return
    }
    let raf = 0
    const start = performance.now()
    const dur = 700
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur)
      const eased = 1 - Math.pow(1 - k, 3)
      setShown(value * eased)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return shown.toFixed(decimals).replace('.', ',')
}

function Delta({ cur, prev, period }: { cur: number; prev: number; period: number }) {
  let label: string
  let dir: 'up' | 'down' | 'flat'
  if (prev === 0 && cur === 0) {
    label = 'sem mudança'
    dir = 'flat'
  } else if (prev === 0) {
    label = `+${cur} novos`
    dir = 'up'
  } else {
    const pct = Math.round(((cur - prev) / prev) * 100)
    dir = pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat'
    label = pct === 0 ? 'igual' : `${pct > 0 ? '+' : ''}${pct}%`
  }
  return (
    <span className={`delta delta-${dir}`} title={`Comparado aos ${period} dias anteriores`}>
      <Icon name={dir === 'up' ? 'trendUp' : dir === 'down' ? 'trendDown' : 'flat'} size={14} />
      {label}
      <span className="delta-ref">vs {period} dias antes</span>
    </span>
  )
}

export function Overview({ me, goTo }: { me: User; goTo: (t: Tab) => void }) {
  const users = useDB((db) => db.users)
  const allEvents = useDB((db) => db.events)
  const allRequests = useDB((db) => db.requests)
  const allReviews = useDB((db) => db.reviews)
  const allComments = useDB((db) => db.comments)
  const allPosts = useDB((db) => db.posts)
  const [period, setPeriod] = useState<Period>(14)

  const plan = getPlan(me.producer!.plan)!
  const info = me.producer!
  const today = todayISO()

  const events = allEvents.filter((e) => e.producerId === me.id)
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const nextEvent = upcoming[0]
  const requests = allRequests.filter((r) => r.producerId === me.id)
  const reviews = allReviews.filter((r) => r.producerId === me.id)
  const posts = allPosts.filter((p) => p.producerId === me.id)
  const followers = followersOf(me.id, users)
  const { avg, count: reviewCount } = ratingOf(me.id, allReviews)
  const newReq = requests.filter((r) => r.status === 'novo').length
  const going = upcoming.reduce((s, e) => s + e.going.length, 0)
  const userById = (id: string) => users.find((u) => u.id === id)

  // ----- Série diária de pedidos -----
  const series = useMemo(() => {
    const now = new Date()
    const days: { key: string; date: Date; count: number }[] = []
    for (let i = period - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * DAY)
      days.push({ key: dayKey(d), date: d, count: 0 })
    }
    const index = new Map(days.map((d, i) => [d.key, i]))
    for (const r of requests) {
      const i = index.get(dayKey(new Date(r.createdAt)))
      if (i !== undefined) days[i].count++
    }
    return days
  }, [requests, period])

  const since = Date.now() - period * DAY
  const prevSince = Date.now() - 2 * period * DAY
  const inPeriod = requests.filter((r) => new Date(r.createdAt).getTime() >= since)
  const inPrev = requests.filter((r) => {
    const t = new Date(r.createdAt).getTime()
    return t >= prevSince && t < since
  })
  const answered = inPeriod.filter((r) => r.status !== 'novo').length
  const closed = inPeriod.filter((r) => r.status === 'fechado').length

  // ----- Serviços mais procurados no período -----
  const services = Object.entries(
    inPeriod.reduce<Record<string, number>>((acc, r) => {
      acc[r.service] = (acc[r.service] ?? 0) + 1
      return acc
    }, {}),
  ).sort((a, b) => b[1] - a[1])

  // ----- Atividade recente -----
  const myEventIds = new Set(events.map((e) => e.id))
  const myPostIds = new Set(posts.map((p) => p.id))
  type Item = { id: string; at: string; icon: string; text: ReactNode; to?: string; tab?: Tab }
  const activity: Item[] = [
    ...requests.map<Item>((r) => ({
      id: r.id,
      at: r.createdAt,
      icon: 'inbox',
      tab: 'pedidos',
      text: (
        <>
          <strong>{userById(r.fromUserId)?.name.split(' ')[0]}</strong> {r.type === 'orcamento' ? 'pediu orçamento de' : 'demonstrou interesse em'} <strong>{r.service}</strong>
        </>
      ),
    })),
    ...allComments
      .filter((c) => c.authorId !== me.id && ((c.targetType === 'event' && myEventIds.has(c.targetId)) || (c.targetType === 'post' && myPostIds.has(c.targetId))))
      .map<Item>((c) => ({
        id: c.id,
        at: c.createdAt,
        icon: 'comment',
        to: c.targetType === 'event' ? `/evento/${c.targetId}` : '/feed',
        text: (
          <>
            <strong>{userById(c.authorId)?.name.split(' ')[0]}</strong> comentou {c.targetType === 'event' ? 'no seu evento' : 'na sua publicação'}: “{c.text}”
          </>
        ),
      })),
    ...reviews.map<Item>((r) => ({
      id: r.id,
      at: r.createdAt,
      icon: 'star',
      to: `/produtor/${me.id}`,
      text: (
        <>
          <strong>{userById(r.authorId)?.name.split(' ')[0]}</strong> avaliou você com {r.rating} {r.rating === 1 ? 'estrela' : 'estrelas'}
        </>
      ),
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6)

  // ----- Força do perfil -----
  const checks: { label: string; done: boolean; tab: Tab }[] = [
    { label: 'Bio com pelo menos 40 caracteres', done: me.bio.trim().length >= 40, tab: 'perfil' },
    { label: '3 ou mais serviços com preço', done: info.services.length >= 3, tab: 'perfil' },
    { label: '3 ou mais trabalhos no portfólio', done: info.portfolio.length >= 3, tab: 'perfil' },
    { label: 'História "Raiz → Presente"', done: !!(info.roots.origin.trim() && info.roots.present.trim()), tab: 'perfil' },
    { label: 'Instagram ou WhatsApp', done: !!(info.instagram || info.whatsapp), tab: 'perfil' },
    { label: 'Um evento na agenda', done: upcoming.length > 0, tab: 'eventos' },
    { label: 'Nenhum pedido sem resposta', done: newReq === 0, tab: 'pedidos' },
  ]
  const doneCount = checks.filter((c) => c.done).length
  const strength = Math.round((doneCount / checks.length) * 100)

  const summary = [
    newReq ? `${newReq} ${newReq === 1 ? 'pedido esperando' : 'pedidos esperando'} resposta` : 'todos os pedidos respondidos',
    nextEvent ? `seu próximo evento é ${countdownLabel(daysUntil(nextEvent.date)).toLowerCase()}` : 'nenhum evento na agenda',
  ]

  return (
    <div className="dash">
      {/* ---------- Saudação + próximo evento ---------- */}
      <section className="dash-hero">
        <div className="dash-hero-text">
          <span className="eyebrow">{formatWeekday(today)}</span>
          <h2>
            {greeting()}, {me.name.split(' ')[0]}!
          </h2>
          <p className="muted">
            Você tem {summary[0]} e {summary[1]}.
          </p>
          <div className="dash-actions">
            <button className="btn btn-sm" onClick={() => goTo('pedidos')}>
              <Icon name="inbox" size={16} /> Responder pedidos
              {newReq > 0 && <span className="pill-count">{newReq}</span>}
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => goTo('eventos')}>
              <Icon name="plus" size={16} /> Novo evento
            </button>
            <Link className="btn btn-ghost btn-sm" to="/feed">
              <Icon name="sparkle" size={16} /> Publicar no feed
            </Link>
          </div>
        </div>

        {nextEvent ? (
          <Link to={`/evento/${nextEvent.id}`} className="next-event">
            <Media category={nextEvent.category} seed={nextEvent.id} label={nextEvent.title} className="next-event-media" />
            <div className="next-event-body">
              <span className="next-event-count">{countdownLabel(daysUntil(nextEvent.date))}</span>
              <strong>{nextEvent.title}</strong>
              <span className="small muted">
                <Icon name="calendar" size={14} /> {formatDate(nextEvent.date, { weekday: 'short', day: '2-digit', month: 'short' })} · {nextEvent.time}
              </span>
              <div className="avatar-stack" aria-label={`${nextEvent.going.length} pessoas confirmaram`}>
                {nextEvent.going.slice(0, 5).map((id) => {
                  const u = userById(id)
                  return u ? <Avatar key={id} user={u} size={28} /> : null
                })}
                <span className="small">{nextEvent.going.length} confirmados</span>
              </div>
            </div>
          </Link>
        ) : (
          <button className="next-event next-event-empty" onClick={() => goTo('eventos')}>
            <Icon name="calendar" size={28} />
            <strong>Nenhum evento na agenda</strong>
            <span className="small muted">Publique um evento para aparecer na busca e no mapa.</span>
          </button>
        )}
      </section>

      {/* ---------- Período ---------- */}
      <div className="dash-toolbar">
        <h3>Desempenho</h3>
        <div className="segmented" role="group" aria-label="Período">
          {([7, 14, 30] as Period[]).map((p) => (
            <button key={p} className={period === p ? 'active' : ''} aria-pressed={period === p} onClick={() => setPeriod(p)}>
              {p} dias
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Indicadores ---------- */}
      <div className="kpi-grid">
        <KpiRequests value={inPeriod.length} prev={inPrev.length} period={period} series={series.slice(-7).map((d) => d.count)} onClick={() => goTo('pedidos')} />
        <KpiGoing value={going} events={upcoming.length} attendees={[...new Set(upcoming.flatMap((e) => e.going))].map(userById).filter(Boolean) as User[]} />
        <KpiFollowers value={followers.length} connections={info.connections.length} />
        <KpiRating avg={avg} count={reviewCount} dist={[5, 4, 3, 2, 1].map((n) => reviews.filter((r) => r.rating === n).length)} />
      </div>

      {/* ---------- Gráficos ---------- */}
      <div className="dash-grid dash-grid-wide">
        <div className="card chart-card">
          <div className="chart-head">
            <div>
              <h3>Pedidos por dia</h3>
              <span className="small muted">Últimos {period} dias · passe o mouse nas barras</span>
            </div>
            <strong className="chart-total">{inPeriod.length}</strong>
          </div>
          <ColumnChart days={series} />
        </div>

        <div className="card chart-card">
          <div className="chart-head">
            <div>
              <h3>Funil de pedidos</h3>
              <span className="small muted">Do primeiro contato ao serviço fechado</span>
            </div>
          </div>
          <Funnel
            steps={[
              { label: 'Recebidos', value: inPeriod.length },
              { label: 'Respondidos', value: answered },
              { label: 'Fechados', value: closed },
            ]}
          />
          <div className="funnel-foot small">
            <span>
              Taxa de resposta <strong>{inPeriod.length ? Math.round((answered / inPeriod.length) * 100) : 0}%</strong>
            </span>
            <span>
              Conversão <strong>{inPeriod.length ? Math.round((closed / inPeriod.length) * 100) : 0}%</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card chart-card">
          <div className="chart-head">
            <div>
              <h3>Confirmações por evento</h3>
              <span className="small muted">Quem clicou em "Eu vou" nos próximos eventos</span>
            </div>
          </div>
          {upcoming.length ? (
            <HBars
              rows={upcoming.map((e) => ({
                key: e.id,
                label: e.title,
                sub: formatDate(e.date),
                value: e.going.length,
                to: `/evento/${e.id}`,
              }))}
              unit={(n) => (n === 1 ? 'pessoa' : 'pessoas')}
            />
          ) : (
            <p className="muted small">Publique um evento para acompanhar as confirmações.</p>
          )}
        </div>

        <div className="card chart-card">
          <div className="chart-head">
            <div>
              <h3>Serviços mais procurados</h3>
              <span className="small muted">Pedidos nos últimos {period} dias</span>
            </div>
          </div>
          {services.length ? (
            <HBars rows={services.map(([name, n]) => ({ key: name, label: name, value: n }))} unit={(n) => (n === 1 ? 'pedido' : 'pedidos')} />
          ) : (
            <p className="muted small">Nenhum pedido neste período.</p>
          )}
        </div>
      </div>

      {/* ---------- Atividade + perfil ---------- */}
      <div className="dash-grid dash-grid-wide">
        <div className="card">
          <div className="chart-head">
            <h3>Atividade recente</h3>
          </div>
          {activity.length ? (
            <ol className="timeline">
              {activity.map((a) => {
                const content = (
                  <>
                    <span className="timeline-icon">
                      <Icon name={a.icon} size={15} />
                    </span>
                    <span className="timeline-text">
                      <span>{a.text}</span>
                      <span className="small muted">{timeAgo(a.at)}</span>
                    </span>
                  </>
                )
                return (
                  <li key={a.id}>
                    {a.to ? (
                      <Link to={a.to} className="timeline-row">
                        {content}
                      </Link>
                    ) : (
                      <button className="timeline-row" onClick={() => a.tab && goTo(a.tab)}>
                        {content}
                      </button>
                    )}
                  </li>
                )
              })}
            </ol>
          ) : (
            <p className="muted small">Quando alguém comentar, avaliar ou pedir um serviço, aparece aqui.</p>
          )}
        </div>

        <div className="stack">
          <div className="card">
            <div className="strength">
              <Ring value={strength} />
              <div>
                <h3 style={{ margin: 0 }}>Força do perfil</h3>
                <span className="small muted">
                  {strength === 100 ? 'Perfil completo. Você aparece melhor nas buscas!' : `${checks.length - doneCount} ${checks.length - doneCount === 1 ? 'passo' : 'passos'} para completar`}
                </span>
              </div>
            </div>
            <ul className="checklist">
              {checks.map((c) => (
                <li key={c.label} className={c.done ? 'done' : ''}>
                  <button onClick={() => !c.done && goTo(c.tab)} disabled={c.done}>
                    <span className="check-dot">{c.done && <Icon name="check" size={12} />}</span>
                    {c.label}
                    {!c.done && <Icon name="arrowRight" size={14} className="check-go" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="card plan-mini">
            <div className="row between">
              <div>
                <span className="small muted">Seu plano</span>
                <h3 style={{ margin: 0 }}>{plan.name}</h3>
              </div>
              {plan.id !== 'comunidade' && (
                <Link to="/planos" className="btn btn-sm btn-outline">
                  Upgrade
                </Link>
              )}
            </div>
            <div className="usage">
              <div className="row between small">
                <span>Eventos ativos</span>
                <span>{plan.limits.maxActiveEvents === null ? `${upcoming.length} · ilimitado` : `${upcoming.length} de ${plan.limits.maxActiveEvents}`}</span>
              </div>
              {plan.limits.maxActiveEvents !== null && (
                <div className="meter">
                  <span style={{ width: `${Math.min(100, (upcoming.length / plan.limits.maxActiveEvents) * 100)}%` }} />
                </div>
              )}
            </div>
            <div className="small" style={{ marginTop: 10 }}>
              {info.verification === 'verified' && (
                <span className="success">
                  <Icon name="verified" size={15} /> Perfil verificado pela curadoria
                </span>
              )}
              {info.verification === 'pending' && <span className="muted">Selo de verificação em análise.</span>}
              {info.verification === 'none' &&
                (plan.limits.canRequestVerification ? (
                  <button className="link-btn" onClick={() => requestVerification(me.id)}>
                    Solicitar selo de verificação
                  </button>
                ) : (
                  <span className="muted">
                    Selo disponível a partir do plano Semente. <Link to="/planos">Ver planos</Link>
                  </span>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ================= Indicadores ================= */

function KpiRequests({ value, prev, period, series, onClick }: { value: number; prev: number; period: number; series: number[]; onClick: () => void }) {
  const shown = useCountUp(value)
  const max = Math.max(1, ...series)
  return (
    <button className="kpi kpi-click" onClick={onClick}>
      <span className="kpi-label">
        <Icon name="inbox" size={16} /> Pedidos recebidos
      </span>
      <strong className="kpi-value">{shown}</strong>
      <Delta cur={value} prev={prev} period={period} />
      <span className="spark" aria-hidden="true">
        {series.map((v, i) => (
          <span key={i} style={{ height: `${Math.max(8, (v / max) * 100)}%` }} className={v ? '' : 'zero'} />
        ))}
      </span>
      <span className="kpi-foot small muted">Últimos 7 dias</span>
    </button>
  )
}

function KpiGoing({ value, events, attendees }: { value: number; events: number; attendees: User[] }) {
  const shown = useCountUp(value)
  return (
    <div className="kpi">
      <span className="kpi-label">
        <Icon name="check" size={16} /> Confirmações "Eu vou"
      </span>
      <strong className="kpi-value">{shown}</strong>
      <span className="small muted">
        em {events} {events === 1 ? 'evento futuro' : 'eventos futuros'}
      </span>
      <span className="avatar-stack">
        {attendees.slice(0, 6).map((u) => (
          <Avatar key={u.id} user={u} size={26} />
        ))}
        {attendees.length > 0 && <span className="small muted">{attendees.length} pessoas diferentes</span>}
      </span>
    </div>
  )
}

const MILESTONES = [5, 10, 25, 50, 100, 250, 500, 1000]

function KpiFollowers({ value, connections }: { value: number; connections: number }) {
  const shown = useCountUp(value)
  const goal = MILESTONES.find((m) => m > value) ?? value + 100
  return (
    <div className="kpi">
      <span className="kpi-label">
        <Icon name="users" size={16} /> Seguidores
      </span>
      <strong className="kpi-value">{shown}</strong>
      <span className="small muted">
        {connections} {connections === 1 ? 'conexão' : 'conexões'} com outros produtores
      </span>
      <div className="usage">
        <div className="meter">
          <span style={{ width: `${(value / goal) * 100}%` }} />
        </div>
        <span className="small muted">
          Faltam {goal - value} para a meta de {goal}
        </span>
      </div>
    </div>
  )
}

function KpiRating({ avg, count, dist }: { avg: number; count: number; dist: number[] }) {
  const shown = useCountUp(avg, 1)
  const max = Math.max(1, ...dist)
  return (
    <div className="kpi">
      <span className="kpi-label">
        <Icon name="star" size={16} /> Avaliação
      </span>
      <div className="row" style={{ gap: 8, alignItems: 'baseline' }}>
        <strong className="kpi-value">{count ? shown : '–'}</strong>
        <Stars value={avg} />
      </div>
      <span className="small muted">
        {count} {count === 1 ? 'avaliação' : 'avaliações'}
      </span>
      <div className="dist">
        {dist.map((n, i) => (
          <div key={i} className="dist-row" title={`${5 - i} estrelas: ${n}`}>
            <span>{5 - i}</span>
            <span className="dist-track">
              <span style={{ width: `${(n / max) * 100}%` }} />
            </span>
            <span>{n}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ================= Gráficos ================= */

function ColumnChart({ days }: { days: { key: string; date: Date; count: number }[] }) {
  const max = Math.max(2, ...days.map((d) => d.count))
  const ticks = [max, Math.round(max / 2), 0]
  const step = days.length > 14 ? 5 : days.length > 7 ? 2 : 1
  const todayKey = dayKey(new Date())
  return (
    <div className="colchart">
      <div className="colchart-axis" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="colchart-plot">
        <div className="colchart-grid" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} />
          ))}
        </div>
        <div className="colchart-bars" style={{ gap: days.length > 14 ? 3 : 6 }}>
          {days.map((d, i) => {
            const label = d.date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).replace(/\./g, '').replace(/^./, (c) => c.toUpperCase())
            return (
              <div key={d.key} className={`col ${d.key === todayKey ? 'col-today' : ''}`} tabIndex={0} aria-label={`${label}: ${d.count} ${d.count === 1 ? 'pedido' : 'pedidos'}`}>
                <span className="col-bar" style={{ height: d.count ? `${(d.count / max) * 100}%` : '2px', animationDelay: `${i * 25}ms` }} data-zero={d.count === 0 || undefined}>
                  <span className="col-tip">
                    <strong>
                      {d.count} {d.count === 1 ? 'pedido' : 'pedidos'}
                    </strong>
                    <span>{label}</span>
                  </span>
                </span>
                <span className="col-label">{i % step === (days.length - 1) % step ? (d.key === todayKey ? 'hoje' : d.date.getDate()) : ''}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Funnel({ steps }: { steps: { label: string; value: number }[] }) {
  const top = Math.max(1, steps[0].value)
  return (
    <div className="funnel">
      {steps.map((s, i) => {
        const pct = Math.round((s.value / top) * 100)
        return (
          <div key={s.label} className="funnel-step">
            <div className="row between small">
              <span>{s.label}</span>
              <span>
                <strong>{s.value}</strong>
                {i > 0 && <span className="muted"> · {pct}%</span>}
              </span>
            </div>
            <div className="funnel-track">
              <span className={`funnel-bar funnel-bar-${i}`} style={{ width: `${Math.max(s.value ? 4 : 0, pct)}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function HBars({ rows, unit }: { rows: { key: string; label: string; sub?: string; value: number; to?: string }[]; unit: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="hbars">
      {rows.map((r) => {
        const body = (
          <>
            <div className="row between small hbars-head">
              <span className="hbars-label">
                {r.label}
                {r.sub && <span className="muted"> · {r.sub}</span>}
              </span>
              <span className="hbars-value">
                <strong>{r.value}</strong> {unit(r.value)}
              </span>
            </div>
            <div className="hbars-track">
              <span style={{ width: `${Math.max(r.value ? 3 : 0, (r.value / max) * 100)}%` }} />
            </div>
          </>
        )
        return (
          <li key={r.key}>
            {r.to ? (
              <Link to={r.to} className="hbars-row">
                {body}
              </Link>
            ) : (
              <div className="hbars-row">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Ring({ value }: { value: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <svg className="ring" width="68" height="68" viewBox="0 0 68 68" role="img" aria-label={`Perfil ${value}% completo`}>
      <circle cx="34" cy="34" r={r} className="ring-track" />
      <circle cx="34" cy="34" r={r} className="ring-value" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      <text x="34" y="38" textAnchor="middle">
        {value}%
      </text>
    </svg>
  )
}
