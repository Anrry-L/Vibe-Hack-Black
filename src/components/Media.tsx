import { useState } from 'react'
import { commonsPage, commonsUrl, photoFile } from '../config/photos'
import { Thumb } from './Thumb'

/**
 * Foto real do evento/post (Wikimedia Commons). Se a foto não carregar,
 * mostra a ilustração da categoria no mesmo espaço.
 */
export function Media({
  category,
  seed,
  label,
  className = '',
  width = 900,
  credit = false,
}: {
  category: string
  seed: string
  label?: string
  className?: string
  width?: number
  credit?: boolean
}) {
  const file = photoFile(category, seed)
  const [failed, setFailed] = useState(false)
  if (!file || failed) return <Thumb category={category} seed={seed} className={className} label={label} />
  return (
    <figure className={`media ${className}`}>
      <img src={commonsUrl(file, width)} alt={label ?? ''} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      {credit && (
        <figcaption>
          Foto:{' '}
          <a href={commonsPage(file)} target="_blank" rel="noreferrer">
            Wikimedia Commons
          </a>
        </figcaption>
      )}
    </figure>
  )
}
