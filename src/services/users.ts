import { getDB, updateDB } from '../store/db'
import type { PlanId, ProducerInfo, User } from '../types'

export const findUser = (id: string) => getDB().users.find((u) => u.id === id)

export function updateProfile(userId: string, patch: Partial<Pick<User, 'name' | 'bio' | 'city' | 'neighborhood'>>) {
  updateDB((db) => {
    const u = db.users.find((x) => x.id === userId)
    if (u) Object.assign(u, patch)
  })
}

export function updateProducer(userId: string, patch: Partial<ProducerInfo>) {
  updateDB((db) => {
    const u = db.users.find((x) => x.id === userId)
    if (u?.producer) Object.assign(u.producer, patch)
  })
}

/** Assinatura simulada: nenhum pagamento real é feito. */
export function subscribePlan(userId: string, plan: PlanId) {
  updateDB((db) => {
    const u = db.users.find((x) => x.id === userId)
    if (u?.producer) {
      u.producer.plan = plan
      u.producer.planSince = new Date().toISOString()
      if (plan === 'raiz' && u.producer.verification === 'pending') u.producer.verification = 'none'
    }
  })
}

export function requestVerification(userId: string) {
  updateProducer(userId, { verification: 'pending' })
}

/** Usuário segue/deixa de seguir um produtor. */
export function toggleFollow(userId: string, producerId: string) {
  updateDB((db) => {
    const u = db.users.find((x) => x.id === userId)
    if (!u || userId === producerId) return
    u.following = u.following.includes(producerId)
      ? u.following.filter((id) => id !== producerId)
      : [...u.following, producerId]
  })
}

/** Conexão mútua entre produtores (parcerias, fornecedores). */
export function toggleConnection(producerA: string, producerB: string) {
  updateDB((db) => {
    const a = db.users.find((x) => x.id === producerA)
    const b = db.users.find((x) => x.id === producerB)
    if (!a?.producer || !b?.producer || a.id === b.id) return
    const connected = a.producer.connections.includes(b.id)
    a.producer.connections = connected
      ? a.producer.connections.filter((id) => id !== b.id)
      : [...a.producer.connections, b.id]
    b.producer.connections = connected
      ? b.producer.connections.filter((id) => id !== a.id)
      : [...b.producer.connections, a.id]
  })
}

export const followersOf = (producerId: string, users: User[]) =>
  users.filter((u) => u.following.includes(producerId))
