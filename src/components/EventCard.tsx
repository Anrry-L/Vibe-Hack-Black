import { Link } from 'react-router-dom'
import type { CultureEvent } from '../types'
import { useDB } from '../store/db'
import { formatDate, formatPrice, plural } from '../utils/format'
import { getCategory } from '../config/categories'
import { Thumb } from './Thumb'
import { AccessChip, CategoryChip, Meta, VerifiedBadge } from './ui'

export function EventCard({ event }: { event: CultureEvent }) {
  const producer = useDB((db) => db.users.find((u) => u.id === event.producerId))
  return (
    <Link to={`/evento/${event.id}`} className="card card-link event-card">
      <div className="cover">
        <Thumb category={event.category} seed={event.id} label={getCategory(event.category)?.name} />
        <span className="pill left">{formatDate(event.date)}</span>
        <span className={`pill right ${event.price <= 0 ? 'free' : ''}`}>{formatPrice(event.price)}</span>
      </div>
      <div className="body">
        <div>
          <CategoryChip id={event.category} />
        </div>
        <h3>{event.title}</h3>
        <div className="meta-list">
          <Meta icon="pin">
            {event.neighborhood}, {event.city}
          </Meta>
          <Meta icon="clock">{event.time}</Meta>
        </div>
        {producer && (
          <div className="row small" style={{ marginTop: 6, gap: 6 }}>
            <span className="muted">por</span> <strong>{producer.name}</strong>
            <VerifiedBadge status={producer.producer?.verification} />
          </div>
        )}
      </div>
      <div className="foot">
        <Meta icon="users">{plural(event.going.length, 'pessoa vai', 'pessoas vão')}</Meta>
        {event.accessibility[0] && <AccessChip id={event.accessibility[0]} />}
      </div>
    </Link>
  )
}
