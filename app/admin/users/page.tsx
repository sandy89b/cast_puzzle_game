'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import UserTable from '@/components/admin/UserTable'

export default function AdminUsersPage() {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<any[]>([])
  const [profilesError, setProfilesError] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchUsers = async () => {
      // Fetch player profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('player_profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (profilesError) {
        setProfilesError(profilesError)
        setLoading(false)
        return
      }

      // Fetch auth users via API endpoint
      try {
        const response = await fetch('/api/admin/users')
        if (response.ok) {
          const authUsers = await response.json()
          
          // Merge profile data with auth data
          const mergedUsers = (profiles as any[])?.map(profile => {
            const authUser = authUsers?.find((u: any) => u.id === profile.user_id)
            return {
              ...profile,
              email: authUser?.email || 'N/A',
              display_name: authUser?.user_metadata?.display_name || authUser?.user_metadata?.name || authUser?.email?.split('@')[0] || 'Anonymous'
            }
          }) || []
          
          setUsers(mergedUsers)
        } else {
          // Fallback to just profile data if auth users can't be fetched
          const mergedUsers = (profiles as any[])?.map(profile => ({
            ...profile,
            email: 'N/A',
            display_name: 'User'
          })) || []
          setUsers(mergedUsers)
        }
      } catch (error) {
        console.error('Error fetching auth users:', error)
        // Fallback to just profile data
        const mergedUsers = (profiles as any[])?.map(profile => ({
          ...profile,
          email: 'N/A',
          display_name: 'User'
        })) || []
        setUsers(mergedUsers)
      }

      setLoading(false)
    }

    fetchUsers()
  }, [supabase])

  if (loading) {
    return (
      <div className="min-h-screen text-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-amber-300">Loading...</p>
        </div>
      </div>
    )
  }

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
          Error loading users: {profilesError.message}
        </div>
      ) : (
        <UserTable users={users || []} />
      )}
    </div>
  )
}

