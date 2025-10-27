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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-700/30 border-t-green-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden from-gray-50 via-white to-gray-100">
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-full overflow-x-hidden">
        <div className="flex items-center justify-between">
          <div className="w-full">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">User Management</h1>
            <p className="text-sm sm:text-base text-gray-600">Manage all registered players and their profiles</p>
          </div>
        </div>

        {profilesError ? (
          <div className="w-full bg-red-50 border border-red-400 rounded-2xl p-4 text-red-700 flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="break-words">Error loading users: {profilesError.message}</span>
          </div>
        ) : (
          <UserTable users={users || []} />
        )}
      </div>
    </div>
  )
}

