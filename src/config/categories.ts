// Categorias de oferta/evento. Cada uma pertence a uma ou mais culturas.

export interface Category {
  id: string
  name: string
  cultures: string[]
}

export const CATEGORIES: Category[] = [
  { id: 'trancas', name: 'Tranças e penteados', cultures: ['afro-brasileira'] },
  { id: 'danca', name: 'Dança afro', cultures: ['afro-brasileira', 'indigena', 'cigana'] },
  { id: 'maracatu', name: 'Maracatu e percussão', cultures: ['afro-brasileira'] },
  { id: 'trajes', name: 'Moda e trajes', cultures: ['afro-brasileira', 'indigena', 'cigana'] },
  { id: 'artesanato', name: 'Artesanato', cultures: ['afro-brasileira', 'indigena', 'quilombola'] },
  { id: 'capoeira', name: 'Capoeira', cultures: ['afro-brasileira'] },
  { id: 'gastronomia', name: 'Gastronomia', cultures: ['afro-brasileira', 'quilombola', 'indigena'] },
  { id: 'feira', name: 'Feiras e mercados', cultures: ['afro-brasileira', 'quilombola', 'indigena', 'cigana'] },
  { id: 'musica', name: 'Música e shows', cultures: ['afro-brasileira', 'cigana'] },
  { id: 'formacao', name: 'Oficinas e formação', cultures: ['afro-brasileira', 'indigena', 'quilombola', 'cigana'] },
]

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id)
