import { Link } from 'react-router-dom'
import type { User } from '../types'
import { useDB } from '../store/db'
import { ratingOf } from '../services/social'
import { Avatar, CategoryChip, Stars, VerifiedBadge } from './ui'

export function ProducerCard({ producer }: { producer: User }) {
  const reviews = useDB((db) => db.reviews)
  const { avg, count } = ratingOf(producer.id, reviews)
  const p = producer.producer!
  return (
    <Link to={`/produtor/${producer.id}`} className="card card-link">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <Avatar user={producer} size={52} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{producer.name}</h3>
          <VerifiedBadge status={p.verification} />
          <div className="small muted">
            📍 {producer.neighborhood}, {producer.city}
          </div>
        </div>
      </div>
      <p className="small" style={{ margin: '12px 0' }}>
        {p.headline || producer.bio}
      </p>
      <div className="row between">
        <CategoryChip id={p.category} />
        <Stars value={avg} count={count} />
      </div>
    </Link>
  )
}
