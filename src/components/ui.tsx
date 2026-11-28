import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { User, VerificationStatus } from '../types'
import { initials } from '../utils/format'
import { getCategory } from '../config/categories'

export function Avatar({ user, size = 40 }: { user: Pick<User, 'name' | 'avatarColor'>; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: user.avatarColor, fontSize: size * 0.38 }}>
      {initials(user.name)}
    </span>
  )
}

export function VerifiedBadge({ status, showPending = false }: { status?: VerificationStatus; showPending?: boolean }) {
  if (status === 'verified')
    return (
      <span className="badge-verified" title="Produtor verificado pela curadoria da TECE">
        ✔ Verificado
      </span>
    )
  if (status === 'pending' && showPending) return <span className="chip small">⏳ Verificação em análise</span>
  return null
}

export function Stars({ value, count }: { value: number; count?: number }) {
  const full = Math.round(value)
  return (
    <span className="row" style={{ gap: 6 }}>
      <span className="stars" aria-label={`${value.toFixed(1)} de 5`}>
        {'★'.repeat(full)}
        <span style={{ color: 'var(--c-border)' }}>{'★'.repeat(5 - full)}</span>
      </span>
      {count !== undefined && (
        <span className="small muted">
          {count ? `${value.toFixed(1)} (${count})` : 'sem avaliações'}
        </span>
      )}
    </span>
  )
}

export function CategoryChip({ id }: { id: string }) {
  const c = getCategory(id)
  if (!c) return null
  return (
    <span className="chip">
      {c.emoji} {c.name}
    </span>
  )
}

export function EmptyState({ emoji, title, children }: { emoji: string; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="emoji">{emoji}</div>
      <h3>{title}</h3>
      {children}
    </div>
  )
}

export function UserLink({ user }: { user: User }) {
  if (user.role === 'producer') return <Link to={`/produtor/${user.id}`}>{user.name}</Link>
  return <strong>{user.name}</strong>
}

/** Gradiente de capa a partir da categoria (substitui fotos na demo). */
export function coverStyle(seed: string) {
  const palettes = [
    ['var(--c-primary)', 'var(--c-accent)'],
    ['var(--c-secondary)', 'var(--c-accent)'],
    ['var(--c-ink)', 'var(--c-primary)'],
    ['var(--c-accent)', 'var(--c-primary)'],
    ['var(--c-secondary)', 'var(--c-ink)'],
  ]
  const n = [...seed].reduce((s, ch) => s + ch.charCodeAt(0), 0)
  const [a, b] = palettes[n % palettes.length]
  return { background: `linear-gradient(135deg, ${a}, ${b})` }
}
