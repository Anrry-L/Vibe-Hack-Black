// Culturas suportadas pela plataforma.
// Para expandir a TECE para outra comunidade, basta adicionar uma entrada
// aqui (e, se quiser, categorias próprias em categories.ts). Nada mais
// precisa ser refeito.

export interface Culture {
  id: string
  name: string
  description: string
  active: boolean // false = aparece como "em breve"
}

export const CULTURES: Culture[] = [
  {
    id: 'afro-brasileira',
    name: 'Cultura afro-brasileira',
    description: 'Tranças, maracatu, afoxé, capoeira, moda e gastronomia de matriz africana.',
    active: true,
  },
  {
    id: 'indigena',
    name: 'Culturas indígenas',
    description: 'Artesanato, grafismos, cantos e saberes dos povos originários.',
    active: false,
  },
  {
    id: 'quilombola',
    name: 'Culturas quilombolas',
    description: 'Saberes, festas e produção dos territórios quilombolas.',
    active: false,
  },
  {
    id: 'cigana',
    name: 'Culturas ciganas',
    description: 'Música, dança e tradições dos povos ciganos.',
    active: false,
  },
]

export const DEFAULT_CULTURE = 'afro-brasileira'

export const getCulture = (id: string) => CULTURES.find((c) => c.id === id)
