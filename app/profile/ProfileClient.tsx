'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import type { PlayerProfile } from '@/types/game'

interface ProfileClientProps {
  user: User
  profile: PlayerProfile | null
}

export default function ProfileClient({ user, profile }: ProfileClientProps) {
  const [name, setName] = useState(user.user_metadata?.name || '')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const { error } = await supabase.auth.updateUser({
        data: { name },
      })

      if (error) {
        setMessage({ type: 'error', text: error.message })
      } else {
        setMessage({ type: 'success', text: 'Profile updated successfully!' })
        router.refresh()
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'An error occurred' })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return
    }

    setLoading(true)
    try {
      // Note: In production, you'd want a proper account deletion API endpoint
      await supabase.auth.signOut()
      router.push('/')
      router.refresh()
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'An error occurred' })
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-800 relative overflow-hidden">
      {/* Decorative Stars Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-32 text-yellow-300/40">
          <svg width="60" height="60" viewBox="0 0 60 60" fill="currentColor">
            <path d="M30 0 L32 28 L60 30 L32 32 L30 60 L28 32 L0 30 L28 28 Z" />
          </svg>
        </div>
        <div className="absolute top-32 right-48 text-yellow-300/30">
          <svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor">
            <path d="M15 0 L16 14 L30 15 L16 16 L15 30 L14 16 L0 15 L14 14 Z" />
          </svg>
        </div>
        <div className="absolute bottom-40 right-40 text-yellow-300/40">
          <svg width="55" height="55" viewBox="0 0 55 55" fill="currentColor">
            <path d="M27.5 0 L29 26 L55 27.5 L29 29 L27.5 55 L26 29 L0 27.5 L26 26 Z" />
          </svg>
        </div>
        <div className="absolute top-60 left-16 text-yellow-300/25">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="currentColor">
            <path d="M20 0 L21 19 L40 20 L21 21 L20 40 L19 21 L0 20 L19 19 Z" />
          </svg>
        </div>
        <div className="absolute bottom-20 left-48 text-yellow-300/35">
          <svg width="35" height="35" viewBox="0 0 35 35" fill="currentColor">
            <path d="M17.5 0 L18 17 L35 17.5 L18 18 L17.5 35 L17 18 L0 17.5 L17 17 Z" />
          </svg>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-6 sm:mb-10">
          Profile Settings
        </h1>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          {/* Profile Stats */}
          <div className="space-y-4 sm:space-y-6">
            <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 backdrop-blur-sm shadow-lg shadow-green-800/20 h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-100 rounded-full blur-3xl" />
              
              <div className="relative h-full flex flex-col">
                <h2 className="text-xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-6">
                  📊 Your Stats
                </h2>
                <div className="space-y-5 flex-1">
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-green-50 to-green-100 border-1 border-green-700 shadow-md shadow-green-800/20">
                    <span className="text-sm font-medium text-gray-800">Points Balance</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-600 bg-clip-text text-transparent">
                      {profile?.points_balance || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-orange-100 border-1 border-orange-400 shadow-md shadow-orange-200/40">
                    <span className="text-sm font-medium text-orange-700">Current Streak</span>
                    <span className="text-xl font-bold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent">
                      🔥 {profile?.current_streak || 0} days
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-green-50 to-green-100 border-1 border-green-700 shadow-md shadow-green-800/20">
                    <span className="text-sm font-medium text-gray-800">Longest Streak</span>
                    <span className="text-lg font-semibold text-gray-800">{profile?.longest_streak || 0} days</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-green-50 to-green-100 border-1 border-green-700 shadow-md shadow-green-800/20">
                    <span className="text-sm font-medium text-gray-800">Monthly Score</span>
                    <span className="text-lg font-semibold text-gray-800">{profile?.monthly_score || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-green-50 to-green-100 border-1 border-green-700 shadow-md shadow-green-800/20">
                    <span className="text-sm font-medium text-gray-800">Lifetime Score</span>
                    <span className="text-lg font-semibold text-gray-800">{profile?.lifetime_score || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-green-50 to-green-100 border-1 border-green-700 shadow-md shadow-green-800/20">
                    <span className="text-sm font-medium text-gray-800">Subscription</span>
                    <span className={`text-xs font-bold uppercase px-4 py-2 rounded-xl ${
                      profile?.subscription_tier === 'plus'
                        ? 'bg-gradient-to-r from-green-700 via-green-800 to-green-700 text-white shadow-lg shadow-green-800/30 ring-1 ring-green-700/50'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {profile?.subscription_tier === 'plus' ? '⭐ Plus' : 'Free'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="space-y-4">
            <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 backdrop-blur-sm shadow-lg shadow-green-800/20">
              <div className="absolute top-0 left-0 w-32 h-32 bg-green-100 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-4">
                  👤 Account Information
                </h2>

                {message && (
                  <div
                    className={`mb-3 px-4 py-2 rounded-xl text-sm font-medium border-1 ${
                      message.type === 'success'
                        ? 'bg-green-50 border-green-700 text-gray-800 shadow-md shadow-green-800/20'
                        : 'bg-rose-500/10 border-rose-500/40 text-rose-600'
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-2">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full px-4 py-3 bg-gray-100 border-1 border-gray-300 rounded-xl text-gray-500 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-gray-800 mb-2">
                      Display Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-white border-1 border-green-700 rounded-xl text-gray-800 placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-green-800 focus:ring-green-800/20"
                      placeholder="Your name"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-green-800/30 hover:shadow-green-800/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500 ring-1 ring-green-700/50 cursor-pointer"
                  >
                    {loading ? 'Saving...' : ' Update Profile'}
                  </button>
                </form>
              </div>
            </div>

            <div className="relative overflow-hidden bg-rose-50 border-2 border-rose-300 rounded-2xl sm:rounded-3xl p-4 sm:p-6 backdrop-blur-sm shadow-lg shadow-rose-200/40">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-200/30 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold text-rose-600 mb-2">⚠️ Danger Zone</h2>
                <p className="text-sm text-rose-700/70 mb-4 leading-relaxed">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  disabled={loading}
                  className="w-full bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold py-3 px-6 rounded-xl border-2 border-rose-300 hover:border-rose-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

