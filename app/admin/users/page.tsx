import { createServerSupabaseClient, createServiceRoleClient } from '@/lib/supabase/server'
import UserTable from '@/components/admin/UserTable'

export default async function AdminUsersPage() {
  const supabase = await createServerSupabaseClient()

  // Fetch player profiles
  const { data: profiles, error: profilesError } = await supabase
    .from('player_profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (profilesError) {
    return (
      <div className="space-y-6">
        <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 text-red-200">
          Error loading users: {profilesError.message}
        </div>
      </div>
    )
  }

  // Use service role client to fetch auth users (requires admin access)
  const serviceRoleClient = createServiceRoleClient()
  const { data: { users: authUsers }, error: authError } = await serviceRoleClient.auth.admin.listUsers()

  if (authError) {
    console.error('Error fetching auth users:', authError)
  }

  // Merge profile data with auth data
  const users = (profiles as any[])?.map(profile => {
    const authUser = authUsers?.find(u => u.id === profile.user_id)
    return {
      ...profile,
      email: authUser?.email || 'N/A',
      display_name: authUser?.user_metadata?.display_name || authUser?.user_metadata?.name || authUser?.email?.split('@')[0] || 'Anonymous'
    }
  }) || []

  const error = null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-amber-100 mb-2">User Management</h1>
          <p className="text-amber-300/70">Manage all registered players and their profiles</p>
        </div>
      </div>

      {profilesError ? (
        <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 text-red-200">
          Error loading users: {(profilesError as any).message}
        </div>
      ) : (
        <UserTable users={users || []} />
      )}
    </div>
  )
}

