// Fotos reais da Wikimedia Commons (licenças livres, com atribuição).
// Cada arquivo tem autor e licença na própria página:
//   https://commons.wikimedia.org/wiki/File:<nome do arquivo>
// As imagens são carregadas direto da Commons. Se não carregarem (sem
// internet ou bloqueio), o componente Media mostra a ilustração da categoria.

export const commonsUrl = (file: string, width = 900) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`

export const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`

/** Foto específica de cada evento/post de exemplo. */
export const PHOTO_BY_ID: Record<string, string> = {
  // eventos
  ev_oficina_trancas: 'Long cornrows.jpg',
  ev_ensaio_maracatu: 'Maracatu Nação - Recife, Pernambuco, Brazil.jpg',
  ev_aulao_danca: 'Woman dancing african dance in the street, São Paulo downtown.jpg',
  ev_mercado_ayo: 'Artesanato feira Caruaru.jpg',
  ev_turbante: 'African Textile Design Pattern.jpg',
  ev_espetaculo_ori: 'Afro-Brasilian Dancer Kelly Baldonado - Dun Laoghaire 2009 (3876573276).jpg',
  ev_roda_capoeira: 'Roda de capoeira1.jpg',
  ev_acaraje: 'Acaraje-Baiana.jpg',
  ev_cortejo: 'Music instrument alfaia.jpg',
  // posts
  p1: 'Box Braids.jpg',
  p2: 'African Textile Design Pattern.jpg',
  p3: 'Maracatu Nação - Recife, Pernambuco, Brazil(2).jpg',
  p4: 'Samba de Roda do Recôncavo - Bahia - 3909 010.jpg',
  p5: 'Feira de artesanato em Viçosa 02.jpg',
}

/** Fotos por categoria, para eventos novos, portfólio e capas. */
export const CATEGORY_PHOTOS: Record<string, string[]> = {
  trancas: ['Long cornrows.jpg', 'Box Braids.jpg', 'Cornrows Into Braided Bun.JPG', 'Senegalese braids.jpg'],
  danca: ['Woman dancing african dance in the street, São Paulo downtown.jpg', 'Afro-Brasilian Dancer Kelly Baldonado - Dun Laoghaire 2009 (3876573276).jpg', 'Samba de Roda do Recôncavo - Bahia - 3909 010.jpg'],
  maracatu: ['Maracatu Nação - Recife, Pernambuco, Brazil.jpg', 'Maracatu Nação - Recife, Pernambuco, Brazil(2).jpg', 'Maracatu Estrelha Brilhante do Recife - 0144.jpg', 'Music instrument alfaia.jpg'],
  trajes: ['African Textile Design Pattern.jpg', 'Alberto Henschel - Negra com turbante.jpg'],
  artesanato: ['Feira de artesanato em Viçosa 02.jpg', 'Artesanato feira Caruaru.jpg'],
  capoeira: ['Roda de capoeira1.jpg', 'Capoeira-three-berimbau-one-pandeiro.jpg'],
  gastronomia: ['Acaraje-Baiana.jpg', 'Baiana do acaraje.jpg'],
  feira: ['Artesanato feira Caruaru.jpg', 'Feira de artesanato em Viçosa 02.jpg'],
  musica: ['Abe agbe afoxe.jpg', 'Samba de Roda do Recôncavo - Bahia - 3909 005.jpg'],
  formacao: ['Samba de Roda do Recôncavo - Bahia - 3909 005.jpg', 'Capoeira-three-berimbau-one-pandeiro.jpg'],
}

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

export function photoFile(category: string, seed: string): string | undefined {
  if (PHOTO_BY_ID[seed]) return PHOTO_BY_ID[seed]
  const list = CATEGORY_PHOTOS[category]
  if (!list?.length) return undefined
  return list[hash(seed) % list.length]
}

/** Lista única de arquivos usados (para a página de créditos/README). */
export const ALL_PHOTOS = [...new Set([...Object.values(PHOTO_BY_ID), ...Object.values(CATEGORY_PHOTOS).flat()])]
