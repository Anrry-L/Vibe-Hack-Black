// Categorias de oferta/evento. Cada uma pertence a uma ou mais culturas.

export interface Category {
  id: string
  name: string
  emoji: string
  cultures: string[]
}

export const CATEGORIES: Category[] = [
  { id: 'trancas', name: 'Tranças e penteados', emoji: '💇🏾‍♀️', cultures: ['afro-brasileira'] },
  { id: 'danca', name: 'Dança afro', emoji: '💃🏾', cultures: ['afro-brasileira', 'indigena', 'cigana'] },
  { id: 'maracatu', name: 'Maracatu e percussão', emoji: '🥁', cultures: ['afro-brasileira'] },
  { id: 'trajes', name: 'Moda e trajes', emoji: '👗', cultures: ['afro-brasileira', 'indigena', 'cigana'] },
  { id: 'artesanato', name: 'Artesanato', emoji: '🧺', cultures: ['afro-brasileira', 'indigena', 'quilombola'] },
  { id: 'capoeira', name: 'Capoeira', emoji: '🤸🏾', cultures: ['afro-brasileira'] },
  { id: 'gastronomia', name: 'Gastronomia', emoji: '🍲', cultures: ['afro-brasileira', 'quilombola', 'indigena'] },
  { id: 'feira', name: 'Feiras e mercados', emoji: '🛍️', cultures: ['afro-brasileira', 'quilombola', 'indigena', 'cigana'] },
  { id: 'musica', name: 'Música e shows', emoji: '🎤', cultures: ['afro-brasileira', 'cigana'] },
  { id: 'formacao', name: 'Oficinas e formação', emoji: '📚', cultures: ['afro-brasileira', 'indigena', 'quilombola', 'cigana'] },
]

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id)
