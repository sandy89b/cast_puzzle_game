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
    <div className="min-h-screen text-amber-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-10">
          Profile Settings
        </h1>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Profile Stats */}
          <div className="space-y-6">
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent border-2 border-amber-900/40 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-amber-950/20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-600/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-6">
                  📊 Your Stats
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-amber-600/20 to-amber-700/10 border-2 border-amber-500/40 shadow-md shadow-amber-600/20">
                    <span className="text-sm font-medium text-amber-200">Points Balance</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                      {profile?.points_balance || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-orange-600/20 to-orange-700/10 border-2 border-orange-500/40 shadow-md shadow-orange-600/20">
                    <span className="text-sm font-medium text-amber-200">Current Streak</span>
                    <span className="text-xl font-bold bg-gradient-to-r from-orange-300 via-orange-400 to-orange-500 bg-clip-text text-transparent">
                      🔥 {profile?.current_streak || 0} days
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-amber-950/20 border-2 border-amber-900/30">
                    <span className="text-sm font-medium text-amber-300">Longest Streak</span>
                    <span className="text-lg font-semibold text-amber-100">{profile?.longest_streak || 0} days</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-amber-950/20 border-2 border-amber-900/30">
                    <span className="text-sm font-medium text-amber-300">Monthly Score</span>
                    <span className="text-lg font-semibold text-amber-100">{profile?.monthly_score || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-amber-950/20 border-2 border-amber-900/30">
                    <span className="text-sm font-medium text-amber-300">Lifetime Score</span>
                    <span className="text-lg font-semibold text-amber-100">{profile?.lifetime_score || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-amber-950/20 border-2 border-amber-900/30">
                    <span className="text-sm font-medium text-amber-300">Subscription</span>
                    <span className={`text-xs font-bold uppercase px-4 py-2 rounded-xl ${
                      profile?.subscription_tier === 'plus'
                        ? 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-black shadow-lg shadow-amber-500/30 ring-1 ring-amber-400/50'
                        : 'bg-stone-700 text-stone-300'
                    }`}>
                      {profile?.subscription_tier === 'plus' ? '⭐ Plus' : 'Free'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="space-y-6">
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent border-2 border-amber-900/40 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-amber-950/20">
              <div className="absolute top-0 left-0 w-32 h-32 bg-amber-600/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-6">
                  👤 Account Information
                </h2>

                {message && (
                  <div
                    className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium border-2 ${
                      message.type === 'success'
                        ? 'bg-amber-600/20 border-amber-500/40 text-amber-100 shadow-md shadow-amber-600/20'
                        : 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-amber-200 mb-2">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full px-4 py-3.5 bg-black/40 border-2 border-amber-900/40 rounded-xl text-amber-300/60 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-amber-200 mb-2">
                      Display Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3.5 bg-black/40 border-2 border-amber-900/40 rounded-xl text-amber-100 placeholder-amber-700/50 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-amber-600/50 focus:ring-amber-700/20"
                      placeholder="Your name"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-stone-700 disabled:to-stone-800 ring-1 ring-amber-400/50"
                  >
                    {loading ? 'Saving...' : 'Update Profile'}
                  </button>
                </form>
              </div>
            </div>

            <div className="relative overflow-hidden bg-gradient-to-br from-rose-500/10 via-rose-500/5 to-transparent border-2 border-rose-500/40 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-rose-500/10">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold text-rose-400 mb-2">⚠️ Danger Zone</h2>
                <p className="text-sm text-rose-200/70 mb-5 leading-relaxed">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  disabled={loading}
                  className="w-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold py-3.5 px-6 rounded-xl border-2 border-rose-500/40 hover:border-rose-500/60 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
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

