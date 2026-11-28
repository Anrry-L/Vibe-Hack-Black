import { Link } from 'react-router-dom'
import type { User } from '../types'
import { useDB } from '../store/db'
import { ratingOf } from '../services/social'
import { Avatar, CategoryChip, Meta, Stars, VerifiedBadge } from './ui'

export function ProducerCard({ producer }: { producer: User }) {
  const reviews = useDB((db) => db.reviews)
  const { avg, count } = ratingOf(producer.id, reviews)
  const p = producer.producer!
  return (
    <Link to={`/produtor/${producer.id}`} className="card card-link" style={{ height: '100%', gap: 12 }}>
      <div className="row nowrap" style={{ alignItems: 'flex-start', gap: 12 }}>
        <Avatar user={producer} size={52} />
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0 }}>{producer.name}</h3>
          <VerifiedBadge status={p.verification} />
          <div>
            <Meta icon="pin">
              {producer.neighborhood}, {producer.city}
            </Meta>
          </div>
        </div>
      </div>
      <p className="small" style={{ margin: 0, flex: 1 }}>
        {p.headline || producer.bio}
      </p>
      <div className="row between">
        <CategoryChip id={p.category} />
        <Stars value={avg} count={count} size={13} />
      </div>
    </Link>
  )
}
