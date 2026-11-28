import { useEffect, useState } from 'react'
import type { User } from '../types'
import { changePassword, updateEmail, updateProfile, AccountError } from '../services/users'
import { CITIES, LOCATIONS } from '../config/locations'
import { CATEGORIES } from '../config/categories'
import { AVATAR_COLORS } from '../config/avatarColors'
import { Avatar, Meta } from './ui'
import { Icon } from './Icon'

const BIO_MAX = 280

type Form = {
  name: string
  bio: string
  city: string
  neighborhood: string
  avatarColor: string
  interests: string[]
}

const fromUser = (u: User): Form => ({
  name: u.name,
  bio: u.bio,
  city: u.city,
  neighborhood: u.neighborhood,
  avatarColor: u.avatarColor,
  interests: u.interests ?? [],
})

/**
 * Edição de perfil em seções: dados públicos (com prévia ao vivo),
 * interesses, e-mail e senha. Salva só o que mudou e avisa se há
 * alterações pendentes.
 */
export function ProfileEditor({ user, showInterests = true }: { user: User; showInterests?: boolean }) {
  const [form, setForm] = useState<Form>(() => fromUser(user))
  const [saved, setSaved] = useState(false)
  const initial = fromUser(user)
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)

  useEffect(() => {
    if (!saved) return
    const t = setTimeout(() => setSaved(false), 2500)
    return () => clearTimeout(t)
  }, [saved])

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setSaved(false)
    setForm((f) => ({ ...f, [k]: v, ...(k === 'city' ? { neighborhood: LOCATIONS[v as string]?.[0] ?? '' } : {}) }))
  }
  const toggleInterest = (id: string) =>
    set('interests', form.interests.includes(id) ? form.interests.filter((x) => x !== id) : [...form.interests, id])

  return (
    <div className="editor">
      <form
        className="stack"
        style={{ gap: 20 }}
        onSubmit={(e) => {
          e.preventDefault()
          if (!form.name.trim()) return
          updateProfile(user.id, { ...form, name: form.name.trim(), bio: form.bio.trim() })
          setSaved(true)
        }}
      >
        <section className="card">
          <h2>Perfil público</h2>
          <p className="muted small">Isso aparece nos seus comentários, avaliações e pedidos.</p>
          <div className="field">
            <label>Cor do avatar</label>
            <div className="swatches" role="radiogroup" aria-label="Cor do avatar">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={form.avatarColor === c}
                  aria-label={`Cor ${c}`}
                  className={`swatch ${form.avatarColor === c ? 'on' : ''}`}
                  style={{ background: c }}
                  onClick={() => set('avatarColor', c)}
                />
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="pe-name">{user.role === 'producer' ? 'Nome do negócio ou grupo' : 'Nome'}</label>
            <input id="pe-name" required maxLength={60} value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="field">
            <div className="row between">
              <label htmlFor="pe-bio">Sobre {user.role === 'producer' ? 'o seu trabalho' : 'você'}</label>
              <span className={`small ${form.bio.length > BIO_MAX - 20 ? '' : 'muted'}`}>
                {form.bio.length}/{BIO_MAX}
              </span>
            </div>
            <textarea
              id="pe-bio"
              maxLength={BIO_MAX}
              placeholder={user.role === 'producer' ? 'Conte há quanto tempo atua e o que oferece.' : 'Ex.: Apaixonada por maracatu e dança afro.'}
              value={form.bio}
              onChange={(e) => set('bio', e.target.value)}
            />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="pe-city">Cidade</label>
              <select id="pe-city" value={form.city} onChange={(e) => set('city', e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pe-nb">Bairro</label>
              <select id="pe-nb" value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)}>
                {(LOCATIONS[form.city] ?? []).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {showInterests && (
          <section className="card">
            <h2>Interesses</h2>
            <p className="muted small">Usamos para recomendar eventos e produtores na página inicial.</p>
            <div className="chip-row">
              {CATEGORIES.map((c) => {
                const on = form.interests.includes(c.id)
                return (
                  <button key={c.id} type="button" className={`chip ${on ? 'active' : ''}`} aria-pressed={on} onClick={() => toggleInterest(c.id)}>
                    {on && <Icon name="check" size={14} />} {c.name}
                  </button>
                )
              })}
            </div>
          </section>
        )}

        <div className={`save-bar ${dirty || saved ? 'show' : ''}`}>
          <span className="small">{saved ? 'Alterações salvas.' : dirty ? 'Você tem alterações não salvas.' : ''}</span>
          <div className="row">
            {dirty && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(initial)}>
                Descartar
              </button>
            )}
            <button className="btn btn-sm" disabled={!dirty}>
              {saved && !dirty ? (
                <>
                  <Icon name="check" size={15} /> Salvo
                </>
              ) : (
                'Salvar alterações'
              )}
            </button>
          </div>
        </div>
      </form>

      <aside className="stack editor-side">
        <div className="card center">
          <span className="small muted">Prévia</span>
          <div style={{ margin: '12px 0 8px' }}>
            <Avatar user={{ name: form.name || '?', avatarColor: form.avatarColor }} size={84} />
          </div>
          <h3 style={{ margin: 0 }}>{form.name || 'Seu nome'}</h3>
          <div className="row" style={{ justifyContent: 'center', marginTop: 4 }}>
            <Meta icon="pin">
              {form.neighborhood}, {form.city}
            </Meta>
          </div>
          {form.bio && (
            <p className="small" style={{ margin: '10px 0 0' }}>
              {form.bio}
            </p>
          )}
          {showInterests && form.interests.length > 0 && (
            <div className="chip-row" style={{ justifyContent: 'center', marginTop: 12 }}>
              {form.interests.map((id) => (
                <span key={id} className="chip small">
                  {CATEGORIES.find((c) => c.id === id)?.name}
                </span>
              ))}
            </div>
          )}
        </div>
        <EmailForm user={user} />
        <PasswordForm user={user} />
      </aside>
    </div>
  )
}

