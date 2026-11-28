import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { CommentTarget } from '../types'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { addComment, canDeleteComment, deleteComment } from '../services/social'
import { timeAgo } from '../utils/format'
import { Avatar, UserLink } from './ui'
import { Icon } from './Icon'

export function Comments({ targetType, targetId, ownerId, compact = false }: { targetType: CommentTarget; targetId: string; ownerId?: string; compact?: boolean }) {
  const me = useCurrentUser()
  const users = useDB((db) => db.users)
  const comments = useDB((db) => db.comments).filter((c) => c.targetType === targetType && c.targetId === targetId)
  const [text, setText] = useState('')
  const [confirming, setConfirming] = useState<string | null>(null)

  return (
    <div>
      {!compact && <h2>Comentários ({comments.length})</h2>}
      <div>
        {comments.map((c) => {
          const author = users.find((u) => u.id === c.authorId)
          if (!author) return null
          return (
            <div key={c.id} className="comment">
              <Avatar user={author} size={34} />
              <div className="comment-body">
                <div className="row small" style={{ gap: 6 }}>
                  <UserLink user={author} />
                  {author.role === 'producer' && <span className="badge-plan">Produtor</span>}
                  <span className="muted">· {timeAgo(c.createdAt)}</span>
                </div>
                <p>{c.text}</p>
                {me && canDeleteComment(me, c, ownerId) && (
                  <div className="comment-actions">
                    {confirming === c.id ? (
                      <>
                        <span className="small muted">Apagar este comentário?</span>
                        <button
                          className="link-btn danger"
                          onClick={() => {
                            deleteComment(me, c.id)
                            setConfirming(null)
                          }}
                        >
                          Apagar
                        </button>
                        <button className="link-btn" onClick={() => setConfirming(null)}>
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button className="link-btn" onClick={() => setConfirming(c.id)} aria-label="Apagar comentário">
                        <Icon name="trash" size={14} /> {c.authorId === me.id ? 'Apagar' : 'Remover'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {me ? (
        <form
          className="inline-form"
          style={{ marginTop: 12 }}
          onSubmit={(e) => {
            e.preventDefault()
            addComment(me, targetType, targetId, text)
            setText('')
          }}
        >
          <span className="hide-mobile">
            <Avatar user={me} size={34} />
          </span>
          <input className="input" placeholder="Escreva um comentário..." aria-label="Comentário" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-sm" disabled={!text.trim()}>
            Enviar
          </button>
        </form>
      ) : (
        <p className="small muted" style={{ marginTop: 12 }}>
          <Link to="/entrar">Entre</Link> para comentar.
        </p>
      )}
    </div>
  )
}
