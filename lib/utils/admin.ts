import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * Check if the current user is an admin
 * Now accessible to all logged-in users
 */
export async function isAdmin(): Promise<boolean> {
  const supabase = await createServerSupabaseClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  // Any logged-in user can access admin panel
  return !!user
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
 * Require admin access or redirect
 */
export async function requireAdmin() {
  const isAdminUser = await isAdmin()
  
  if (!isAdminUser) {
    throw new Error('Unauthorized: Admin access required')
  }
  
  return true
}

