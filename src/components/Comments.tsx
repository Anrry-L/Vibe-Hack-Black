import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { CommentTarget } from '../types'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { addComment } from '../services/social'
import { timeAgo } from '../utils/format'
import { Avatar, UserLink } from './ui'

export function Comments({ targetType, targetId, compact = false }: { targetType: CommentTarget; targetId: string; compact?: boolean }) {
  const me = useCurrentUser()
  const users = useDB((db) => db.users)
  const comments = useDB((db) => db.comments).filter((c) => c.targetType === targetType && c.targetId === targetId)
  const [text, setText] = useState('')

  return (
    <div>
      {!compact && <h3>Comentários ({comments.length})</h3>}
      <div>
        {comments.map((c) => {
          const author = users.find((u) => u.id === c.authorId)
          if (!author) return null
          return (
            <div key={c.id} className="comment">
              <Avatar user={author} size={32} />
              <div className="comment-body">
                <div className="row small" style={{ gap: 6 }}>
                  <UserLink user={author} />
                  {author.role === 'producer' && <span className="chip small">Produtor</span>}
                  <span className="muted">· {timeAgo(c.createdAt)}</span>
                </div>
                <div>{c.text}</div>
              </div>
            </div>
          )
        })}
      </div>
      {me ? (
        <form
          className="row"
          style={{ marginTop: 10, flexWrap: 'nowrap' }}
          onSubmit={(e) => {
            e.preventDefault()
            addComment(me, targetType, targetId, text)
            setText('')
          }}
        >
          <Avatar user={me} size={32} />
          <input className="input" placeholder="Escreva um comentário..." value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-sm" disabled={!text.trim()}>
            Enviar
          </button>
        </form>
      ) : (
        <p className="small muted">
          <Link to="/entrar">Entre</Link> para comentar.
        </p>
      )}
    </div>
  )
}
