import { updateDB, uid } from '../store/db'
import type { Comment, CommentTarget, Post, Review, User } from '../types'
import { getPlan } from '../config/plans'
import { PermissionError } from './events'

/** Regra de negócio: só Produtor com plano que permite publica no feed. */
export function canPost(user: User | undefined): { ok: boolean; reason?: string } {
  if (!user) return { ok: false, reason: 'Entre na sua conta.' }
  if (user.role !== 'producer' || !user.producer) {
    return { ok: false, reason: 'Apenas Produtores Culturais publicam. Você pode comentar e reagir.' }
  }
  const plan = getPlan(user.producer.plan)
  if (!plan) return { ok: false, reason: 'Escolha um plano para começar a publicar.' }
  if (!plan.limits.canPost) return { ok: false, reason: `O plano ${plan.name} não inclui publicações no feed.` }
  return { ok: true }
}

export function createPost(user: User, input: Pick<Post, 'text' | 'category'>) {
  const check = canPost(user)
  if (!check.ok) throw new PermissionError(check.reason)
  updateDB((db) => {
    db.posts.unshift({
      ...input,
      id: uid('p'),
      producerId: user.id,
      likes: [],
      createdAt: new Date().toISOString(),
    })
  })
}

export function toggleLike(userId: string, postId: string) {
  updateDB((db) => {
    const p = db.posts.find((x) => x.id === postId)
    if (!p) return
    p.likes = p.likes.includes(userId) ? p.likes.filter((id) => id !== userId) : [...p.likes, userId]
  })
}

/** Qualquer pessoa logada comenta (usuário e produtor). */
export function addComment(user: User, targetType: CommentTarget, targetId: string, text: string) {
  const clean = text.trim()
  if (!clean) return
  updateDB((db) => {
    db.comments.push({
      id: uid('c'),
      targetType,
      targetId,
      authorId: user.id,
      text: clean,
      createdAt: new Date().toISOString(),
    })
  })
}

export function addReview(user: User, producerId: string, rating: number, text: string) {
  if (user.id === producerId) throw new PermissionError('Você não pode avaliar o próprio perfil.')
  updateDB((db) => {
    const existing = db.reviews.find((r) => r.producerId === producerId && r.authorId === user.id)
    if (existing) {
      existing.rating = rating
      existing.text = text
      existing.createdAt = new Date().toISOString()
    } else {
      db.reviews.unshift({ id: uid('r'), producerId, authorId: user.id, rating, text, createdAt: new Date().toISOString() })
    }
  })
}

export function ratingOf(producerId: string, reviews: Review[]) {
  const list = reviews.filter((r) => r.producerId === producerId)
  const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0
  return { avg, count: list.length }
}

/**
 * Apaga um comentário. Pode apagar: quem escreveu, ou o produtor dono do
 * evento/post onde o comentário foi feito (moderação do próprio espaço).
 */
export function canDeleteComment(user: User | undefined, comment: Comment, contentOwnerId?: string) {
  if (!user) return false
  return comment.authorId === user.id || (!!contentOwnerId && contentOwnerId === user.id)
}

export function deleteComment(user: User, commentId: string) {
  updateDB((db) => {
    const c = db.comments.find((x) => x.id === commentId)
    if (!c) return
    const owner =
      c.targetType === 'event' ? db.events.find((e) => e.id === c.targetId)?.producerId : db.posts.find((p) => p.id === c.targetId)?.producerId
    if (!canDeleteComment(user, c, owner)) throw new PermissionError('Você não pode apagar este comentário.')
    db.comments = db.comments.filter((x) => x.id !== commentId)
  })
}

/** Só quem escreveu pode editar o próprio comentário. */
export function editComment(user: User, commentId: string, text: string) {
  const clean = text.trim()
  if (!clean) return
  updateDB((db) => {
    const c = db.comments.find((x) => x.id === commentId)
    if (!c) return
    if (c.authorId !== user.id) throw new PermissionError('Você só pode editar os seus comentários.')
    c.text = clean
    c.editedAt = new Date().toISOString()
  })
}
