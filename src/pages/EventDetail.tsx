import { Link, useParams } from 'react-router-dom'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { toggleGoing } from '../services/events'
import { formatPrice, formatWeekday } from '../utils/format'
import { getCulture } from '../config/cultures'
import { getCategory } from '../config/categories'
import { Comments } from '../components/Comments'
import { Thumb } from '../components/Thumb'
import { Icon } from '../components/Icon'
import { AccessChip, Avatar, CategoryChip, EmptyState, VerifiedBadge } from '../components/ui'

export default function EventDetail() {
  const { id } = useParams()
  const me = useCurrentUser()
  const event = useDB((db) => db.events.find((e) => e.id === id))
  const users = useDB((db) => db.users)

  if (!event) {
    return (
      <EmptyState title="Evento não encontrado">
        <Link to="/eventos">Voltar para eventos</Link>
      </EmptyState>
    )
  }

  const producer = users.find((u) => u.id === event.producerId)
  const going = me ? event.going.includes(me.id) : false
  const attendees = users.filter((u) => event.going.includes(u.id))

  return (
    <>
      <Link to="/eventos" className="row small" style={{ gap: 6, marginBottom: 16, display: 'inline-flex' }}>
        <Icon name="arrowLeft" size={16} /> Voltar para eventos
      </Link>
      <div className="two-col">
        <div className="stack">
          <div className="card">
            <Thumb category={event.category} seed={event.id} className="big" label={getCategory(event.category)?.name} />
            <div className="chip-row" style={{ marginTop: 16 }}>
              <CategoryChip id={event.category} />
              <span className="chip">{getCulture(event.culture)?.name}</span>
            </div>
            <h1 style={{ margin: '14px 0 10px' }}>{event.title}</h1>
            <p style={{ whiteSpace: 'pre-wrap' }}>{event.description}</p>
            {event.accessibility.length > 0 && (
              <>
                <h3 style={{ marginTop: 20 }}>Acessibilidade</h3>
                <div className="chip-row">
                  {event.accessibility.map((a) => (
                    <AccessChip key={a} id={a} long />
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="card">
            <Comments targetType="event" targetId={event.id} ownerId={event.producerId} />
          </div>
        </div>

        <aside className="stack sticky">
          <div className="card stack">
            <div className="info-list">
              <div className="info-item">
                <Icon name="calendar" size={18} />
                <div>
                  <div className="label">Quando</div>
                  <strong>{formatWeekday(event.date)}</strong>, às {event.time}
                </div>
              </div>
              <div className="info-item">
                <Icon name="pin" size={18} />
                <div>
                  <div className="label">Onde</div>
                  <strong>{event.address}</strong>
                  <div className="small muted">
                    {event.neighborhood}, {event.city}
                  </div>
                </div>
              </div>
              <div className="info-item">
                <Icon name="money" size={18} />
                <div>
                  <div className="label">Valor</div>
                  <strong style={{ fontSize: '1.25rem' }}>{formatPrice(event.price)}</strong>
                </div>
              </div>
            </div>
            {me ? (
              <button className={`btn btn-block ${going ? 'btn-green' : ''}`} onClick={() => toggleGoing(me.id, event.id)} aria-pressed={going}>
                <Icon name={going ? 'check' : 'hand'} size={18} /> {going ? 'Você vai!' : 'Eu vou'}
              </button>
            ) : (
              <Link to="/entrar" className="btn btn-block">
                Entre para dizer "Eu vou"
              </Link>
            )}
            <div className="row">
              <div className="avatar-stack">
                {attendees.slice(0, 5).map((u) => (
                  <Avatar key={u.id} user={u} size={30} />
                ))}
              </div>
              <span className="small muted" style={{ marginLeft: 8 }}>
                {event.going.length} {event.going.length === 1 ? 'pessoa confirmou' : 'pessoas confirmaram'}
              </span>
            </div>
          </div>

          {producer && (
            <div className="card stack" style={{ gap: 12 }}>
              <span className="small muted">Organizado por</span>
              <Link to={`/produtor/${producer.id}`} className="row nowrap" style={{ color: 'var(--c-ink)', gap: 12 }}>
                <Avatar user={producer} size={48} />
                <div>
                  <strong>{producer.name}</strong>
                  <div>
                    <VerifiedBadge status={producer.producer?.verification} />
                  </div>
                </div>
              </Link>
              <p className="small muted" style={{ margin: 0 }}>
                {producer.producer?.headline}
              </p>
              <Link to={`/produtor/${producer.id}`} className="btn btn-outline btn-sm btn-block">
                Ver perfil e pedir orçamento
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
