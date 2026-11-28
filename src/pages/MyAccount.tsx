import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { updateProfile } from '../services/users'
import { todayISO, timeAgo } from '../utils/format'
import { EventCard } from '../components/EventCard'
import { ProducerCard } from '../components/ProducerCard'
import { Avatar, EmptyState } from '../components/ui'

export default function MyAccount() {
  const me = useCurrentUser()!
  const users = useDB((db) => db.users)
  const events = useDB((db) => db.events).filter((e) => e.going.includes(me.id) && e.date >= todayISO())
  const requests = useDB((db) => db.requests).filter((r) => r.fromUserId === me.id)
  const following = users.filter((u) => me.following.includes(u.id))
  const [bio, setBio] = useState(me.bio)
  const [saved, setSaved] = useState(false)

  return (
    <div className="two-col">
      <div className="stack" style={{ gap: 28 }}>
        <section>
          <h2>Eventos em que eu vou</h2>
          {events.length ? (
            <div className="grid grid-2">
              {events.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          ) : (
            <div className="card">
              <EmptyState icon="calendar" title="Nenhum evento confirmado">
                <Link to="/eventos" className="btn btn-sm">
                  Descobrir eventos
                </Link>
              </EmptyState>
            </div>
          )}
        </section>
        <section>
          <h2>Meus pedidos</h2>
          {requests.length ? (
            <div className="stack">
              {requests.map((r) => {
                const p = users.find((u) => u.id === r.producerId)
                return (
                  <div key={r.id} className="card">
                    <div className="row between">
                      <Link to={`/produtor/${r.producerId}`}>
                        <strong>{p?.name}</strong>
                      </Link>
                      <span className={`status status-${r.status}`}>{r.status}</span>
                    </div>
                    <div className="small muted">
                      {r.type === 'orcamento' ? 'Orçamento' : 'Interesse'} · {r.service} · {timeAgo(r.createdAt)}
                    </div>
                    <p style={{ margin: '8px 0' }}>{r.message}</p>
                    {r.reply && (
                      <div className="comment-body small">
                        <strong>Resposta de {p?.name}:</strong> {r.reply}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="muted">Você ainda não enviou pedidos de interesse ou orçamento.</p>
          )}
        </section>
        <section>
          <h2>Quem eu sigo</h2>
          {following.length ? (
            <div className="grid grid-2">
              {following.map((p) => (
                <ProducerCard key={p.id} producer={p} />
              ))}
            </div>
          ) : (
            <p className="muted">
              Você ainda não segue ninguém. <Link to="/produtores">Conheça os produtores</Link>
            </p>
          )}
        </section>
      </div>
      <aside className="card sticky">
        <div className="center">
          <Avatar user={me} size={80} />
          <h2 style={{ marginTop: 10 }}>{me.name}</h2>
          <div className="muted small">
            {me.neighborhood}, {me.city}
          </div>
          <span className="chip mt">Conta de público · gratuita</span>
        </div>
        <form
          className="mt"
          onSubmit={(e) => {
            e.preventDefault()
            updateProfile(me.id, { bio })
            setSaved(true)
          }}
        >
          <div className="field">
            <label htmlFor="bio">Sobre mim</label>
            <textarea id="bio" value={bio} onChange={(e) => (setBio(e.target.value), setSaved(false))} />
          </div>
          <button className="btn btn-sm btn-block">Salvar</button>
          {saved && <p className="success small" style={{ marginTop: 10 }}>Salvo</p>}
        </form>
      </aside>
    </div>
  )
}
