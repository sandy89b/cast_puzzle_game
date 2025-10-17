'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AdBanner, SubscriptionUpsellBanner } from '@/components/AdSense'

interface PlayerProfile {
  subscription_tier: string
}

export default function AdTestPage() {
  const [userTier, setUserTier] = useState<'free' | 'plus'>('free')
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const checkUserTier = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profile, error } = await supabase
          .from('player_profiles')
          .select('subscription_tier')
          .eq('user_id', user.id)
          .single() as { data: PlayerProfile | null, error: any }
        
        if (profile && !error) {
          setUserTier((profile.subscription_tier as 'free' | 'plus') || 'free')
        }
      }
      setIsLoaded(true)
    }

    checkUserTier()
  }, [])

  if (!isLoaded) {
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
    <div className="min-h-screen text-amber-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-amber-200 mb-8 text-center">
          Ad Placement Test Page
        </h1>

        <div className="bg-amber-950/30 border-2 border-amber-800/40 rounded-2xl p-6 mb-8">
          <h2 className="text-2xl font-bold text-amber-300 mb-4">
            Current User Status
          </h2>
          <div className="flex items-center gap-4">
            <span className={`px-4 py-2 rounded-lg font-bold ${
              userTier === 'plus' 
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black' 
                : 'bg-amber-800/40 text-amber-300 border-2 border-amber-700/40'
            }`}>
              {userTier === 'plus' ? '⭐ Plus Subscriber' : '🆓 Free User'}
            </span>
            <span className="text-amber-400">
              {userTier === 'plus' ? 'No ads will be shown' : 'Ads will be displayed'}
            </span>
          </div>
        </div>

        {/* Test Ad Placements */}
        <div className="space-y-8">
          <div className="bg-amber-900/20 border-2 border-amber-700/30 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-amber-300 mb-4">Bottom Banner Ad</h3>
            <AdBanner position="bottom" />
          </div>

          <div className="bg-amber-900/20 border-2 border-amber-700/30 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-amber-300 mb-4">In-Content Ad</h3>
            <AdBanner position="in-content" />
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-gradient-to-r from-amber-900/30 to-amber-950/20 border-2 border-amber-700/40 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-amber-300 mb-4">Testing Instructions</h3>
          <div className="space-y-2 text-amber-200">
            <p>• <strong>Free Users:</strong> All ads above should be visible</p>
            <p>• <strong>Plus Subscribers:</strong> No ads should be shown</p>
            <p>• <strong>Ad Blockers:</strong> Ads may not display (this is normal)</p>
            <p>• <strong>Development:</strong> Ads use test slots until you add real AdSense IDs</p>
          </div>
        </div>

        {/* Subscription Upsell Banner */}
        <div className="mt-8">
          <SubscriptionUpsellBanner />
        </div>
      </div>
    </div>
  )
}
