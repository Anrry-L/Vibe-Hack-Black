import { useSyncExternalStore } from 'react'
import type { Database } from '../types'
import { createSeed, SEED_VERSION } from '../data/seed'

// Banco de dados local (localStorage) com assinatura reativa.
// Toda leitura/escrita passa por aqui; os serviços em src/services
// expõem as regras de negócio. Para trocar por um backend real, basta
// reimplementar os serviços mantendo as mesmas assinaturas.

const STORAGE_KEY = 'tece:db'

function load(): Database {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Database
      if (parsed.version === SEED_VERSION) return parsed
    }
  } catch {
    // dados corrompidos: recomeça com a semente
  }
  return createSeed()
}

let state: Database = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // armazenamento cheio ou indisponível: segue só em memória
  }
}

export function getDB(): Database {
  return state
}

export function updateDB(mutator: (draft: Database) => void) {
  const draft = structuredClone(state)
  mutator(draft)
  state = draft
  persist()
  listeners.forEach((l) => l())
}

export function resetDB() {
  state = createSeed()
  persist()
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Hook reativo: re-renderiza quando o banco muda. */
export function useDB<T>(selector: (db: Database) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

export function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

persist()
