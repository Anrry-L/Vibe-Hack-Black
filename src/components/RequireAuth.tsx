import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useCurrentUser } from '../hooks/useCurrentUser'
import type { Role } from '../types'

export function RequireAuth({ children, role }: { children: ReactNode; role?: Role }) {
  const me = useCurrentUser()
  const location = useLocation()
  if (!me) return <Navigate to="/entrar" state={{ from: location.pathname }} replace />
  if (role && me.role !== role) return <Navigate to="/" replace />
  return <>{children}</>
}
