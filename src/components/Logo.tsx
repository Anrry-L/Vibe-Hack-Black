// Logo conceito "a trama": fios de trança nagô que se cruzam e formam um
// pin de mapa. O ponto central é o encontro. As cores vêm do tema.

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {/* fio esquerdo do pin */}
      <path
        d="M32 58C20 45 12 35 12 25A20 20 0 0 1 32 5"
        fill="none"
        stroke="var(--c-primary)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* fio direito do pin */}
      <path
        d="M32 5a20 20 0 0 1 20 20c0 10-8 20-20 33"
        fill="none"
        stroke="var(--c-accent)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* trama interna: tranças cruzando */}
      <path
        d="M20 18c8 6 16 6 24 0M19 30c8-6 18-6 26 0"
        fill="none"
        stroke="var(--c-secondary)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="24" r="4.5" fill="var(--c-ink)" />
    </svg>
  )
}

export function Logo({ size = 36, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="row" style={{ gap: 8 }}>
      <LogoMark size={size} />
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: size * 0.7,
          letterSpacing: '0.06em',
          color: light ? '#fff' : 'var(--c-ink)',
        }}
      >
        TECE
      </span>
    </span>
  )
}

/** Padrão de trama usado como fundo decorativo. */
export function WeavePattern({ className }: { className?: string }) {
  const rows = Array.from({ length: 9 }, (_, i) => i)
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true">
      {rows.map((i) => (
        <path
          key={`a${i}`}
          d={`M0 ${20 + i * 45} C 100 ${-10 + i * 45}, 200 ${50 + i * 45}, 400 ${20 + i * 45}`}
          fill="none"
          stroke={i % 3 === 0 ? 'var(--c-primary)' : i % 3 === 1 ? 'var(--c-accent)' : 'var(--c-secondary)'}
          strokeWidth="10"
          strokeLinecap="round"
        />
      ))}
      {rows.map((i) => (
        <path
          key={`b${i}`}
          d={`M${20 + i * 45} 0 C ${-10 + i * 45} 100, ${50 + i * 45} 200, ${20 + i * 45} 400`}
          fill="none"
          stroke="#fff"
          strokeOpacity="0.5"
          strokeWidth="4"
        />
      ))}
    </svg>
  )
}
