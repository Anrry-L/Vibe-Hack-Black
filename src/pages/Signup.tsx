import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup, AuthError } from '../services/auth'
import type { Role } from '../types'
import { CITIES, LOCATIONS } from '../config/locations'
import { CATEGORIES } from '../config/categories'
import { DEFAULT_CULTURE } from '../config/cultures'
import { Media } from '../components/Media'
import { Icon } from '../components/Icon'

export default function Signup() {
  const navigate = useNavigate()
  const [role, setRole] = useState<Role | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', city: 'Recife', neighborhood: LOCATIONS.Recife[0], category: 'trancas' })
  const [error, setError] = useState('')
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v, ...(k === 'city' ? { neighborhood: LOCATIONS[v][0] } : {}) }))

  if (!role) {
    return (
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <h1 className="center">Como você quer participar?</h1>
        <p className="center muted">Você pode mudar de ideia depois criando outra conta.</p>
        <div className="grid grid-2 mt">
          <button className="card card-link role-card" onClick={() => setRole('user')}>
            <Media category="danca" seed="ev_aulao_danca" label="Público" width={600} />
            <h2 style={{ marginTop: 6 }}>Sou público</h2>
            <p className="muted">Quero descobrir eventos, seguir produtores, comentar e contratar serviços.</p>
            <strong style={{ color: 'var(--c-secondary)' }}>Grátis para sempre</strong>
          </button>
          <button className="card card-link role-card" onClick={() => setRole('producer')}>
            <Media category="trancas" seed="ev_oficina_trancas" label="Produtor Cultural" width={600} />
            <h2 style={{ marginTop: 6 }}>Sou Produtor Cultural</h2>
            <p className="muted">Trancista, ateliê, grupo, mestre, coletivo ou negócio. Quero publicar eventos e receber pedidos.</p>
            <strong style={{ color: 'var(--c-primary)' }}>Plano Raiz grátis · Semente e Comunidade</strong>
          </button>
        </div>
        <p className="center small mt">
          Já tem conta? <Link to="/entrar">Entrar</Link>
        </p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <div className="card">
        <button className="btn btn-ghost btn-sm" onClick={() => setRole(null)}>
          <Icon name="arrowLeft" size={16} /> Voltar
        </button>
        <h1 style={{ fontSize: '1.5rem', marginTop: 10 }}>{role === 'user' ? 'Criar conta de público' : 'Criar perfil de Produtor Cultural'}</h1>
        {error && <div className="error">{error}</div>}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            try {
              signup({ ...form, role })
              navigate(role === 'producer' ? '/planos' : '/eventos')
            } catch (err) {
              setError(err instanceof AuthError ? err.message : 'Não foi possível criar a conta.')
            }
          }}
        >
          <div className="field">
            <label htmlFor="name">{role === 'producer' ? 'Nome do negócio, grupo ou artístico' : 'Seu nome'}</label>
            <input id="name" required value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="pw">Senha</label>
            <input id="pw" type="password" required minLength={4} value={form.password} onChange={(e) => set('password', e.target.value)} />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="city">Cidade</label>
              <select id="city" value={form.city} onChange={(e) => set('city', e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="nb">Bairro</label>
              <select id="nb" value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)}>
                {LOCATIONS[form.city].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
          {role === 'producer' && (
            <div className="field">
              <label htmlFor="cat">Categoria principal</label>
              <select id="cat" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.filter((c) => c.cultures.includes(DEFAULT_CULTURE)).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button className="btn btn-block">{role === 'producer' ? 'Continuar para os planos' : 'Criar conta'}</button>
        </form>
      </div>
    </div>
  )
}
