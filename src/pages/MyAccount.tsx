import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { todayISO, timeAgo } from '../utils/format'
import { getCategory } from '../config/categories'
import { EventCard } from '../components/EventCard'
import { ProducerCard } from '../components/ProducerCard'
import { ProfileEditor } from '../components/ProfileEditor'
import { Icon } from '../components/Icon'
import { Avatar, EmptyState, Meta } from '../components/ui'

type Tab = 'agenda' | 'pedidos' | 'seguindo' | 'perfil'

export default function MyAccount() {
  const me = useCurrentUser()!
  const users = useDB((db) => db.users)
  const events = useDB((db) => db.events).filter((e) => e.going.includes(me.id) && e.date >= todayISO())
  const requests = useDB((db) => db.requests).filter((r) => r.fromUserId === me.id)
  const following = users.filter((u) => me.following.includes(u.id))
  const [tab, setTab] = useState<Tab>('agenda')

  const tabs: [Tab, string][] = [
    ['agenda', `Minha agenda (${events.length})`],
    ['pedidos', `Pedidos (${requests.length})`],
    ['seguindo', `Seguindo (${following.length})`],
    ['perfil', 'Editar perfil'],
  ]

  return (
    <>
      <div className="card account-head">
        <Avatar user={me} size={72} />
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0 }}>{me.name}</h1>
          <div className="meta-list" style={{ marginTop: 4 }}>
            <Meta icon="pin">
              {me.neighborhood}, {me.city}
            </Meta>
            <Meta icon="user">Conta de público · gratuita</Meta>
          </div>
          {me.bio && <p className="small" style={{ margin: '8px 0 0' }}>{me.bio}</p>}
          {!!me.interests?.length && (
            <div className="chip-row" style={{ marginTop: 10 }}>
              {me.interests.map((id) => (
                <span key={id} className="chip small">
                  {getCategory(id)?.name}
                </span>
              ))}
            </div>
          )}
        </div>
        {tab !== 'perfil' && (
          <button className="btn btn-outline btn-sm" onClick={() => setTab('perfil')}>
            <Icon name="edit" size={15} /> Editar perfil
          </button>
        )}
      </div>

      <div className="tabs">
        {tabs.map(([k, l]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'agenda' &&
        (events.length ? (
          <div className="grid grid-3">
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
        ))}

      {tab === 'pedidos' &&
        (requests.length ? (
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
          <div className="card">
            <EmptyState icon="inbox" title="Nenhum pedido enviado">
              <p>Peça um orçamento ou mostre interesse direto no perfil de um produtor.</p>
            </EmptyState>
          </div>
        ))}

      {tab === 'seguindo' &&
        (following.length ? (
          <div className="grid grid-3">
            {following.map((p) => (
              <ProducerCard key={p.id} producer={p} />
            ))}
          </div>
        ) : (
          <div className="card">
            <EmptyState icon="users" title="Você ainda não segue ninguém">
              <Link to="/produtores" className="btn btn-sm">
                Conhecer produtores
              </Link>
            </EmptyState>
          </div>
        ))}

      {tab === 'perfil' && <ProfileEditor user={me} />}
    </>
  )
}
