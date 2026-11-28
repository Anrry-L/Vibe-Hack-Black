import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { canPost, createPost } from '../services/social'
import { CATEGORIES } from '../config/categories'
import { PostCard } from '../components/PostCard'
import { Avatar, EmptyState } from '../components/ui'

export default function Feed() {
  const me = useCurrentUser()
  const posts = useDB((db) => db.posts)
  const [onlyFollowing, setOnlyFollowing] = useState(false)
  const visible = onlyFollowing && me ? posts.filter((p) => me.following.includes(p.producerId) || p.producerId === me.id) : posts

  return (
    <div className="two-col">
      <div className="stack">
        <div className="row between">
          <h1 style={{ margin: 0 }}>Feed</h1>
          {me && (
            <div className="row">
              <button className={`chip ${!onlyFollowing ? 'active' : ''}`} onClick={() => setOnlyFollowing(false)}>
                Todos
              </button>
              <button className={`chip ${onlyFollowing ? 'active' : ''}`} onClick={() => setOnlyFollowing(true)}>
                Quem eu sigo
              </button>
            </div>
          )}
        </div>
        <Composer />
        {visible.length ? visible.map((p) => <PostCard key={p.id} post={p} />) : <EmptyState emoji="🌱" title="Nada por aqui ainda" />}
      </div>
      <aside className="card">
        <h3>Como funciona o feed</h3>
        <p className="small muted">
          Só <strong>Produtores Culturais</strong> publicam. Assim o feed é sempre de quem faz a cultura acontecer. O público comenta, curte e segue.
        </p>
        {!me && (
          <Link to="/cadastro" className="btn btn-sm btn-block">
            Criar conta grátis
          </Link>
        )}
      </aside>
    </div>
  )
}

function Composer() {
  const me = useCurrentUser()
  const [text, setText] = useState('')
  const [category, setCategory] = useState(me?.producer?.category ?? CATEGORIES[0].id)
  if (!me) return null
  const check = canPost(me)
  if (!check.ok) {
    if (me.role === 'user') return null
    return (
      <div className="notice row between">
        <span>{check.reason}</span>
        <Link to="/planos" className="btn btn-sm">
          Ver planos
        </Link>
      </div>
    )
  }
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault()
        createPost(me, { text: text.trim(), category, emoji: CATEGORIES.find((c) => c.id === category)?.emoji ?? '' })
        setText('')
      }}
    >
      <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <Avatar user={me} size={40} />
        <textarea
          className="input"
          style={{ minHeight: 80 }}
          placeholder="Compartilhe uma novidade, um bastidor ou abra sua agenda..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <div className="row between" style={{ marginTop: 10 }}>
        <select className="input" style={{ maxWidth: 240 }} value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.name}
            </option>
          ))}
        </select>
        <button className="btn btn-sm" disabled={!text.trim()}>
          Publicar
        </button>
      </div>
    </form>
  )
}
