'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import ProfileClient from './ProfileClient'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getProfile = async () => {
      const { data: { user: userData } } = await supabase.auth.getUser()

      if (!userData) {
        router.push('/auth/login')
        return
      }

      const { data: profileData } = await supabase
        .from('player_profiles')
        .select('*')
        .eq('user_id', userData.id)
        .single()

      setUser(userData)
      setProfile(profileData)
      setLoading(false)
    }

    getProfile()
  }, [supabase, router])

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

  if (!user) {
    return null
  }

  return <ProfileClient user={user} profile={profile} />
}

