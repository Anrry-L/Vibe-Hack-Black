import { Link, useParams } from 'react-router-dom'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { toggleGoing } from '../services/events'
import { formatPrice, formatWeekday } from '../utils/format'
import { getAccessibility } from '../config/accessibility'
import { getCulture } from '../config/cultures'
import { Comments } from '../components/Comments'
import { Avatar, CategoryChip, EmptyState, VerifiedBadge, coverStyle } from '../components/ui'

export default function EventDetail() {
  const { id } = useParams()
  const me = useCurrentUser()
  const event = useDB((db) => db.events.find((e) => e.id === id))
  const users = useDB((db) => db.users)

  if (!event) {
    return (
      <EmptyState emoji="🔍" title="Evento não encontrado">
        <Link to="/eventos">Voltar para eventos</Link>
      </EmptyState>
    )
  }

  const producer = users.find((u) => u.id === event.producerId)
  const going = me ? event.going.includes(me.id) : false
  const attendees = users.filter((u) => event.going.includes(u.id))

  return (
    <div className="two-col">
      <div className="stack">
        <div className="card">
          <div className="event-cover big" style={coverStyle(event.category)}>
            {event.emoji}
          </div>
          <div className="row">
            <CategoryChip id={event.category} />
            <span className="chip">{getCulture(event.culture)?.name}</span>
          </div>
          <h1 style={{ marginTop: 12 }}>{event.title}</h1>
          <p style={{ whiteSpace: 'pre-wrap' }}>{event.description}</p>
          {event.accessibility.length > 0 && (
            <>
              <h3>Acessibilidade</h3>
              <div className="row">
                {event.accessibility.map((a) => (
                  <span key={a} className="chip">
                    {getAccessibility(a)?.label}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="card">
          <Comments targetType="event" targetId={event.id} />
        </div>
      </div>

      <aside className="stack" style={{ position: 'sticky', top: 90 }}>
        <div className="card stack">
          <div>
            <div className="small muted">Quando</div>
            <strong style={{ textTransform: 'capitalize' }}>{formatWeekday(event.date)}</strong> às {event.time}
          </div>
          <div>
            <div className="small muted">Onde</div>
            <strong>{event.address}</strong>
            <div>
              {event.neighborhood}, {event.city}
            </div>
          </div>
          <div>
            <div className="small muted">Valor</div>
            <strong style={{ fontSize: '1.3rem' }}>{formatPrice(event.price)}</strong>
          </div>
          {me ? (
            <button className={`btn btn-block ${going ? 'btn-green' : ''}`} onClick={() => toggleGoing(me.id, event.id)}>
              {going ? '✔ Você vai!' : '🙋🏾 Eu vou'}
            </button>
          ) : (
            <Link to="/entrar" className="btn btn-block">
              Entre para dizer "Eu vou"
            </Link>
          )}
          <div className="row small">
            <div className="row" style={{ gap: 0 }}>
              {attendees.slice(0, 5).map((u) => (
                <span key={u.id} style={{ marginRight: -8 }}>
                  <Avatar user={u} size={28} />
                </span>
              ))}
            </div>
            <span className="muted" style={{ marginLeft: 8 }}>
              {event.going.length} {event.going.length === 1 ? 'pessoa confirmou' : 'pessoas confirmaram'}
            </span>
          </div>
        </div>

        {producer && (
          <div className="card">
            <div className="small muted" style={{ marginBottom: 8 }}>
              Organizado por
            </div>
            <Link to={`/produtor/${producer.id}`} className="row" style={{ color: 'var(--c-ink)' }}>
              <Avatar user={producer} size={48} />
              <div>
                <strong>{producer.name}</strong>
                <div>
                  <VerifiedBadge status={producer.producer?.verification} />
                </div>
              </div>
            </Link>
            <p className="small muted">{producer.producer?.headline}</p>
            <Link to={`/produtor/${producer.id}`} className="btn btn-outline btn-sm btn-block">
              Ver perfil e pedir orçamento
            </Link>
          </div>
        )}
      </aside>
    </div>
  )
}
