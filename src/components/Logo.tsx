import logoDark from '../assets/brand/logo-dark.webp'
import logoLight from '../assets/brand/logo-light.webp'
import mark from '../assets/brand/mark.webp'

// Logo oficial da TECE. A versão "dark" (letras em branco quente) aparece
// no modo escuro; a "light" (letras escuras) no modo claro. A troca é feita
// por CSS (.only-dark / .only-light), sem JavaScript.

export function Logo({ height = 40, className = '', variant }: { height?: number; className?: string; variant?: 'dark' | 'light' }) {
  if (variant) {
    return (
      <span className={`logo ${className}`} style={{ height }}>
        <img src={variant === 'dark' ? logoDark : logoLight} alt="TECE: Tradição, Encontros, Cultura e Economia" style={{ height }} />
      </span>
    )
  }
  return (
    <span className={`logo ${className}`} style={{ height }}>
      <img src={logoDark} alt="TECE: Tradição, Encontros, Cultura e Economia" className="only-dark" style={{ height }} />
      <img src={logoLight} alt="TECE: Tradição, Encontros, Cultura e Economia" className="only-light" style={{ height }} />
    </span>
  )
}

export function LogoMark({ size = 36 }: { size?: number }) {
  return <img src={mark} alt="TECE" width={size} height={size} style={{ objectFit: 'contain' }} />
}
