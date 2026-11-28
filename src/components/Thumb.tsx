import type { ReactElement } from 'react'

// Ilustrações das categorias, no estilo da marca: fundo marrom/preto com a
// trama de fios (laranja, branco quente e verde) e um objeto central.
// Substituem fotos na demo; em produção entram as fotos do produtor.

const C = {
  orange: '#F58218',
  orangeDark: '#C9620A',
  cream: '#F6F0E8',
  sand: '#FDE7C4',
  green: '#7FB241',
  deepGreen: '#123A33',
  brown: '#2E1B0C',
  skin: '#6B3E22',
  skinDark: '#4A2A16',
  ink: '#0C0B09',
}

const BACKGROUNDS = [
  [C.brown, C.ink],
  [C.deepGreen, C.ink],
  ['#5A2C0A', C.brown],
  [C.ink, C.brown],
]

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

const art: Record<string, ReactElement> = {
  trancas: (
    <g>
      {/* cabeça de costas com tranças nagô */}
      <ellipse cx="200" cy="112" rx="58" ry="64" fill={C.skinDark} />
      {[-36, -18, 0, 18, 36].map((dx, i) => (
        <path key={i} d={`M${200 + dx * 0.6} 52 Q ${200 + dx * 1.4} 110 ${200 + dx} 168`} stroke={i % 2 ? C.sand : C.orange} strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="10 5" />
      ))}
      {[-26, 0, 26].map((dx, i) => (
        <rect key={i} x={194 + dx} y="160" width="12" height="62" rx="6" fill={i === 1 ? C.orange : C.sand} />
      ))}
      <circle cx="200" cy="222" r="7" fill={C.green} />
    </g>
  ),
  danca: (
    <g>
      <circle cx="200" cy="62" r="18" fill={C.skin} />
      <path d="M200 80 L200 132" stroke={C.skin} strokeWidth="14" strokeLinecap="round" />
      <path d="M200 92 L156 52 M200 92 L246 60" stroke={C.skin} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M200 120 C 150 150 120 190 112 214 Q 156 200 200 214 Q 244 200 288 214 C 280 190 250 150 200 120Z" fill={C.orange} />
      <path d="M128 206 Q 164 194 200 206 Q 236 194 272 206" stroke={C.sand} strokeWidth="6" fill="none" />
      <path d="M150 52 q -10 -16 6 -24 M252 58 q 14 -12 2 -26" stroke={C.green} strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  ),
  maracatu: (
    <g>
      <path d="M128 92 L128 186 A72 22 0 0 0 272 186 L272 92Z" fill={C.orange} />
      <path d="M128 100 L164 186 L200 100 L236 186 L272 100" stroke={C.ink} strokeWidth="5" fill="none" strokeLinejoin="round" />
      <ellipse cx="200" cy="92" rx="72" ry="22" fill={C.sand} />
      <ellipse cx="200" cy="92" rx="72" ry="22" fill="none" stroke={C.brown} strokeWidth="5" />
      <path d="M150 36 L214 84 M262 30 L194 86" stroke={C.cream} strokeWidth="8" strokeLinecap="round" />
      <circle cx="150" cy="36" r="9" fill={C.green} />
      <circle cx="262" cy="30" r="9" fill={C.green} />
    </g>
  ),
  trajes: (
    <g>
      <path d="M200 30 q 0 -14 12 -12" stroke={C.cream} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M200 30 L150 58 L250 58Z" fill="none" stroke={C.cream} strokeWidth="5" strokeLinejoin="round" />
      <path d="M168 58 L232 58 L246 104 L276 214 L124 214 L154 104Z" fill={C.orange} />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <path key={`${r}${c}`} d={`M${148 + c * 26 + (r % 2) * 13} ${118 + r * 24} l10 -10 l10 10 l-10 10z`} fill={(r + c) % 2 ? C.ink : C.sand} />
        )),
      )}
      <path d="M154 104 L246 104" stroke={C.green} strokeWidth="8" />
    </g>
  ),
  artesanato: (
    <g>
      <path d="M150 108 A 50 56 0 0 1 250 108" stroke={C.sand} strokeWidth="10" fill="none" />
      <path d="M118 108 L282 108 L258 212 L142 212Z" fill={C.orange} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${124 - i * -6} ${130 + i * 22} L${276 - i * 6} ${130 + i * 22}`} stroke={C.brown} strokeWidth="6" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={`v${i}`} d={`M${140 + i * 24} 112 L${148 + i * 20} 210`} stroke={C.sand} strokeWidth="5" />
      ))}
      <ellipse cx="200" cy="108" rx="82" ry="10" fill={C.sand} />
    </g>
  ),
  capoeira: (
    <g>
      <path d="M150 30 Q 270 120 160 222" stroke={C.sand} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M150 30 L160 222" stroke={C.cream} strokeWidth="2.5" />
      <circle cx="176" cy="176" r="32" fill={C.orange} />
      <path d="M150 168 Q 176 150 202 168" stroke={C.brown} strokeWidth="5" fill="none" />
      <path d="M232 70 L262 48 M240 92 L276 82" stroke={C.green} strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  gastronomia: (
    <g>
      <path d="M176 30 q -12 20 0 40 M200 24 q -12 22 0 46 M224 30 q -12 20 0 40" stroke={C.cream} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
      <path d="M116 96 L284 96 Q 284 196 200 204 Q 116 196 116 96Z" fill={C.orange} />
      <rect x="104" y="86" width="192" height="18" rx="9" fill={C.sand} />
      <path d="M130 140 L270 140" stroke={C.brown} strokeWidth="5" />
      <ellipse cx="170" cy="216" rx="30" ry="12" fill={C.orangeDark} />
      <ellipse cx="232" cy="216" rx="30" ry="12" fill={C.orangeDark} />
      <path d="M150 214 L190 214 M212 214 L252 214" stroke={C.green} strokeWidth="5" />
    </g>
  ),
  feira: (
    <g>
      <path d="M100 70 L300 70 L300 92 L100 92Z" fill={C.cream} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${100 + i * 40} 92 L${100 + i * 40} 70 L${120 + i * 40} 70 L${120 + i * 40} 92 a10 10 0 0 1 -20 0`} fill={C.orange} />
      ))}
      <path d="M100 92 a10 10 0 0 0 20 0 M140 92 a10 10 0 0 0 20 0 M180 92 a10 10 0 0 0 20 0 M220 92 a10 10 0 0 0 20 0 M260 92 a10 10 0 0 0 20 0" fill={C.orange} />
      <path d="M112 100 L112 214 M288 100 L288 214" stroke={C.sand} strokeWidth="6" />
      <rect x="100" y="164" width="200" height="16" rx="4" fill={C.sand} />
      <circle cx="140" cy="150" r="14" fill={C.green} />
      <circle cx="176" cy="148" r="16" fill={C.orange} />
      <rect x="208" y="130" width="28" height="34" rx="4" fill={C.cream} />
      <circle cx="262" cy="150" r="14" fill={C.sand} />
    </g>
  ),
  musica: (
    <g>
      <rect x="176" y="44" width="48" height="84" rx="24" fill={C.sand} />
      {[64, 80, 96, 112].map((y) => (
        <path key={y} d={`M182 ${y} L218 ${y}`} stroke={C.brown} strokeWidth="3" />
      ))}
      <path d="M160 108 Q 160 156 200 156 Q 240 156 240 108" stroke={C.orange} strokeWidth="8" fill="none" />
      <path d="M200 156 L200 200 M170 204 L230 204" stroke={C.orange} strokeWidth="8" strokeLinecap="round" />
      <path d="M128 70 q -18 30 0 60 M108 58 q -28 42 0 84 M272 70 q 18 30 0 60 M292 58 q 28 42 0 84" stroke={C.green} strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  ),
  formacao: (
    <g>
      <path d="M200 76 Q 160 56 104 64 L104 196 Q 160 188 200 208Z" fill={C.cream} />
      <path d="M200 76 Q 240 56 296 64 L296 196 Q 240 188 200 208Z" fill={C.sand} />
      {[92, 112, 132, 152].map((y) => (
        <path key={y} d={`M122 ${y} Q 156 ${y - 6} 184 ${y + 4} M216 ${y + 4} Q 244 ${y - 6} 278 ${y}`} stroke={C.brown} strokeWidth="4" fill="none" opacity="0.6" />
      ))}
      <path d="M200 76 L200 208" stroke={C.orange} strokeWidth="6" />
      <path d="M200 60 q -20 -30 0 -40 q 20 10 0 40" fill={C.green} />
    </g>
  ),
}

/** Fios da trama ao fundo (o mesmo grafismo da logo). */
function Weave({ seed }: { seed: number }) {
  const offset = seed % 60
  return (
    <g opacity="0.22">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = 10 + i * 46 + (offset % 20)
        let d = `M-20 ${y}`
        for (let x = -20; x < 420; x += 40) d += ` l20 -16 l20 16`
        return <path key={i} d={d} stroke={[C.orange, C.cream, C.green][i % 3]} strokeWidth="7" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      })}
    </g>
  )
}

export function Thumb({ category, seed = '', className = '', label }: { category: string; seed?: string; className?: string; label?: string }) {
  const h = hash(seed + category)
  const [a, b] = BACKGROUNDS[h % BACKGROUNDS.length]
  const id = `g${h}`
  return (
    <svg className={`thumb ${className}`} viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label ?? category}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${id})`} />
      <Weave seed={h} />
      <circle cx="200" cy="124" r="104" fill={C.ink} opacity="0.35" />
      {art[category] ?? art.formacao}
    </svg>
  )
}
