// Admin Testing Helper - Run this in your browser console
// This script provides helper functions for testing admin features

// Get current user info
async function getCurrentUser() {
  const { data: { user } } = await window.supabase.auth.getUser()
  console.log('Current User:', user)
  return user
}

// Check if current user is admin
async function checkAdminStatus() {
  const user = await getCurrentUser()
  if (!user) {
    console.log('No user logged in')
    return false
  }
  
  const { data: profile } = await window.supabase
    .from('player_profiles')
    .select('is_admin, subscription_tier, user_roles(name)')
    .eq('user_id', user.id)
    .single()
  
  console.log('Admin Status:', profile?.is_admin || false)
  console.log('Subscription Tier:', profile?.subscription_tier)
  console.log('Primary Role:', profile?.user_roles?.name)
  
  return profile?.is_admin || false
}

// Check specific permission
async function checkPermission(permissionName) {
  const user = await getCurrentUser()
  if (!user) {
    console.log('No user logged in')
    return false
  }
  
  const { data, error } = await window.supabase.rpc('user_has_permission', {
    p_user_id: user.id,
    p_permission_name: permissionName
  })
  
  console.log(`Permission '${permissionName}':`, data || false)
  return data || false
}

// Get user roles
async function getUserRoles() {
  const user = await getCurrentUser()
  if (!user) {
    console.log('No user logged in')
    return []
  }
  
  const { data, error } = await window.supabase.rpc('get_user_roles', {
    p_user_id: user.id
  })
  
  console.log('User Roles:', data)
  return data || []
}

// Get user permissions
async function getUserPermissions() {
  const user = await getCurrentUser()
  if (!user) {
    console.log('No user logged in')
    return []
  }
  
  const { data, error } = await window.supabase.rpc('get_user_permissions', {
    p_user_id: user.id
  })
  
  console.log('User Permissions:', data)
  return data || []
}

// Test all admin permissions
async function testAdminPermissions() {
  const permissions = [
    'puzzle.create',
    'puzzle.read',
    'puzzle.update',
    'puzzle.delete',
    'user.read',
    'user.update',
    'user.manage_roles',
    'analytics.view',
    'system.settings'
  ]
  
  console.log('Testing Admin Permissions:')
  for (const permission of permissions) {
    await checkPermission(permission)
  }
}

// Test game permissions
async function testGamePermissions() {
  const permissions = [
    'game.play',
    'game.view_leaderboard',
    'game.view_analytics'
  ]
  
  console.log('Testing Game Permissions:')
  for (const permission of permissions) {
    await checkPermission(permission)
  }
}

// Quick admin check
async function quickAdminCheck() {
  console.log('=== QUICK ADMIN CHECK ===')
  const user = await getCurrentUser()
  if (!user) {
    console.log('❌ No user logged in')
    return
  }
  
  console.log('👤 User ID:', user.id)
  console.log('📧 Email:', user.email)
  
  const isAdmin = await checkAdminStatus()
  if (isAdmin) {
    console.log('✅ You are an ADMIN!')
    console.log('🔧 You should see the Admin tab in navigation')
    console.log('🎯 You can access /admin routes')
  } else {
    console.log('❌ You are NOT an admin')
    console.log('💡 Run this in Supabase SQL Editor to become admin:')
    console.log(`SELECT create_test_admin('${user.id}');`)
  }
}

// Show available functions
function showHelp() {
  console.log(`
🔧 ADMIN TESTING HELPER FUNCTIONS:

📋 User Info:
  getCurrentUser()           - Get current user info
  checkAdminStatus()         - Check if user is admin
  quickAdminCheck()          - Quick admin status check

🔐 Permissions:
  checkPermission(name)      - Check specific permission
  getUserRoles()            - Get all user roles
  getUserPermissions()      - Get all user permissions

🧪 Testing:
  testAdminPermissions()    - Test all admin permissions
  testGamePermissions()     - Test all game permissions

📖 Help:
  showHelp()               - Show this help message

🚀 QUICK START:
  1. Run: quickAdminCheck()
  2. If not admin, run SQL: SELECT create_test_admin('YOUR_USER_ID');
  3. Refresh page and check again
  `)
}

// Auto-run quick check when script loads
console.log('🔧 Admin Testing Helper loaded!')
console.log('Run showHelp() to see available functions')
console.log('Run quickAdminCheck() to check your admin status')

// Make functions available globally
window.adminTest = {
  getCurrentUser,
  checkAdminStatus,
  checkPermission,
  getUserRoles,
  getUserPermissions,
  testAdminPermissions,
  testGamePermissions,
  quickAdminCheck,
  showHelp
}
