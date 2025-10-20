/**
 * Admin Utilities
 * 
 * This module provides utilities for admin access control and management.
 * Updated to use role-based access control system.
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { isAdminServer, hasPermissionServer, PERMISSIONS } from './roles'

/**
 * Check if the current user is an admin (server-side)
 * Now uses proper role-based access control
 */
export async function isAdmin(): Promise<boolean> {
  return await isAdminServer()
}

/**
 * Get current admin user or null if not admin
 */
export async function getAdminUser() {
  const supabase = await createServerSupabaseClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return null
  }

  const isAdminUser = await isAdmin()
  
  if (!isAdminUser) {
    return null
  }

  return user
}

/**
 * Check if the current user has admin access to a specific resource
 */
export async function hasAdminAccess(resource: string): Promise<boolean> {
  const adminPermission = `admin.${resource}` as keyof typeof PERMISSIONS
  return await hasPermissionServer(PERMISSIONS[adminPermission] || `admin.${resource}`)
}

/**
 * Require admin access - throws error if user is not admin
 */
export async function requireAdmin(): Promise<void> {
  const admin = await isAdmin()
  if (!admin) {
    throw new Error('Admin access required')
  }
}

/**
 * Require specific permission - throws error if user doesn't have permission
 */
export async function requirePermission(permission: string): Promise<void> {
  const hasPermission = await hasPermissionServer(permission)
  if (!hasPermission) {
    throw new Error(`Permission '${permission}' required`)
  }
}

/**
 * Get admin user profile with role information
 */
export async function getAdminProfile() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }
  
  const { data: profile, error } = await supabase
    .from('player_profiles')
    .select(`
      *,
      user_roles(name, display_name),
      user_role_assignments(
        is_active,
        assigned_at,
        expires_at,
        user_roles(name, display_name)
      )
    `)
    .eq('user_id', user.id)
    .single()
  
  if (error) {
    throw new Error('Failed to fetch admin profile')
  }
  
  return profile
}

/**
 * Middleware function to check admin access for API routes
 */
export async function withAdminAuth(
  handler: (req: Request, context: any) => Promise<Response>
) {
  return async (req: Request, context: any): Promise<Response> => {
    try {
      await requireAdmin()
      return await handler(req, context)
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { 
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }
  }
}

/**
 * Middleware function to check specific permission for API routes
 */
export async function withPermissionAuth(
  permission: string,
  handler: (req: Request, context: any) => Promise<Response>
) {
  return async (req: Request, context: any): Promise<Response> => {
    try {
      await requirePermission(permission)
      return await handler(req, context)
    } catch (error) {
      return new Response(
        JSON.stringify({ error: `Permission '${permission}' required` }),
        { 
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }
  }
}

/**
 * Get all users with their role information (admin only)
 */
export async function getAllUsersWithRoles() {
  await requireAdmin()
  
  const supabase = await createServerSupabaseClient()
  
  const { data: users, error } = await supabase
    .from('player_profiles')
    .select(`
      *,
      user_roles(name, display_name),
      user_role_assignments(
        is_active,
        assigned_at,
        expires_at,
        user_roles(name, display_name)
      )
    `)
    .order('created_at', { ascending: false })
  
  if (error) {
    throw new Error('Failed to fetch users')
  }
  
  return users
}

/**
 * Promote user to admin
 */
export async function promoteToAdmin(userId: string) {
  await requireAdmin()
  
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await (supabase as any).rpc('promote_user_to_admin', {
    p_user_id: userId
  })
  
  if (error) {
    throw new Error('Failed to promote user to admin')
  }
  
  return data
}

/**
 * Demote admin user
 */
export async function demoteAdmin(userId: string, newRole: string = 'free_user') {
  await requireAdmin()
  
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await (supabase as any).rpc('demote_admin_user', {
    p_user_id: userId,
    p_new_role_name: newRole
  })
  
  if (error) {
    throw new Error('Failed to demote admin user')
  }
  
  return data
}

/**
 * Assign role to user
 */
export async function assignRoleToUser(userId: string, roleName: string, expiresAt?: string) {
  await requireAdmin()
  
  const supabase = await createServerSupabaseClient()
  
  // Get role ID
  const { data: role, error: roleError } = await (supabase as any)
    .from('user_roles')
    .select('id')
    .eq('name', roleName)
    .single()
  
  if (roleError || !role) {
    throw new Error(`Role '${roleName}' not found`)
  }
  
  // Assign role
  const { data, error } = await (supabase as any)
    .from('user_role_assignments')
    .insert({
      user_id: userId,
      role_id: role.id,
      assigned_by: (await supabase.auth.getUser()).data.user?.id,
      expires_at: expiresAt,
      is_active: true
    })
    .select()
  
  if (error) {
    throw new Error('Failed to assign role to user')
  }
  
  return data
}

/**
 * Remove role from user
 */
export async function removeRoleFromUser(userId: string, roleName: string) {
  await requireAdmin()
  
  const supabase = await createServerSupabaseClient()
  
  // Get role ID
  const { data: role, error: roleError } = await (supabase as any)
    .from('user_roles')
    .select('id')
    .eq('name', roleName)
    .single()
  
  if (roleError || !role) {
    throw new Error(`Role '${roleName}' not found`)
  }
  
  // Remove role assignment
  const { error } = await (supabase as any)
    .from('user_role_assignments')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('role_id', role.id)
  
  if (error) {
    throw new Error('Failed to remove role from user')
  }
  
  return true
}