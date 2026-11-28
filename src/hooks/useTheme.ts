import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'tece:theme'
const listeners = new Set<() => void>()

function initial(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // sem armazenamento: usa o padrão
  }
  return 'dark' // a paleta oficial da TECE é escura
}

let current: Theme = initial()

export function applyInitialTheme() {
  document.documentElement.dataset.theme = current
}

function setTheme(t: Theme) {
  current = t
  document.documentElement.dataset.theme = t
  try {
    localStorage.setItem(KEY, t)
  } catch {
    // ignora
  }
  listeners.forEach((l) => l())
}

/** Tema compartilhado por todo o app (cabeçalho, mapa, etc.). */
export function useTheme() {
  const theme = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    () => current,
  )
  return { theme, toggle: () => setTheme(current === 'dark' ? 'light' : 'dark') }
}
