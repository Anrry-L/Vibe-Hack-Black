import { getDB, updateDB, uid } from '../store/db'
import type { CultureEvent, User } from '../types'
import { getPlan } from '../config/plans'
import { todayISO } from '../utils/format'

export interface EventFilters {
  q?: string
  city?: string
  neighborhood?: string
  category?: string
  culture?: string
  dateFrom?: string
  price?: '' | 'gratis' | 'ate30' | 'ate60'
  accessibility?: string[]
  includePast?: boolean
}

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

export function searchEvents(events: CultureEvent[], users: User[], f: EventFilters): CultureEvent[] {
  const today = todayISO()
  const terms = f.q ? normalize(f.q).split(/\s+/).filter(Boolean) : []
  return events
    .filter((e) => {
      if (!f.includePast && e.date < today) return false
      if (f.city && e.city !== f.city) return false
      if (f.neighborhood && e.neighborhood !== f.neighborhood) return false
      if (f.category && e.category !== f.category) return false
      if (f.culture && e.culture !== f.culture) return false
      if (f.dateFrom && e.date < f.dateFrom) return false
      if (f.price === 'gratis' && e.price > 0) return false
      if (f.price === 'ate30' && e.price > 30) return false
      if (f.price === 'ate60' && e.price > 60) return false
      if (f.accessibility?.length && !f.accessibility.every((a) => e.accessibility.includes(a))) return false
      if (terms.length) {
        const producer = users.find((u) => u.id === e.producerId)
        const hay = normalize(
          [e.title, e.description, e.neighborhood, e.city, e.category, producer?.name ?? ''].join(' '),
        )
        if (!terms.every((t) => hay.includes(t))) return false
      }
      return true
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
}

export function activeEventsOf(producerId: string) {
  const today = todayISO()
  return getDB().events.filter((e) => e.producerId === producerId && e.date >= today)
}

export class PermissionError extends Error {}

/** Regra de negócio: só Produtor Cultural com plano publica eventos. */
export function assertCanPublishEvent(user: User | undefined) {
  if (!user || user.role !== 'producer' || !user.producer) {
    throw new PermissionError('Apenas Produtores Culturais podem publicar eventos.')
  }
  const plan = getPlan(user.producer.plan)
  if (!plan) throw new PermissionError('Escolha um plano para começar a publicar.')
  const max = plan.limits.maxActiveEvents
  if (max !== null && activeEventsOf(user.id).length >= max) {
    throw new PermissionError(`O plano ${plan.name} permite até ${max} eventos ativos. Faça upgrade para publicar mais.`)
  }
}

export type NewEventInput = Omit<CultureEvent, 'id' | 'producerId' | 'going' | 'createdAt'>

export function createEvent(user: User, input: NewEventInput): CultureEvent {
  assertCanPublishEvent(user)
  const event: CultureEvent = {
    ...input,
    id: uid('ev'),
    producerId: user.id,
    going: [],
    createdAt: new Date().toISOString(),
  }
  updateDB((db) => {
    db.events.push(event)
  })
  return event
}

export function deleteEvent(user: User, eventId: string) {
  updateDB((db) => {
    db.events = db.events.filter((e) => !(e.id === eventId && e.producerId === user.id))
    db.comments = db.comments.filter((c) => !(c.targetType === 'event' && c.targetId === eventId))
  })
}

export function toggleGoing(userId: string, eventId: string) {
  updateDB((db) => {
    const e = db.events.find((x) => x.id === eventId)
    if (!e) return
    e.going = e.going.includes(userId) ? e.going.filter((id) => id !== userId) : [...e.going, userId]
  })
}
