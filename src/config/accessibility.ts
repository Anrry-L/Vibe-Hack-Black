export interface AccessibilityOption {
  id: string
  label: string
  short: string
  icon: string
}

export const ACCESSIBILITY: AccessibilityOption[] = [
  { id: 'cadeirante', icon: 'accessible', label: 'Acessível para cadeirantes', short: 'Cadeirante' },
  { id: 'libras', icon: 'hand', label: 'Intérprete de Libras', short: 'Libras' },
  { id: 'audiodescricao', icon: 'ear', label: 'Audiodescrição', short: 'Audiodescrição' },
  { id: 'infantil', icon: 'child', label: 'Adequado para crianças', short: 'Infantil' },
  { id: 'transporte', icon: 'bus', label: 'Perto de transporte público', short: 'Transporte' },
]

export const getAccessibility = (id: string) => ACCESSIBILITY.find((a) => a.id === id)
