'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { loadStripe } from '@stripe/stripe-js'
import Link from 'next/link'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')

interface Profile {
  id: number
  user_id: string
  subscription_tier: string
  subscription_status?: string
  points_balance: number
  current_streak: number
  longest_streak: number
  monthly_score: number
  lifetime_score: number
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'monthly' | 'annual'>('monthly')
  const [processingCheckout, setProcessingCheckout] = useState(false)
  const [processingPortal, setProcessingPortal] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const getProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profileData } = await supabase
          .from('player_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()
        setProfile(profileData)
      }
      setLoading(false)
    }

    getProfile()
  }, [supabase])

  const handleCheckout = async (billingPeriod: 'monthly' | 'annual') => {
    setProcessingCheckout(true)
    try {
      const priceId = billingPeriod === 'monthly' 
        ? process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID 
        : process.env.NEXT_PUBLIC_STRIPE_ANNUAL_PRICE_ID

      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, billingPeriod }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session')
      }

      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('Failed to start checkout. Please try again.')
    } finally {
      setProcessingCheckout(false)
    }
  }

  const handleManageSubscription = async () => {
    setProcessingPortal(true)
    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to access billing portal')
      }

      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error('Portal error:', error)
      alert('Failed to access billing portal. Please try again.')
    } finally {
      setProcessingPortal(false)
    }
  }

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
    <div className="min-h-screen text-amber-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-4">
            Dashboard
          </h1>
          <p className="text-amber-200/70 text-lg">
            Manage your account and subscription
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Stats Section */}
          <div className="space-y-6">
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-900/30 via-amber-950/20 to-black/40 border-2 border-amber-700/40 rounded-3xl p-8 backdrop-blur-sm shadow-2xl shadow-amber-900/20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-600/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-6">
                  📊 Your Stats
                </h2>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 rounded-xl bg-amber-950/20 border-2 border-amber-900/30">
                    <div className="text-2xl font-bold text-amber-300 mb-1">{profile?.points_balance || 0}</div>
                    <div className="text-xs text-amber-400 uppercase tracking-wider">Points</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-amber-950/20 border-2 border-amber-900/30">
                    <div className="text-2xl font-bold text-amber-300 mb-1">{profile?.current_streak || 0}</div>
                    <div className="text-xs text-amber-400 uppercase tracking-wider">Streak</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-amber-950/20 border-2 border-amber-900/30">
                    <div className="text-2xl font-bold text-amber-300 mb-1">{profile?.monthly_score || 0}</div>
                    <div className="text-xs text-amber-400 uppercase tracking-wider">Monthly</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-amber-950/20 border-2 border-amber-900/30">
                    <div className="text-2xl font-bold text-amber-300 mb-1">{profile?.longest_streak || 0}</div>
                    <div className="text-xs text-amber-400 uppercase tracking-wider">Best Streak</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden bg-gradient-to-br from-amber-900/30 via-amber-950/20 to-black/40 border-2 border-amber-700/40 rounded-3xl p-8 backdrop-blur-sm shadow-2xl shadow-amber-900/20">
              <div className="absolute top-0 left-0 w-32 h-32 bg-amber-600/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-6">
                  🎮 Quick Actions
                </h2>
                
                <div className="space-y-4">
                  <Link
                    href="/"
                    className="block w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-3 px-6 rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 ring-1 ring-amber-400/50 text-center"
                  >
                    🎬 Play Daily Puzzle
                  </Link>
                  <Link
                    href="/ranking"
                    className="block w-full bg-amber-950/30 border-2 border-amber-800/40 hover:border-amber-700/50 text-amber-200 font-semibold py-3 px-6 rounded-xl transition-all duration-300 text-center"
                  >
                    🏆 View Rankings
                  </Link>
                  <Link
                    href="/profile"
                    className="block w-full bg-amber-950/30 border-2 border-amber-800/40 hover:border-amber-700/50 text-amber-200 font-semibold py-3 px-6 rounded-xl transition-all duration-300 text-center"
                  >
                    👤 View Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Subscription Section */}
          <div className="relative overflow-hidden bg-gradient-to-br from-amber-900/30 via-amber-950/20 to-black/40 border-2 border-amber-700/40 rounded-3xl p-8 backdrop-blur-sm shadow-2xl shadow-amber-900/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-amber-600/10 rounded-full blur-3xl" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
                  ⭐ Subscription
                </h2>
                <Link
                  href="/subscription"
                  className="text-sm text-amber-400/60 hover:text-amber-300 transition-colors"
                >
                  View Full Page →
                </Link>
              </div>

              {profile?.subscription_tier === 'plus' ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-amber-600/20 to-amber-700/10 border-2 border-amber-500/40 rounded-2xl p-6 text-center shadow-lg shadow-amber-600/20">
                    <p className="text-amber-100 font-semibold mb-2">✓ Plus Subscriber</p>
                    <p className="text-sm text-amber-200/80">
                      Enjoy all premium features!
                    </p>
                  </div>
                  <button
                    onClick={handleManageSubscription}
                    disabled={processingPortal}
                    className="w-full bg-amber-950/30 border-2 border-amber-800/40 hover:border-amber-700/50 text-amber-200 font-semibold py-2 px-4 rounded-lg transition-all duration-300 text-sm disabled:opacity-50"
                  >
                    {processingPortal ? 'Loading...' : '⚙️ Manage Subscription'}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Tab Navigation */}
                  <div className="flex justify-center">
                    <div className="inline-flex rounded-xl bg-amber-950/30 border-2 border-amber-800/40 p-1">
                      <button
                        onClick={() => setActiveTab('monthly')}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'monthly'
                            ? 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-black shadow-lg shadow-amber-500/30'
                            : 'text-amber-300 hover:text-amber-200'
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setActiveTab('annual')}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'annual'
                            ? 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-black shadow-lg shadow-amber-500/30'
                            : 'text-amber-300 hover:text-amber-200'
                        }`}
                      >
                        Annual
                      </button>
                    </div>
                  </div>

                  {/* Tab Content */}
                  {activeTab === 'monthly' ? (
                    <div className="text-center p-6 rounded-xl bg-amber-950/20 border-2 border-amber-900/30">
                      <h3 className="text-xl font-bold text-amber-100 mb-2">Monthly Plan</h3>
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <span className="text-3xl font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                          $1.99
                        </span>
                        <span className="text-amber-300/60">/month</span>
                      </div>
                      <button
                        onClick={() => handleCheckout('monthly')}
                        disabled={processingCheckout}
                        className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-2 px-4 rounded-lg shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 ring-1 ring-amber-400/50 text-sm disabled:opacity-50"
                      >
                        {processingCheckout ? 'Processing...' : 'Subscribe Monthly'}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center p-6 rounded-xl bg-amber-950/20 border-2 border-amber-900/30">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-amber-100">Annual Plan</h3>
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold bg-gradient-to-r from-amber-400 to-amber-500 text-black rounded-full">
                          Save 16%
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <span className="text-3xl font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                          $20.00
                        </span>
                        <span className="text-amber-300/60">/year</span>
                      </div>
                      <button
                        onClick={() => handleCheckout('annual')}
                        disabled={processingCheckout}
                        className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold py-2 px-4 rounded-lg shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 ring-1 ring-amber-400/50 text-sm disabled:opacity-50"
                      >
                        {processingCheckout ? 'Processing...' : 'Subscribe Annual'}
                      </button>
                    </div>
                  )}

                  <div className="text-center">
                    <Link
                      href="/subscription"
                      className="text-sm text-amber-400/60 hover:text-amber-300 transition-colors"
                    >
                      View all features →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

