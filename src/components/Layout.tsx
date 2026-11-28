import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { logout } from '../services/auth'
import { resetDB } from '../store/db'
import { BRAND } from '../config/brand'
import { Logo } from './Logo'
import { Avatar } from './ui'

export function Layout() {
  const me = useCurrentUser()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const pendingPlan = me?.role === 'producer' && !me.producer?.plan

  return (
    <>
      <div className="demo-bar">
        <div className="container row between">
          <span>Versão de demonstração · dados salvos apenas neste navegador · pagamentos simulados</span>
          <button
            onClick={() => {
              resetDB()
              navigate('/')
            }}
          >
            Restaurar dados de exemplo
          </button>
        </div>
      </div>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" onClick={close} aria-label="TECE, página inicial">
            <Logo size={34} />
          </Link>
          <nav className={`nav ${open ? 'open' : ''}`} onClick={close}>
            <NavLink to="/eventos">Eventos</NavLink>
            <NavLink to="/produtores">Produtores</NavLink>
            <NavLink to="/feed">Feed</NavLink>
            <NavLink to="/planos">Planos</NavLink>
            {me?.role === 'producer' && <NavLink to="/painel">Painel</NavLink>}
          </nav>
          <div className="row" style={{ marginLeft: 'auto', flexWrap: 'nowrap' }}>
            {me ? (
              <>
                <Link to={me.role === 'producer' ? `/produtor/${me.id}` : '/minha-conta'} className="row" style={{ color: 'var(--c-ink)', gap: 8 }} onClick={close}>
                  <Avatar user={me} size={34} />
                </Link>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link to="/entrar" className="btn btn-ghost btn-sm">
                  Entrar
                </Link>
                <Link to="/cadastro" className="btn btn-sm">
                  Criar conta
                </Link>
              </>
            )}
            <button className="btn btn-ghost btn-sm menu-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu">
              ☰
            </button>
          </div>
        </div>
      </header>
      {pendingPlan && (
        <div className="container" style={{ marginTop: 16 }}>
          <div className="notice row between">
            <span>
              <strong>Seu perfil de Produtor ainda não está ativo.</strong> Escolha um plano (o Raiz é gratuito) para publicar eventos.
            </span>
            <Link to="/planos" className="btn btn-sm">
              Ver planos
            </Link>
          </div>
        </div>
      )}
      <main className="page">
        <div className="container">
          <Outlet />
        </div>
      </main>
      <footer className="footer">
        <div className="container row between">
          <div>
            <Logo size={28} light />
            <div style={{ marginTop: 8 }}>
              {BRAND.meaning} · {BRAND.slogan}
            </div>
          </div>
          <div className="small" style={{ maxWidth: 420 }}>
            {BRAND.manifesto}
          </div>
        </div>
      </footer>
    </>
  )
}
