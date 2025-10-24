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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-700/30 border-t-green-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading...</p>
        </div>
      </div>
    )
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
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-4">
            Dashboard
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your account and subscription
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Stats Section */}
          <div className="space-y-6">
            <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-100/30 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-6">
                  📊 Your Stats
                </h2>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 rounded-xl bg-gradient-to-br from-[#57bc45]/10 to-[#57bc45]/20 border-2 border-green-700">
                    <div className="text-2xl font-bold text-green-800 mb-1">{profile?.points_balance || 0}</div>
                    <div className="text-xs text-gray-800 uppercase tracking-wider font-semibold">Points</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-400">
                    <div className="text-2xl font-bold text-orange-600 mb-1">{profile?.current_streak || 0}</div>
                    <div className="text-xs text-orange-700 uppercase tracking-wider font-semibold">Streak</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-green-100/30 border-2 border-green-700">
                    <div className="text-2xl font-bold text-green-800 mb-1">{profile?.monthly_score || 0}</div>
                    <div className="text-xs text-gray-800 uppercase tracking-wider font-semibold">Monthly</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-green-100/30 border-2 border-green-700">
                    <div className="text-2xl font-bold text-green-800 mb-1">{profile?.longest_streak || 0}</div>
                    <div className="text-xs text-gray-800 uppercase tracking-wider font-semibold">Best Streak</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
              <div className="absolute top-0 left-0 w-32 h-32 bg-green-100/30 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-6">
                  🎮 Quick Actions
                </h2>
                
                <div className="space-y-4">
                  <Link
                    href="/"
                    className="block w-full bg-gradient-to-r from-green-800 via-green-700 to-green-800 hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 ring-1 ring-[#57bc45]/50 text-center"
                  >
                    🎬 Play Daily Puzzle
                  </Link>
                  <Link
                    href="/ranking"
                    className="block w-full bg-white border-2 border-green-700/40 hover:border-green-700 text-gray-800 font-semibold py-3 px-6 rounded-xl transition-all duration-300 text-center hover:bg-green-100/30"
                  >
                    🏆 View Rankings
                  </Link>
                  <Link
                    href="/profile"
                    className="block w-full bg-white border-2 border-green-700/40 hover:border-green-700 text-gray-800 font-semibold py-3 px-6 rounded-xl transition-all duration-300 text-center hover:bg-green-100/30"
                  >
                    👤 View Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Subscription Section */}
          <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-3xl p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-green-100/30 rounded-full blur-3xl" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                  ⭐ Subscription
                </h2>
                <Link
                  href="/subscription"
                  className="text-sm text-green-800 hover:text-[#6fd854] transition-colors"
                >
                  View Full Page →
                </Link>
              </div>

              {profile?.subscription_tier === 'plus' ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-[#57bc45]/10 to-[#57bc45]/20 border-2 border-green-700 rounded-2xl p-6 text-center shadow-lg shadow-[#57bc45]/20">
                    <p className="text-gray-800 font-semibold mb-2">✓ Plus Subscriber</p>
                    <p className="text-sm text-gray-800/80">
                      Enjoy all premium features!
                    </p>
                  </div>
                  <button
                    onClick={handleManageSubscription}
                    disabled={processingPortal}
                    className="w-full bg-white border-2 border-green-700/40 hover:border-green-700 hover:bg-green-100/30 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-all duration-300 text-sm disabled:opacity-50"
                  >
                    {processingPortal ? 'Loading...' : '⚙️ Manage Subscription'}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Tab Navigation */}
                  <div className="flex justify-center">
                    <div className="inline-flex rounded-xl bg-green-100/30 border-2 border-green-700 p-1">
                      <button
                        onClick={() => setActiveTab('monthly')}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'monthly'
                            ? 'bg-gradient-to-r from-green-800 via-green-700 to-green-800 text-white shadow-lg shadow-[#57bc45]/30'
                            : 'text-gray-800 hover:text-green-800'
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setActiveTab('annual')}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'annual'
                            ? 'bg-gradient-to-r from-green-800 via-green-700 to-green-800 text-white shadow-lg shadow-[#57bc45]/30'
                            : 'text-gray-800 hover:text-green-800'
                        }`}
                      >
                        Annual
                      </button>
                    </div>
                  </div>

                  {/* Tab Content */}
                  {activeTab === 'monthly' ? (
                    <div className="text-center p-6 rounded-xl bg-green-100/30 border-2 border-green-700">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">Monthly Plan</h3>
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <span className="text-3xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                          $1.99
                        </span>
                        <span className="text-gray-800/60">/month</span>
                      </div>
                      <button
                        onClick={() => handleCheckout('monthly')}
                        disabled={processingCheckout}
                        className="w-full bg-gradient-to-r from-green-800 via-green-700 to-green-800 hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-2 px-4 rounded-lg shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 ring-1 ring-[#57bc45]/50 text-sm disabled:opacity-50"
                      >
                        {processingCheckout ? 'Processing...' : 'Subscribe Monthly'}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center p-6 rounded-xl bg-green-100/30 border-2 border-green-700">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-gray-800">Annual Plan</h3>
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-800 rounded-full">
                          Save 16%
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <span className="text-3xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                          $20.00
                        </span>
                        <span className="text-gray-800/60">/year</span>
                      </div>
                      <button
                        onClick={() => handleCheckout('annual')}
                        disabled={processingCheckout}
                        className="w-full bg-gradient-to-r from-green-800 via-green-700 to-green-800 hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-2 px-4 rounded-lg shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 ring-1 ring-[#57bc45]/50 text-sm disabled:opacity-50"
                      >
                        {processingCheckout ? 'Processing...' : 'Subscribe Annual'}
                      </button>
                    </div>
                  )}

                  <div className="text-center">
                    <Link
                      href="/subscription"
                      className="text-sm text-green-800 hover:text-[#6fd854] transition-colors"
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

