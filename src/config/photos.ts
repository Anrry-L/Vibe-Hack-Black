// Fotos dos eventos de exemplo, escolhidas pela equipe e salvas no projeto
// (src/assets/photos). Por estarem no projeto, aparecem mesmo sem internet.
// Em produção, cada produtor envia as próprias fotos.

import maracatu from '../assets/photos/maracatu.webp'
import trancas from '../assets/photos/trancas.webp'
import capoeira from '../assets/photos/capoeira.webp'
import dancaPraca from '../assets/photos/danca-praca.webp'
import turbante from '../assets/photos/turbante.webp'
import acaraje from '../assets/photos/acaraje.webp'
import mercadoAyo from '../assets/photos/mercado-ayo.webp'
import espetaculoOri from '../assets/photos/espetaculo-ori.webp'
import alfaia from '../assets/photos/alfaia.webp'

/** Foto específica de cada evento/post de exemplo. */
export const PHOTO_BY_ID: Record<string, string> = {
  // eventos
  ev_ensaio_maracatu: maracatu,
  ev_oficina_trancas: trancas,
  ev_roda_capoeira: capoeira,
  ev_aulao_danca: dancaPraca,
  ev_turbante: turbante,
  ev_acaraje: acaraje,
  ev_mercado_ayo: mercadoAyo,
  ev_espetaculo_ori: espetaculoOri,
  ev_cortejo: alfaia, // Oficina de alfaia para iniciantes
  // posts
  p1: trancas,
  p2: turbante,
  p3: maracatu,
  p4: espetaculoOri,
  p5: mercadoAyo,
}

/** Fotos por categoria, para eventos novos, portfólio e capas de perfil. */
export const CATEGORY_PHOTOS: Record<string, string[]> = {
  trancas: [trancas],
  danca: [dancaPraca, espetaculoOri],
  maracatu: [maracatu, alfaia],
  trajes: [turbante],
  artesanato: [mercadoAyo],
  capoeira: [capoeira],
  gastronomia: [acaraje],
  feira: [mercadoAyo],
  musica: [maracatu],
  formacao: [alfaia],
}

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

export function photoFor(category: string, seed: string): string | undefined {
  if (PHOTO_BY_ID[seed]) return PHOTO_BY_ID[seed]
  const list = CATEGORY_PHOTOS[category]
  if (!list?.length) return undefined
  return list[hash(seed) % list.length]
}
