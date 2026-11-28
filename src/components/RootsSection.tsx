import type { RootsSection as Roots } from '../types'

export function RootsSection({ roots }: { roots: Roots }) {
  if (!roots.origin && !roots.present) return null
  return (
    <section>
      <h2>Raiz → Presente{roots.title ? `: ${roots.title}` : ''}</h2>
      <div className="roots">
        <div className="panel raiz">
          <div className="panel-label">Raiz</div>
          <p style={{ margin: '6px 0 0' }}>{roots.origin}</p>
        </div>
        <div className="arrow">→</div>
        <div className="panel presente">
          <div className="panel-label" style={{ color: 'var(--c-primary)' }}>
            Presente
          </div>
          <p style={{ margin: '6px 0 0' }}>{roots.present}</p>
        </div>
      </div>
    </section>
  )
}
