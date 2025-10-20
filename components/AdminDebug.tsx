'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AdminDebug() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      
      if (user) {
        const { data: profile } = await supabase
          .from('player_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()
        setProfile(profile)
      }
      
      setLoading(false)
    }

    getUser()
  }, [supabase.auth])

  if (loading) {
    return <div className="p-4">Loading...</div>
  }

  if (!user) {
    return <div className="p-4 text-red-500">No user logged in</div>
  }

  return (
    <div className="p-4 bg-gray-900 text-white rounded-lg">
      <h3 className="text-lg font-bold mb-4">Admin Debug Info</h3>
      
      <div className="space-y-2">
        <div>
          <strong>User ID:</strong> 
          <code className="ml-2 bg-gray-800 px-2 py-1 rounded text-sm">
            {user.id}
          </code>
        </div>
        
        <div>
          <strong>Email:</strong> {user.email}
        </div>
        
        {profile ? (
          <>
            <div>
              <strong>Is Admin:</strong> 
              <span className={`ml-2 px-2 py-1 rounded text-sm ${
                profile.is_admin ? 'bg-green-600' : 'bg-red-600'
              }`}>
                {profile.is_admin ? 'YES' : 'NO'}
              </span>
            </div>
            
            <div>
              <strong>Subscription Tier:</strong> {profile.subscription_tier}
            </div>
            
            <div>
              <strong>Primary Role ID:</strong> {profile.primary_role_id}
            </div>
          </>
        ) : (
          <div className="text-red-500">No profile found</div>
        )}
      </div>
      
      <div className="mt-4 p-3 bg-blue-900 rounded">
        <h4 className="font-bold mb-2">To make yourself admin, run this SQL:</h4>
        <code className="text-sm bg-gray-800 p-2 rounded block">
          SELECT create_test_admin('{user.id}');
        </code>
      </div>
    </div>
  )
}
