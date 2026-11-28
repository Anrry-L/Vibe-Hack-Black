import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'tece:theme'

function initial(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // sem armazenamento: usa o padrão
  }
  return 'dark' // a paleta oficial da TECE é escura
}

export function applyInitialTheme() {
  document.documentElement.dataset.theme = initial()
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) || initial())
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      // ignora
    }
  }, [theme])
  return { theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }
}
