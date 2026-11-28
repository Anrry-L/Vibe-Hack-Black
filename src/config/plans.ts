import type { PlanId } from '../types'

// Planos do Produtor Cultural. O pagamento é simulado no MVP.

export interface Plan {
  id: PlanId
  name: string
  tagline: string
  priceMonthly: number
  priceYearly: number
  audience: string
  features: string[]
  limits: {
    maxActiveEvents: number | null // null = ilimitado
    canPost: boolean
    canReceiveQuotes: boolean
    canRequestVerification: boolean
  }
  highlight?: boolean
}

export const PLANS: Plan[] = [
  {
    id: 'raiz',
    name: 'Raiz',
    tagline: 'Para começar a ser encontrado',
    priceMonthly: 0,
    priceYearly: 0,
    audience: 'Quem está chegando na plataforma',
    features: [
      'Perfil público com portfólio e "Raiz → Presente"',
      'Até 2 eventos ativos',
      'Recebe pedidos de interesse',
      'Aparece na busca por cidade e categoria',
    ],
    limits: { maxActiveEvents: 2, canPost: false, canReceiveQuotes: false, canRequestVerification: false },
  },
  {
    id: 'semente',
    name: 'Semente',
    tagline: 'Para autônomos e microempreendedores',
    priceMonthly: 19.9,
    priceYearly: 199,
    audience: 'Trancistas, artesãs, costureiras, mestres e MEIs',
    features: [
      'Tudo do Raiz',
      'Eventos ilimitados',
      'Publicações no feed',
      'Pedidos de orçamento e agendamento',
      'Selo de produtor verificado',
    ],
    limits: { maxActiveEvents: null, canPost: true, canReceiveQuotes: true, canRequestVerification: true },
    highlight: true,
  },
  {
    id: 'comunidade',
    name: 'Comunidade',
    tagline: 'Para coletivos, grupos e organizações',
    priceMonthly: 49.9,
    priceYearly: 499,
    audience: 'Grupos de dança, nações de maracatu, ateliês e coletivos',
    features: [
      'Tudo do Semente',
      'Destaque nas buscas e na página inicial',
      'Página de coletivo com vários integrantes (em breve)',
      'Relatório de alcance dos eventos',
    ],
    limits: { maxActiveEvents: null, canPost: true, canReceiveQuotes: true, canRequestVerification: true },
  },
]

export const getPlan = (id: PlanId | null | undefined) => PLANS.find((p) => p.id === id)
