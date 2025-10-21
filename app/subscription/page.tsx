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
          <div className="w-16 h-16 border-4 border-[#57bc45]/30 border-t-[#57bc45] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#083c09]">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4] text-[#083c09]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent mb-4">
            ✨ Cast Party Plus
          </h1>
          <p className="text-[#083c09]/70 text-lg">
            Unlock premium features and maximize your puzzle-solving experience
          </p>
        </div>

        <div className="relative overflow-hidden bg-white border-2 border-[#57bc45]/30 rounded-3xl p-8 sm:p-10 backdrop-blur-sm shadow-2xl shadow-[#57bc45]/10">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#57bc45]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-yellow-100/50 rounded-full blur-3xl" />
          
          <div className="relative">
            {/* Current Plan Status */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="text-5xl animate-pulse">⭐</span>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent">
                  Current Plan
                </h2>
              </div>
              <p className="text-[#083c09]">
                <span className={`font-bold text-xl ${profile?.subscription_tier === 'plus' ? 'text-[#57bc45]' : 'text-[#083c09]/60'}`}>
                  {profile?.subscription_tier === 'plus' ? '⭐ Plus Subscriber' : 'Free Tier'}
                </span>
              </p>
            </div>

            {profile?.subscription_tier === 'plus' ? (
              // Already subscribed
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-[#57bc45]/10 to-[#57bc45]/20 border-2 border-[#57bc45] rounded-2xl p-8 text-center shadow-lg shadow-[#57bc45]/20">
                  <p className="text-[#083c09] text-lg font-semibold mb-2">✓ You're subscribed to Cast Party Plus</p>
                  <p className="text-sm text-[#083c09]/80 leading-relaxed">
                    Enjoy all premium features including streak bonuses, higher starting points, and more!
                  </p>
                </div>
                
                <div className="text-center">
                  <button
                    onClick={handleManageSubscription}
                    disabled={processingPortal}
                    className="inline-flex items-center gap-2 bg-white border-2 border-[#57bc45]/40 hover:border-[#57bc45] text-[#083c09] font-semibold py-3 px-8 rounded-xl transition-all duration-300 disabled:opacity-50 hover:bg-[#57bc45]/10"
                  >
                    {processingPortal ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#57bc45]/30 border-t-[#57bc45] rounded-full animate-spin"></div>
                        Loading...
                      </>
                    ) : (
                      <>
                        ⚙️ Manage Subscription
                      </>
                    )}
                  </button>
                  <p className="text-xs text-[#083c09]/60 mt-3">Cancel or update your billing information</p>
                </div>
              </div>
            ) : (
              // Subscription options with tabs
                <div className="space-y-8">
                  {/* Tab Navigation */}
                  <div className="flex justify-center">
                    <div className="inline-flex rounded-2xl bg-[#57bc45]/10 border-2 border-[#57bc45]/30 p-1">
                      <button
                        onClick={() => setActiveTab('monthly')}
                        className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'monthly'
                            ? 'bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] text-white shadow-lg shadow-[#57bc45]/30'
                            : 'text-[#083c09] hover:text-[#57bc45]'
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setActiveTab('annual')}
                        className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                          activeTab === 'annual'
                            ? 'bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] text-white shadow-lg shadow-[#57bc45]/30'
                            : 'text-[#083c09] hover:text-[#57bc45]'
                        }`}
                      >
                        Annual
                      </button>
                    </div>
                  </div>

                {/* Tab Content */}
                <div className="max-w-2xl mx-auto">
                  {activeTab === 'monthly' ? (
                    <div className="group relative overflow-hidden bg-white border-2 border-[#57bc45]/40 rounded-2xl p-8 hover:border-[#57bc45] transition-all duration-300 shadow-lg shadow-[#57bc45]/10">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-[#57bc45]/10 rounded-full blur-2xl" />
                      <div className="relative text-center">
                        <h3 className="text-3xl font-bold text-[#083c09] mb-4">Monthly Plan</h3>
                        <div className="flex items-center justify-center gap-2 mb-6">
                          <span className="text-5xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent">
                            $1.99
                          </span>
                          <span className="text-[#083c09]/60 text-lg">/month</span>
                        </div>
                        <button 
                          onClick={() => handleCheckout('monthly')}
                          disabled={processingCheckout}
                          className="w-full bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 ring-1 ring-[#57bc45]/50 text-lg disabled:opacity-50"
                        >
                          {processingCheckout ? 'Processing...' : '✨ Subscribe Monthly'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="group relative overflow-hidden bg-white border-2 border-[#57bc45] rounded-2xl p-8 hover:border-[#57bc45] transition-all duration-300 shadow-xl shadow-[#57bc45]/20">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-100/50 rounded-full blur-2xl" />
                      <div className="relative text-center">
                        <div className="flex items-center justify-center gap-3 mb-4">
                          <h3 className="text-3xl font-bold text-[#083c09]">Annual Plan</h3>
                          <span className="inline-flex items-center gap-1 px-3 py-1 text-sm font-bold bg-yellow-400 text-[#083c09] rounded-full shadow-lg">
                            ⭐ Save 16%
                          </span>
                        </div>
                        <div className="flex items-center justify-center gap-2 mb-6">
                          <span className="text-5xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent">
                            $20.00
                          </span>
                          <span className="text-[#083c09]/60 text-lg">/year</span>
                        </div>
                        <button 
                          onClick={() => handleCheckout('annual')}
                          disabled={processingCheckout}
                          className="w-full bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] text-white font-bold py-4 px-8 rounded-xl shadow-xl shadow-[#57bc45]/40 hover:shadow-[#57bc45]/60 transition-all duration-300 ring-2 ring-[#57bc45]/50 text-lg disabled:opacity-50"
                        >
                          {processingCheckout ? 'Processing...' : '✨ Subscribe Annual'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Features List */}
                <div className="border-t-2 border-[#57bc45]/30 pt-8">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent mb-6 text-center">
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
                      <div key={index} className="flex items-start gap-3 p-4 rounded-xl bg-[#57bc45]/10 border-2 border-[#57bc45]/30 hover:border-[#57bc45]/50 transition-all duration-300">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#57bc45]/30 text-[#57bc45] text-xs mt-0.5 shrink-0 border border-[#57bc45]/40">
                          ✓
                        </span>
                        <span className="text-[#083c09] leading-relaxed">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-center text-sm text-[#083c09]/70 p-6 bg-[#57bc45]/10 rounded-2xl border-2 border-[#57bc45]/30">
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
            className="inline-flex items-center gap-2 text-sm text-[#083c09]/60 hover:text-[#57bc45] transition-colors duration-300"
          >
            <span>←</span> Back to game
          </Link>
        </div>
      </div>
    </div>
  )
}
