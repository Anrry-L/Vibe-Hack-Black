import { Link } from 'react-router-dom'
import type { CultureEvent } from '../types'
import { useDB } from '../store/db'
import { formatDate, formatPrice, plural } from '../utils/format'
import { getAccessibility } from '../config/accessibility'
import { CategoryChip, VerifiedBadge, coverStyle } from './ui'

export function EventCard({ event }: { event: CultureEvent }) {
  const producer = useDB((db) => db.users.find((u) => u.id === event.producerId))
  return (
    <Link to={`/evento/${event.id}`} className="card card-link">
      <div className="event-cover" style={coverStyle(event.category)}>
        <span className="date-pill">{formatDate(event.date)}</span>
        <span className="price-pill">{formatPrice(event.price)}</span>
        {event.emoji}
      </div>
      <CategoryChip id={event.category} />
      <h3 style={{ margin: '10px 0 4px', fontSize: '1.05rem' }}>{event.title}</h3>
      <div className="small muted">
        📍 {event.neighborhood}, {event.city} · {event.time}
      </div>
      {producer && (
        <div className="row small" style={{ marginTop: 8 }}>
          <span>por {producer.name}</span>
          <VerifiedBadge status={producer.producer?.verification} />
        </div>
      )}
      <div className="row small" style={{ marginTop: 10 }}>
        <span className="muted">🙋🏾 {plural(event.going.length, 'pessoa vai', 'pessoas vão')}</span>
        {event.accessibility.slice(0, 2).map((a) => (
          <span key={a} className="chip small">
            {getAccessibility(a)?.short}
          </span>
        ))}
      </div>
    </Link>
  )
}
