import type { RootsSection as Roots } from '../types'
import { Icon } from './Icon'

export function RootsSection({ roots }: { roots: Roots }) {
  if (!roots.origin && !roots.present) return null
  return (
    <section>
      <span className="eyebrow">Raiz → Presente</span>
      <h2 style={{ marginTop: 4 }}>{roots.title || 'A história por trás do trabalho'}</h2>
      <div className="roots">
        <div className="panel raiz">
          <div className="panel-label">Raiz</div>
          <p>{roots.origin}</p>
        </div>
        <div className="arrow">
          <Icon name="arrowRight" size={26} />
        </div>
        <div className="panel presente">
          <div className="panel-label">Presente</div>
          <p>{roots.present}</p>
        </div>
      </div>
    </section>
  )
}
