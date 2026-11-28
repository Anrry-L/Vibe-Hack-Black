import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { User, VerificationStatus } from '../types'
import { initials } from '../utils/format'
import { getCategory } from '../config/categories'
import { getAccessibility } from '../config/accessibility'
import { Icon } from './Icon'

export function Avatar({ user, size = 40 }: { user: Pick<User, 'name' | 'avatarColor'>; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: user.avatarColor, fontSize: size * 0.38 }} title={user.name}>
      {initials(user.name)}
    </span>
  )
}

export function VerifiedBadge({ status, showPending = false }: { status?: VerificationStatus; showPending?: boolean }) {
  if (status === 'verified')
    return (
      <span className="badge-verified" title="Produtor verificado pela curadoria da TECE">
        <Icon name="verified" size={15} /> Verificado
      </span>
    )
  if (status === 'pending' && showPending)
    return (
      <span className="chip small">
        <Icon name="hourglass" size={13} /> Verificação em análise
      </span>
    )
  return null
}

export function Stars({ value, count, size = 15 }: { value: number; count?: number; size?: number }) {
  const full = Math.round(value)
  return (
    <span className="row" style={{ gap: 6 }}>
      <span className="stars" aria-label={`${value.toFixed(1)} de 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Icon key={n} name="star" size={size} filled className={n <= full ? '' : 'off'} />
        ))}
      </span>
      {count !== undefined && <span className="small muted">{count ? `${value.toFixed(1)} (${count})` : 'Sem avaliações'}</span>}
    </span>
  )
}

export function CategoryChip({ id }: { id: string }) {
  const c = getCategory(id)
  if (!c) return null
  return <span className="chip">{c.name}</span>
}

export function AccessChip({ id, long = false }: { id: string; long?: boolean }) {
  const a = getAccessibility(id)
  if (!a) return null
  return (
    <span className="chip">
      <Icon name={a.icon} size={14} /> {long ? a.label : a.short}
    </span>
  )
}

export function Meta({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <span className="meta">
      <Icon name={icon} size={15} /> <span>{children}</span>
    </span>
  )
}

export function EmptyState({ icon = 'search', title, children }: { icon?: string; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon name={icon} size={24} />
      </div>
      <h3>{title}</h3>
      {children}
    </div>
  )
}

export function UserLink({ user }: { user: User }) {
  if (user.role === 'producer') return <Link to={`/produtor/${user.id}`}>{user.name}</Link>
  return <strong>{user.name}</strong>
}
