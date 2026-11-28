import { useDB } from '../store/db'

export function useCurrentUser() {
  return useDB((db) => db.users.find((u) => u.id === db.sessionUserId))
}
