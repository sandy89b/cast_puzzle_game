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

export default function SubscriptionPage() {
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

      // Redirect to Stripe Checkout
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

      // Redirect to Stripe Customer Portal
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
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-4">
             Cast Party Plus
          </h1>
          <p className="text-gray-600 text-sm sm:text-base lg:text-lg px-4">
            Unlock premium features and maximize your puzzle-solving experience
          </p>
        </div>

        <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-10 backdrop-blur-sm shadow-2xl shadow-green-800/20">
          <div className="absolute top-0 right-0 w-48 h-48 bg-green-50 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-yellow-100/50 rounded-full blur-3xl" />
          
          <div className="relative">
            {/* Current Plan Status */}
            <div className="text-center mb-6 sm:mb-10">
              <div className="inline-flex items-center gap-2 sm:gap-3 mb-4">
                <span className="text-4xl sm:text-5xl animate-pulse">⭐</span>
                <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-green-700 via-green-800 to-green-700 bg-clip-text text-transparent">
                  Current Plan
                </h2>
              </div>
              <p className="text-gray-800">
                <span className={`font-bold text-xl ${profile?.subscription_tier === 'plus' ? 'text-green-800' : 'text-gray-800/60'}`}>
                  {profile?.subscription_tier === 'plus' ? '⭐ Plus Subscriber' : 'Free Tier'}
                </span>
              </p>
            </div>

            {profile?.subscription_tier === 'plus' ? (
              // Already subscribed
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-green-50 to-green-100 border-1 border-green-800 rounded-2xl p-8 text-center shadow-lg shadow-green-800/20">
                  <p className="text-gray-800 text-lg font-semibold mb-2">✓ You're subscribed to Cast Party Plus</p>
                  <p className="text-sm text-gray-800/80 leading-relaxed">
                    Enjoy all premium features including streak bonuses, higher starting points, and more!
                  </p>
                </div>
                
                <div className="text-center">
                  <button
                    onClick={handleManageSubscription}
                    disabled={processingPortal}
                    className="inline-flex items-center gap-2 bg-white border-2 border-green-700 hover:border-green-800 text-gray-800 font-semibold py-3 px-8 rounded-xl transition-all duration-300 disabled:opacity-50 hover:bg-green-50 cursor-pointer"
                  >
                    {processingPortal ? (
                      <>
                        <div className="w-4 h-4 border-2 border-green-700 border-t-green-800 rounded-full animate-spin"></div>
                        Loading...
                      </>
                    ) : (
                      <>
                        ⚙️ Manage Subscription
                      </>
                    )}
                  </button>
                  <p className="text-xs text-gray-800/60 mt-3">Cancel or update your billing information</p>
                </div>
              </div>
            ) : (
              // Subscription options with tabs
                <div className="space-y-8">
                  {/* Tab Navigation */}
                  <div className="flex justify-center">
                    <div className="inline-flex rounded-xl sm:rounded-2xl bg-green-50 border-2 border-green-700 p-1 w-full sm:w-auto">
                      <button
                        onClick={() => setActiveTab('monthly')}
                        className={`flex-1 sm:flex-initial px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'monthly'
                            ? 'bg-gradient-to-r from-green-700 via-green-800 to-green-700 text-white shadow-lg shadow-green-800/30'
                            : 'text-gray-800 hover:text-green-800'
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setActiveTab('annual')}
                        className={`flex-1 sm:flex-initial px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'annual'
                            ? 'bg-gradient-to-r from-green-700 via-green-800 to-green-700 text-white shadow-lg shadow-green-800/30'
                            : 'text-gray-800 hover:text-green-800'
                        }`}
                      >
                        Annual
                      </button>
                    </div>
                  </div>

                {/* Tab Content */}
                <div className="max-w-2xl mx-auto">
                  {activeTab === 'monthly' ? (
                    <div className="group relative overflow-hidden bg-white border-2 border-green-700 rounded-2xl p-8 hover:border-green-800 transition-all duration-300 shadow-lg shadow-green-800/20">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-green-50 rounded-full blur-2xl" />
                      <div className="relative text-center">
                        <h3 className="text-3xl font-bold text-gray-800 mb-4">Monthly Plan</h3>
                        <div className="flex items-center justify-center gap-2 mb-6">
                          <span className="text-5xl font-bold bg-gradient-to-r from-green-700 via-green-800 to-green-700 bg-clip-text text-transparent">
                            $1.99
                          </span>
                          <span className="text-gray-800/60 text-lg">/month</span>
                        </div>
                        <button 
                          onClick={() => handleCheckout('monthly')}
                          disabled={processingCheckout}
                          className="w-full bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-green-800/30 hover:shadow-green-800/50 transition-all duration-300 ring-1 ring-green-700/50 text-lg disabled:opacity-50"
                        >
                          {processingCheckout ? 'Processing...' : '✨ Subscribe Monthly'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="group relative overflow-hidden bg-white border-2 border-green-800 rounded-2xl p-8 hover:border-green-800 transition-all duration-300 shadow-xl shadow-green-800/20">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-100/50 rounded-full blur-2xl" />
                      <div className="relative text-center">
                        <div className="flex items-center justify-center gap-3 mb-4">
                          <h3 className="text-3xl font-bold text-gray-800">Annual Plan</h3>
                          <span className="inline-flex items-center gap-1 px-3 py-1 text-sm font-bold bg-yellow-400 text-gray-800 rounded-full shadow-lg">
                            ⭐ Save 16%
                          </span>
                        </div>
                        <div className="flex items-center justify-center gap-2 mb-6">
                          <span className="text-5xl font-bold bg-gradient-to-r from-green-700 via-green-800 to-green-700 bg-clip-text text-transparent">
                            $20.00
                          </span>
                          <span className="text-gray-800/60 text-lg">/year</span>
                        </div>
                        <button 
                          onClick={() => handleCheckout('annual')}
                          disabled={processingCheckout}
                          className="w-full bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-bold py-4 px-8 rounded-xl shadow-xl shadow-green-800/40 hover:shadow-green-800/60 transition-all duration-300 ring-2 ring-green-700/50 text-lg disabled:opacity-50"
                        >
                          {processingCheckout ? 'Processing...' : '✨ Subscribe Annual'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Features List */}
                <div className="border-t-2 border-green-700 pt-8">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-green-700 via-green-800 to-green-700 bg-clip-text text-transparent mb-6 text-center">
                    ✨ Subscriber Perks
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4 max-w-4xl mx-auto">
                    {[
                      'Daily streak multipliers',
                      'Bonus archive puzzles added each month',
                      'Full archive access (100’s of puzzles!)',
                      'Monthly leaderboards (challenge your friends!)',
                      'Ad-free experience',
                      'Priority support',
                    ].map((feature, index) => (
                      <div key={index} className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border-2 border-green-700 hover:border-green-800/50 transition-all duration-300">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-green-100 text-green-800 text-xs mt-0.5 shrink-0 border border-green-700">
                          ✓
                        </span>
                        <span className="text-gray-800 leading-relaxed">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-center text-sm text-gray-800/70 p-6 bg-green-50 rounded-2xl border-2 border-green-700">
                  <p className="font-medium">Note: Stripe integration is required to process payments.</p>
                  <p className="mt-1">Add your Stripe keys to enable subscriptions.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-gray-800/60 hover:text-green-800 transition-colors duration-300"
          >
            <span>←</span> Back to game
          </Link>
        </div>
      </div>
    </div>
  )
}
