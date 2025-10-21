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
    <div className="min-h-screen bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4] text-[#083c09]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent mb-10">
          Profile Settings
        </h1>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Profile Stats */}
          <div className="space-y-6">
            <div className="relative overflow-hidden bg-white border-2 border-[#57bc45]/30 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-gray-200/40">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#57bc45]/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent mb-6">
                  📊 Your Stats
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-[#57bc45]/10 to-[#57bc45]/20 border-2 border-[#57bc45] shadow-md shadow-[#57bc45]/20">
                    <span className="text-sm font-medium text-[#083c09]">Points Balance</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-600 bg-clip-text text-transparent">
                      {profile?.points_balance || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-orange-100 border-2 border-orange-400 shadow-md shadow-orange-200/40">
                    <span className="text-sm font-medium text-orange-700">Current Streak</span>
                    <span className="text-xl font-bold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent">
                      🔥 {profile?.current_streak || 0} days
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-[#57bc45]/10 border-2 border-[#57bc45]/30">
                    <span className="text-sm font-medium text-[#083c09]">Longest Streak</span>
                    <span className="text-lg font-semibold text-[#083c09]">{profile?.longest_streak || 0} days</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-[#57bc45]/10 border-2 border-[#57bc45]/30">
                    <span className="text-sm font-medium text-[#083c09]">Monthly Score</span>
                    <span className="text-lg font-semibold text-[#083c09]">{profile?.monthly_score || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-[#57bc45]/10 border-2 border-[#57bc45]/30">
                    <span className="text-sm font-medium text-[#083c09]">Lifetime Score</span>
                    <span className="text-lg font-semibold text-[#083c09]">{profile?.lifetime_score || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-[#57bc45]/10 border-2 border-[#57bc45]/30">
                    <span className="text-sm font-medium text-[#083c09]">Subscription</span>
                    <span className={`text-xs font-bold uppercase px-4 py-2 rounded-xl ${
                      profile?.subscription_tier === 'plus'
                        ? 'bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] text-white shadow-lg shadow-[#57bc45]/30 ring-1 ring-[#57bc45]/50'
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
          <div className="space-y-6">
            <div className="relative overflow-hidden bg-white border-2 border-[#57bc45]/30 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-gray-200/40">
              <div className="absolute top-0 left-0 w-32 h-32 bg-[#57bc45]/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent mb-6">
                  👤 Account Information
                </h2>

                {message && (
                  <div
                    className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium border-2 ${
                      message.type === 'success'
                        ? 'bg-[#57bc45]/20 border-[#57bc45] text-[#083c09] shadow-md shadow-[#57bc45]/20'
                        : 'bg-rose-500/10 border-rose-500/40 text-rose-600'
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-[#083c09] mb-2">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full px-4 py-3.5 bg-gray-100 border-2 border-gray-300 rounded-xl text-gray-500 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-[#083c09] mb-2">
                      Display Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3.5 bg-white border-2 border-[#57bc45]/40 rounded-xl text-[#083c09] placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-[#57bc45] focus:ring-[#57bc45]/20"
                      placeholder="Your name"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500 ring-1 ring-[#57bc45]/50"
                  >
                    {loading ? 'Saving...' : '✨ Update Profile'}
                  </button>
                </form>
              </div>
            </div>

            <div className="relative overflow-hidden bg-rose-50 border-2 border-rose-300 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-rose-200/40">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-200/30 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-xl font-bold text-rose-600 mb-2">⚠️ Danger Zone</h2>
                <p className="text-sm text-rose-700/70 mb-5 leading-relaxed">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  disabled={loading}
                  className="w-full bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold py-3.5 px-6 rounded-xl border-2 border-rose-300 hover:border-rose-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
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

