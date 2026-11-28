import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { useTheme } from '../hooks/useTheme'
import { logout } from '../services/auth'
import { resetDB } from '../store/db'
import { BRAND } from '../config/brand'
import { Logo } from './Logo'
import { Icon } from './Icon'
import { Avatar } from './ui'

export function Layout() {
  const me = useCurrentUser()
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const pendingPlan = me?.role === 'producer' && !me.producer?.plan

  return (
    <>
      <div className="demo-bar">
        <div className="container">
          <span>
            Versão de demonstração<span className="long"> · dados salvos neste navegador · pagamentos simulados</span>
          </span>
          <button
            onClick={() => {
              resetDB()
              navigate('/')
            }}
          >
            Restaurar dados
          </button>
        </div>
      </div>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" onClick={close} className="header-brand" aria-label="TECE, página inicial">
            <Logo height={42} />
          </Link>
          <nav className={`nav ${open ? 'open' : ''}`} onClick={close}>
            <NavLink to="/eventos">Eventos</NavLink>
            <NavLink to="/produtores">Produtores</NavLink>
            <NavLink to="/feed">Feed</NavLink>
            <NavLink to="/planos">Planos</NavLink>
            {me?.role === 'producer' && <NavLink to="/painel">Painel</NavLink>}
            {me?.role === 'user' && <NavLink to="/minha-conta">Minha conta</NavLink>}
            <NavLink to="/sobre">Sobre nós</NavLink>
            {me ? (
              <a
                href="#/"
                className="show-mobile"
                onClick={(e) => {
                  e.preventDefault()
                  logout()
                  navigate('/')
                }}
              >
                Sair
              </a>
            ) : (
              <NavLink to="/entrar" className="show-mobile">
                Entrar
              </NavLink>
            )}
          </nav>
          <div className="header-actions">
            <button className="btn btn-ghost btn-icon" onClick={toggle} aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'} title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
            </button>
            {me ? (
              <>
                <Link to={me.role === 'producer' ? `/produtor/${me.id}` : '/minha-conta'} onClick={close} aria-label="Meu perfil">
                  <Avatar user={me} size={36} />
                </Link>
                <button
                  className="btn btn-ghost btn-sm hide-mobile"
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
                <Link to="/entrar" className="btn btn-ghost btn-sm hide-mobile">
                  Entrar
                </Link>
                <Link to="/cadastro" className="btn btn-sm">
                  Criar conta
                </Link>
              </>
            )}
            <button className="btn btn-ghost btn-icon menu-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
              <Icon name={open ? 'close' : 'menu'} size={20} />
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
        <div className="container footer-inner">
          <Logo height={56} variant="dark" />
          <nav>
            <Link to="/eventos">Eventos</Link>
            <Link to="/produtores">Produtores</Link>
            <Link to="/feed">Feed</Link>
            <Link to="/planos">Planos</Link>
            <Link to="/mapa">Mapa</Link>
            <Link to="/sobre">Sobre nós</Link>
          </nav>
          <p className="quote">{BRAND.manifesto}</p>
        </div>
      </footer>
    </>
  )
}
