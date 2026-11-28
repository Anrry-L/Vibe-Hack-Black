import type { CultureEvent } from '../types'

// Coordenadas aproximadas do centro de cada bairro (Recife e RMR).
// Eventos sem lat/lng usam o centro do bairro, com um pequeno deslocamento
// para os pinos não ficarem empilhados.
export const NEIGHBORHOOD_COORDS: Record<string, [number, number]> = {
  'Recife/Boa Vista': [-8.0597, -34.8871],
  'Recife/Bairro do Recife': [-8.0631, -34.8711],
  'Recife/Santo Amaro': [-8.0475, -34.882],
  'Recife/Casa Amarela': [-8.0265, -34.9165],
  'Recife/Nova Descoberta': [-8.006, -34.92],
  'Recife/Alto José do Pinho': [-8.0195, -34.908],
  'Recife/Água Fria': [-8.015, -34.899],
  'Recife/Várzea': [-8.045, -34.96],
  'Recife/Ibura': [-8.118, -34.94],
  'Recife/Boa Viagem': [-8.119, -34.9],
  'Recife/São José': [-8.07, -34.879],
  'Recife/Santo Antônio': [-8.064, -34.878],
  'Olinda/Sítio Histórico': [-8.013, -34.851],
  'Olinda/Amaro Branco': [-8.005, -34.843],
  'Olinda/Guadalupe': [-8.008, -34.856],
  'Olinda/Peixinhos': [-8.023, -34.874],
  'Olinda/Rio Doce': [-7.963, -34.842],
  'Jaboatão dos Guararapes/Prazeres': [-8.17, -34.92],
  'Jaboatão dos Guararapes/Piedade': [-8.168, -34.913],
  'Jaboatão dos Guararapes/Cavaleiro': [-8.105, -34.96],
  'Igarassu/Centro': [-7.834, -34.906],
  'Igarassu/Cruz de Rebouças': [-7.81, -34.93],
}

/** Marco Zero do Recife: centro padrão quando não há localização. */
export const DEFAULT_CENTER: [number, number] = [-8.0631, -34.8711]

function jitter(id: string, axis: number) {
  let h = axis * 7919
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return ((h % 1000) / 1000 - 0.5) * 0.004
}

export function eventCoords(e: CultureEvent): [number, number] {
  if (e.lat !== undefined && e.lng !== undefined) return [e.lat, e.lng]
  const base = NEIGHBORHOOD_COORDS[`${e.city}/${e.neighborhood}`] ?? DEFAULT_CENTER
  return [base[0] + jitter(e.id, 1), base[1] + jitter(e.id, 2)]
}

/** Distância em km entre dois pontos (fórmula de Haversine). */
export function distanceKm(a: [number, number], b: [number, number]) {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b[0] - a[0])
  const dLng = toRad(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function formatKm(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace('.', ',')} km`
}
