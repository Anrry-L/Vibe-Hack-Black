export interface AccessibilityOption {
  id: string
  label: string
  short: string
}

export const ACCESSIBILITY: AccessibilityOption[] = [
  { id: 'cadeirante', label: 'Acessível para cadeirantes', short: '♿ Cadeirante' },
  { id: 'libras', label: 'Intérprete de Libras', short: '🤟🏾 Libras' },
  { id: 'audiodescricao', label: 'Audiodescrição', short: '🎧 Audiodescrição' },
  { id: 'infantil', label: 'Adequado para crianças', short: '🧒🏾 Infantil' },
  { id: 'transporte', label: 'Perto de transporte público', short: '🚌 Transporte' },
]

export const getAccessibility = (id: string) => ACCESSIBILITY.find((a) => a.id === id)
