import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Post } from '../types'
import { useDB } from '../store/db'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { toggleLike } from '../services/social'
import { timeAgo } from '../utils/format'
import { Avatar, CategoryChip, VerifiedBadge } from './ui'
import { Comments } from './Comments'

export function PostCard({ post }: { post: Post }) {
  const me = useCurrentUser()
  const author = useDB((db) => db.users.find((u) => u.id === post.producerId))
  const commentCount = useDB((db) => db.comments.filter((c) => c.targetType === 'post' && c.targetId === post.id).length)
  const [open, setOpen] = useState(commentCount > 0 && commentCount < 3)
  if (!author) return null
  const liked = me ? post.likes.includes(me.id) : false

  return (
    <article className="card">
      <div className="row">
        <Avatar user={author} size={44} />
        <div style={{ flex: 1 }}>
          <div className="row" style={{ gap: 6 }}>
            <Link to={`/produtor/${author.id}`} style={{ fontWeight: 600, color: 'var(--c-ink)' }}>
              {author.name}
            </Link>
            <VerifiedBadge status={author.producer?.verification} />
          </div>
          <div className="small muted">
            {author.neighborhood}, {author.city} · {timeAgo(post.createdAt)}
          </div>
        </div>
        <CategoryChip id={post.category} />
      </div>
      <p style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{post.text}</p>
      {post.emoji && <div className="post-media">{post.emoji}</div>}
      <div className="row" style={{ borderTop: '1px solid var(--c-border)', paddingTop: 10 }}>
        <button
          className="btn btn-ghost btn-sm"
          disabled={!me}
          onClick={() => me && toggleLike(me.id, post.id)}
          style={{ color: liked ? 'var(--c-primary)' : undefined }}
        >
          {liked ? '🤎' : '🤍'} {post.likes.length}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setOpen((o) => !o)}>
          💬 {commentCount} {commentCount === 1 ? 'comentário' : 'comentários'}
        </button>
      </div>
      {open && (
        <div style={{ marginTop: 8 }}>
          <Comments targetType="post" targetId={post.id} compact />
        </div>
      )}
    </article>
  )
}