function EmailForm({ user }: { user: User }) {
  const [email, setEmail] = useState(user.email)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          updateEmail(user.id, email)
          setMsg({ ok: true, text: 'E-mail atualizado.' })
        } catch (err) {
          setMsg({ ok: false, text: err instanceof AccountError ? err.message : 'Não foi possível salvar.' })
        }
      }}
    >
      <h3>
        <Icon name="mail" size={17} /> E-mail de acesso
      </h3>
      <div className="field">
        <input type="email" aria-label="E-mail" value={email} onChange={(e) => (setEmail(e.target.value), setMsg(null))} />
      </div>
      {msg && <p className={msg.ok ? 'success small' : 'error small'}>{msg.text}</p>}
      <button className="btn btn-outline btn-sm btn-block" disabled={email.trim().toLowerCase() === user.email} style={{ marginTop: msg ? 10 : 0 }}>
        Atualizar e-mail
      </button>
    </form>
  )
}

function PasswordForm({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [conf, setConf] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  if (!open) {
    return (
      <div className="card row between">
        <span>
          <Icon name="lock" size={16} /> Senha
        </span>
        <button className="btn btn-ghost btn-sm" onClick={() => (setOpen(true), setMsg(null))}>
          Trocar senha
        </button>
        {msg?.ok && <p className="success small" style={{ width: '100%' }}>{msg.text}</p>}
      </div>
    )
  }
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault()
        if (next !== conf) return setMsg({ ok: false, text: 'A confirmação não confere com a nova senha.' })
        try {
          changePassword(user.id, cur, next)
          setCur('')
          setNext('')
          setConf('')
          setOpen(false)
          setMsg({ ok: true, text: 'Senha alterada.' })
        } catch (err) {
          setMsg({ ok: false, text: err instanceof AccountError ? err.message : 'Não foi possível trocar a senha.' })
        }
      }}
    >
      <h3>
        <Icon name="lock" size={17} /> Trocar senha
      </h3>
      <div className="field">
        <label htmlFor="pw-cur">Senha atual</label>
        <input id="pw-cur" type="password" required value={cur} onChange={(e) => setCur(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="pw-new">Nova senha</label>
        <input id="pw-new" type="password" required minLength={4} value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="pw-conf">Confirmar nova senha</label>
        <input id="pw-conf" type="password" required value={conf} onChange={(e) => setConf(e.target.value)} />
      </div>
      {msg && !msg.ok && <p className="error small">{msg.text}</p>}
      <div className="row">
        <button className="btn btn-sm">Salvar senha</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
