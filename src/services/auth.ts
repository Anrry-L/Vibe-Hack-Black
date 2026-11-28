import { getDB, updateDB, uid } from '../store/db'
import type { Role, User } from '../types'
import { DEFAULT_CULTURE } from '../config/cultures'

const AVATAR_COLORS = ['#C4532A', '#2F6B4F', '#E0A526', '#7A3E2B', '#3E5C76', '#8C4A6B']

export interface SignupInput {
  name: string
  email: string
  password: string
  role: Role
  city: string
  neighborhood: string
  category?: string
}

export class AuthError extends Error {}

export function signup(input: SignupInput): User {
  const email = input.email.trim().toLowerCase()
  if (getDB().users.some((u) => u.email === email)) {
    throw new AuthError('Já existe uma conta com este e-mail.')
  }
  if (input.password.length < 4) throw new AuthError('A senha precisa ter pelo menos 4 caracteres.')

  const user: User = {
    id: uid('u'),
    name: input.name.trim(),
    email,
    password: input.password,
    role: input.role,
    city: input.city,
    neighborhood: input.neighborhood,
    bio: '',
    avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    following: [],
    createdAt: new Date().toISOString(),
  }

  if (input.role === 'producer') {
    user.producer = {
      category: input.category ?? 'trancas',
      culture: DEFAULT_CULTURE,
      headline: '',
      services: [],
      portfolio: [],
      territory: `${input.neighborhood}, ${input.city}`,
      verification: 'none',
      roots: { title: '', origin: '', present: '' },
      plan: null, // bloqueado até escolher um plano
      connections: [],
    }
  }

  updateDB((db) => {
    db.users.push(user)
    db.sessionUserId = user.id
  })
  return user
}

export function login(email: string, password: string): User {
  const user = getDB().users.find((u) => u.email === email.trim().toLowerCase())
  if (!user || user.password !== password) throw new AuthError('E-mail ou senha incorretos.')
  updateDB((db) => {
    db.sessionUserId = user.id
  })
  return user
}

export function loginAs(userId: string) {
  updateDB((db) => {
    db.sessionUserId = userId
  })
}

export function logout() {
  updateDB((db) => {
    db.sessionUserId = null
  })
}
