import { useState } from 'react'
import { photoFor } from '../config/photos'
import { Thumb } from './Thumb'

/**
 * Foto do evento/post. Se não houver foto (ou ela falhar), mostra a
 * ilustração da categoria no mesmo espaço.
 */
export function Media({ category, seed, label, className = '' }: { category: string; seed: string; label?: string; className?: string; width?: number; credit?: boolean }) {
  const src = photoFor(category, seed)
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <Thumb category={category} seed={seed} className={className} label={label} />
  return (
    <figure className={`media ${className}`}>
      <img src={src} alt={label ?? ''} loading="lazy" decoding="async" onError={() => setFailed(true)} />
    </figure>
  )
}
