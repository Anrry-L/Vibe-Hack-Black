import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login, loginAs, AuthError } from '../services/auth'
import { DEMO_PASSWORD } from '../data/seed'
import { Logo } from '../components/Logo'

const DEMO = [
  { id: 'u_ana', label: 'Ana Clara', desc: 'Usuária (público)', email: 'usuario@tece.app' },
  { id: 'p_dandara', label: 'Dandara Tranças', desc: 'Produtora · plano Semente', email: 'produtora@tece.app' },
  { id: 'p_ewa', label: 'Ateliê Ewà', desc: 'Produtor · plano Comunidade', email: 'atelie@tece.app' },
]

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  return (
    <div style={{ maxWidth: 440, margin: '0 auto' }}>
      <div className="card">
        <div className="center" style={{ marginBottom: 16 }}>
          <Logo height={64} />
          <h1 style={{ marginTop: 12, fontSize: '1.5rem' }}>Entrar na TECE</h1>
        </div>
        {error && <div className="error">{error}</div>}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            try {
              const u = login(email, password)
              navigate(u.role === 'producer' && from === '/' ? '/painel' : from)
            } catch (err) {
              setError(err instanceof AuthError ? err.message : 'Não foi possível entrar.')
            }
          }}
        >
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="pw">Senha</label>
            <input id="pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn btn-block">Entrar</button>
        </form>
        <p className="center small">
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </div>

      <div className="card mt">
        <h3>Acesso rápido para a demo</h3>
        <p className="small muted">Senha de todas as contas de exemplo: {DEMO_PASSWORD}</p>
        <div className="stack" style={{ gap: 8 }}>
          {DEMO.map((d) => (
            <button
              key={d.id}
              className="btn btn-outline btn-block"
              style={{ justifyContent: 'space-between' }}
              onClick={() => {
                loginAs(d.id)
                navigate(d.id.startsWith('p_') ? '/painel' : '/')
              }}
            >
              <span>{d.label}</span>
              <span className="small" style={{ fontWeight: 400 }}>
                {d.desc}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
