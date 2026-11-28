import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { subscribePlan } from '../services/users'
import { PLANS, type Plan } from '../config/plans'
import { formatPrice } from '../utils/format'
import { Icon } from '../components/Icon'

export default function Plans() {
  const me = useCurrentUser()
  const navigate = useNavigate()
  const [yearly, setYearly] = useState(true)
  const [checkout, setCheckout] = useState<Plan | null>(null)
  const current = me?.producer?.plan

  const choose = (plan: Plan) => {
    if (!me) return navigate('/cadastro')
    if (plan.priceMonthly === 0) {
      subscribePlan(me.id, plan.id)
      navigate('/painel')
    } else setCheckout(plan)
  }

  return (
    <>
      <div className="center">
        <h1>Planos para Produtores Culturais</h1>
        <p className="muted" style={{ maxWidth: 620, margin: '0 auto' }}>
          Para o público a TECE é sempre gratuita. Produtores começam grátis no Raiz e crescem com a plataforma. Pensado para caber no bolso de quem
          empreende sozinho.
        </p>
        <div className="toggle-group" style={{ margin: '20px 0 36px' }}>
          <button className={`chip ${!yearly ? 'active' : ''}`} onClick={() => setYearly(false)}>
            Mensal
          </button>
          <button className={`chip ${yearly ? 'active' : ''}`} onClick={() => setYearly(true)}>
            Anual (2 meses grátis)
          </button>
        </div>
      </div>

      {me?.role === 'user' && (
        <div className="notice" style={{ marginBottom: 24 }}>
          Você está com uma conta de público, que é gratuita. Para publicar eventos, crie uma conta de Produtor Cultural.
        </div>
      )}

      <div className="grid grid-3">
        {PLANS.map((plan) => {
          const price = yearly ? plan.priceYearly : plan.priceMonthly
          const isCurrent = current === plan.id
          return (
            <div key={plan.id} className={`card plan-card ${plan.highlight ? 'highlight' : ''}`}>
              {plan.highlight && <span className="plan-ribbon">Mais escolhido</span>}
              <div>
                <h2 style={{ margin: 0 }}>{plan.name}</h2>
                <div className="muted small">{plan.tagline}</div>
              </div>
              <div>
                <span className="price">{price === 0 ? 'Grátis' : formatPrice(price)}</span>
                {price > 0 && <span className="muted"> /{yearly ? 'ano' : 'mês'}</span>}
              </div>
              <div className="small muted">{plan.audience}</div>
              <ul>
                {plan.features.map((f) => (
                  <li key={f}>
                    <Icon name="check" size={15} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <button className="btn btn-green" disabled>
                  <Icon name="check" size={16} /> Seu plano atual
                </button>
              ) : (
                <button className={`btn ${plan.highlight ? '' : 'btn-outline'}`} disabled={me?.role === 'user'} onClick={() => choose(plan)}>
                  {plan.priceMonthly === 0 ? 'Começar grátis' : `Assinar ${plan.name}`}
                </button>
              )}
            </div>
          )
        })}
      </div>

      <p className="center small muted mt">
        Primeiro mês grátis nos planos pagos. Produtores com selo de verificação passam por curadoria da comunidade.{' '}
        {!me && <Link to="/cadastro">Criar conta</Link>}
      </p>

      {checkout && me && (
        <div
          className="modal-backdrop"
          onClick={() => setCheckout(null)}
        >
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <h2>Assinar plano {checkout.name}</h2>
            <p className="muted">
              {formatPrice(yearly ? checkout.priceYearly : checkout.priceMonthly)} /{yearly ? 'ano' : 'mês'} · primeiro mês grátis
            </p>
            <div className="notice small" style={{ marginBottom: 14 }}>
              Pagamento simulado para a demonstração. Nenhum valor será cobrado.
            </div>
            <div className="field">
              <label>Forma de pagamento</label>
              <select defaultValue="pix">
                <option value="pix">Pix</option>
                <option value="cartao">Cartão de crédito</option>
                <option value="boleto">Boleto</option>
              </select>
            </div>
            <div className="row">
              <button className="btn btn-ghost" onClick={() => setCheckout(null)}>
                Cancelar
              </button>
              <button
                className="btn"
                style={{ flex: 1 }}
                onClick={() => {
                  subscribePlan(me.id, checkout.id)
                  setCheckout(null)
                  navigate('/painel')
                }}
              >
                Confirmar assinatura
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
