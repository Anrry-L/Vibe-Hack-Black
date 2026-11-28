import { getDB, updateDB } from '../store/db'
import type { PlanId, ProducerInfo, User } from '../types'

export const findUser = (id: string) => getDB().users.find((u) => u.id === id)

export function updateProfile(
  userId: string,
  patch: Partial<Pick<User, 'name' | 'bio' | 'city' | 'neighborhood' | 'avatarColor' | 'interests'>>,
) {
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

export class AccountError extends Error {}

export function updateEmail(userId: string, email: string) {
  const clean = email.trim().toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) throw new AccountError('Digite um e-mail válido.')
  if (getDB().users.some((u) => u.email === clean && u.id !== userId)) throw new AccountError('Este e-mail já está em uso.')
  updateDB((db) => {
    const u = db.users.find((x) => x.id === userId)
    if (u) u.email = clean
  })
}

/** Troca de senha (demo: armazenamento local, sem criptografia). */
export function changePassword(userId: string, current: string, next: string) {
  const u = findUser(userId)
  if (!u || u.password !== current) throw new AccountError('A senha atual está incorreta.')
  if (next.length < 4) throw new AccountError('A nova senha precisa ter pelo menos 4 caracteres.')
  updateDB((db) => {
    const x = db.users.find((y) => y.id === userId)
    if (x) x.password = next
  })
}
