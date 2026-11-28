// Modelos de domínio da TECE.
// Mantidos independentes da camada de armazenamento, para que o
// localStorage possa ser trocado por uma API real (ex.: Supabase) sem
// alterar as telas.

export type Role = 'user' | 'producer'

export type PlanId = 'raiz' | 'semente' | 'comunidade'

export type VerificationStatus = 'none' | 'pending' | 'verified'

export interface Service {
  name: string
  price: string // texto livre: "a partir de R$ 180"
}

export interface PortfolioItem {
  title: string
}

export interface RootsSection {
  title: string
  origin: string // a raiz: origem e história da prática
  present: string // o presente: como ela vive hoje no trabalho do produtor
}

export interface ProducerInfo {
  category: string // id da categoria (config/categories)
  culture: string // id da cultura (config/cultures)
  headline: string
  services: Service[]
  portfolio: PortfolioItem[]
  territory: string // área de atuação
  verification: VerificationStatus
  roots: RootsSection
  plan: PlanId | null
  planSince?: string
  instagram?: string
  whatsapp?: string
  connections: string[] // ids de outros produtores (rede entre negócios)
}

export interface User {
  id: string
  name: string
  email: string
  password: string // apenas para a demo (armazenamento local)
  role: Role
  city: string
  neighborhood: string
  bio: string
  avatarColor: string
  following: string[] // ids de produtores seguidos
  interests?: string[] // categorias de interesse (recomendações)
  producer?: ProducerInfo
  createdAt: string
}

export interface CultureEvent {
  id: string
  producerId: string
  title: string
  description: string
  category: string
  culture: string
  city: string
  neighborhood: string
  address: string
  date: string // AAAA-MM-DD
  time: string // HH:MM
  price: number // 0 = gratuito
  accessibility: string[] // ids de config/accessibility
  lat?: number
  lng?: number
  going: string[] // ids de usuários que clicaram "Eu vou"
  createdAt: string
}

export interface Post {
  id: string
  producerId: string
  text: string
  category: string
  likes: string[]
  createdAt: string
}

export type CommentTarget = 'event' | 'post'

export interface Comment {
  id: string
  targetType: CommentTarget
  targetId: string
  authorId: string
  text: string
  createdAt: string
  editedAt?: string
}

export interface Review {
  id: string
  producerId: string
  authorId: string
  rating: number // 1 a 5
  text: string
  createdAt: string
}

export type RequestType = 'interesse' | 'orcamento'
export type RequestStatus = 'novo' | 'respondido' | 'fechado'

export interface ServiceRequest {
  id: string
  producerId: string
  fromUserId: string
  type: RequestType
  service: string
  message: string
  preferredDate?: string
  status: RequestStatus
  reply?: string
  createdAt: string
}

export interface Database {
  version: number
  users: User[]
  events: CultureEvent[]
  posts: Post[]
  comments: Comment[]
  reviews: Review[]
  requests: ServiceRequest[]
  sessionUserId: string | null
}
