/**
 * Role and Permission Management Utilities
 * 
 * This module provides utilities for checking user roles and permissions
 * in the Cast Party application.
 */

import { createClient } from '@/lib/supabase/client'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export interface UserRole {
  role_id: number
  role_name: string
  role_display_name: string
  assigned_at: string
  expires_at?: string
}

export interface UserPermission {
  permission_name: string
  permission_display_name: string
  resource: string
  action: string
}

export interface RoleInfo {
  isAdmin: boolean
  primaryRole: string
  roles: UserRole[]
  permissions: UserPermission[]
}

/**
 * Check if a user has a specific permission (client-side)
 */
export async function hasPermission(permissionName: string): Promise<boolean> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return false
  
  const { data, error } = await (supabase as any).rpc('user_has_permission', {
    p_user_id: user.id,
    p_permission_name: permissionName
  })
  
  if (error) {
    console.error('Error checking permission:', error)
    return false
  }
  
  return data || false
}

/**
 * Check if a user has a specific permission (server-side)
 */
export async function hasPermissionServer(permissionName: string, userId?: string): Promise<boolean> {
  const supabase = await createServerSupabaseClient()
  
  let userIdToCheck = userId
  if (!userIdToCheck) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false
    userIdToCheck = user.id
  }
  
  const { data, error } = await (supabase as any).rpc('user_has_permission', {
    p_user_id: userIdToCheck,
    p_permission_name: permissionName
  })
  
  if (error) {
    console.error('Error checking permission:', error)
    return false
  }
  
  return data || false
}

/**
 * Check if a user is an admin (client-side)
 */
export async function isAdmin(): Promise<boolean> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return false
  
  const { data: profile } = await supabase
    .from('player_profiles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()
  
  return (profile as any)?.is_admin || false
}

/**
 * Check if a user is an admin (server-side)
 */
export async function isAdminServer(userId?: string): Promise<boolean> {
  const supabase = await createServerSupabaseClient()
  
  let userIdToCheck = userId
  if (!userIdToCheck) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false
    userIdToCheck = user.id
  }
  
  const { data: profile } = await supabase
    .from('player_profiles')
    .select('is_admin')
    .eq('user_id', userIdToCheck)
    .single()
  
  return (profile as any)?.is_admin || false
}

/**
 * Get user's role information (client-side)
 */
export async function getUserRoleInfo(): Promise<RoleInfo | null> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null
  
  // Get user profile
  const { data: profile } = await supabase
    .from('player_profiles')
    .select('is_admin, primary_role_id, user_roles(name)')
    .eq('user_id', user.id)
    .single()
  
  if (!profile) return null
  
  // Get user roles
  const { data: roles } = await (supabase as any).rpc('get_user_roles', {
    p_user_id: user.id
  })
  
  // Get user permissions
  const { data: permissions } = await (supabase as any).rpc('get_user_permissions', {
    p_user_id: user.id
  })
  
  return {
    isAdmin: (profile as any).is_admin || false,
    primaryRole: ((profile as any).user_roles as any)?.name || 'free_user',
    roles: roles || [],
    permissions: permissions || []
  }
}

/**
 * Get user's role information (server-side)
 */
export async function getUserRoleInfoServer(userId?: string): Promise<RoleInfo | null> {
  const supabase = await createServerSupabaseClient()
  
  let userIdToCheck = userId
  if (!userIdToCheck) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    userIdToCheck = user.id
  }
  
  // Get user profile
  const { data: profile } = await supabase
    .from('player_profiles')
    .select('is_admin, primary_role_id, user_roles(name)')
    .eq('user_id', userIdToCheck)
    .single()
  
  if (!profile) return null
  
  // Get user roles
  const { data: roles } = await (supabase as any).rpc('get_user_roles', {
    p_user_id: userIdToCheck
  })
  
  // Get user permissions
  const { data: permissions } = await (supabase as any).rpc('get_user_permissions', {
    p_user_id: userIdToCheck
  })
  
  return {
    isAdmin: (profile as any).is_admin || false,
    primaryRole: ((profile as any).user_roles as any)?.name || 'free_user',
    roles: roles || [],
    permissions: permissions || []
  }
}

/**
 * Check if user has any of the specified roles
 */
export async function hasAnyRole(roleNames: string[]): Promise<boolean> {
  const roleInfo = await getUserRoleInfo()
  if (!roleInfo) return false
  
  return roleInfo.roles.some(role => roleNames.includes(role.role_name))
}

/**
 * Check if user has any of the specified roles (server-side)
 */
export async function hasAnyRoleServer(roleNames: string[], userId?: string): Promise<boolean> {
  const roleInfo = await getUserRoleInfoServer(userId)
  if (!roleInfo) return false
  
  return roleInfo.roles.some(role => roleNames.includes(role.role_name))
}

/**
 * Check if user has any of the specified permissions
 */
export async function hasAnyPermission(permissionNames: string[]): Promise<boolean> {
  const roleInfo = await getUserRoleInfo()
  if (!roleInfo) return false
  
  return roleInfo.permissions.some(permission => permissionNames.includes(permission.permission_name))
}

/**
 * Check if user has any of the specified permissions (server-side)
 */
export async function hasAnyPermissionServer(permissionNames: string[], userId?: string): Promise<boolean> {
  const roleInfo = await getUserRoleInfoServer(userId)
  if (!roleInfo) return false
  
  return roleInfo.permissions.some(permission => permissionNames.includes(permission.permission_name))
}

/**
 * Permission constants for easy reference
 */
export const PERMISSIONS = {
  // Game permissions
  GAME_PLAY: 'game.play',
  GAME_VIEW_LEADERBOARD: 'game.view_leaderboard',
  GAME_VIEW_ANALYTICS: 'game.view_analytics',
  
  // Puzzle permissions
  PUZZLE_CREATE: 'puzzle.create',
  PUZZLE_READ: 'puzzle.read',
  PUZZLE_UPDATE: 'puzzle.update',
  PUZZLE_DELETE: 'puzzle.delete',
  PUZZLE_PUBLISH: 'puzzle.publish',
  
  // User management permissions
  USER_READ: 'user.read',
  USER_UPDATE: 'user.update',
  USER_DELETE: 'user.delete',
  USER_MANAGE_ROLES: 'user.manage_roles',
  
  // Analytics permissions
  ANALYTICS_VIEW: 'analytics.view',
  ANALYTICS_EXPORT: 'analytics.export',
  
  // System permissions
  SYSTEM_SETTINGS: 'system.settings',
  SYSTEM_MAINTENANCE: 'system.maintenance'
} as const

/**
 * Role constants for easy reference
 */
export const ROLES = {
  FREE_USER: 'free_user',
  SUBSCRIBER: 'subscriber',
  ADMIN: 'admin',
  MODERATOR: 'moderator'
} as const
