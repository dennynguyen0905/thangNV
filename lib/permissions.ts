import { Role } from '@prisma/client'
import { SessionPayload } from './auth'

export type Permission =
  | 'lesson:read'
  | 'lesson:create'
  | 'lesson:edit'
  | 'lesson:delete'
  | 'lesson:publish'
  | 'lesson:attempt'
  | 'progress:read'
  | 'admin:access'
  | 'admin:users'
  | 'admin:jobs'
  | 'media:upload'

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  LEARNER: ['lesson:read', 'lesson:attempt', 'progress:read'],
  EDITOR: [
    'lesson:read',
    'lesson:create',
    'lesson:edit',
    'lesson:attempt',
    'progress:read',
    'admin:access',
    'media:upload',
  ],
  ADMIN: [
    'lesson:read',
    'lesson:create',
    'lesson:edit',
    'lesson:delete',
    'lesson:publish',
    'lesson:attempt',
    'progress:read',
    'admin:access',
    'admin:users',
    'admin:jobs',
    'media:upload',
  ],
}

export function hasPermission(
  session: SessionPayload | null,
  permission: Permission
): boolean {
  if (!session) return false
  const role = session.role as Role
  const perms = ROLE_PERMISSIONS[role] || []
  return perms.includes(permission)
}

export function requireRole(session: SessionPayload | null, ...roles: Role[]): boolean {
  if (!session) return false
  return roles.includes(session.role as Role)
}

export function isAdmin(session: SessionPayload | null): boolean {
  return requireRole(session, 'ADMIN')
}

export function isEditorOrAdmin(session: SessionPayload | null): boolean {
  return requireRole(session, 'EDITOR', 'ADMIN')
}

export function canAccessPremium(session: SessionPayload | null): boolean {
  if (!session) return false
  if (session.role === 'ADMIN' || session.role === 'EDITOR') return true
  return session.isPremium
}
