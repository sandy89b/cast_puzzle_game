'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import DailyGame from './DailyGame'
import { AdBanner, AdPlacement } from '@/components/AdSense'
import { AD_PLACEMENT_STRATEGY } from '@/lib/utils/adConfig'

interface PlayerProfile {
  subscription_tier: string
}

interface GameWithAdsProps {
  puzzle: any
  profile: any
  leaderboard: any[]
  isAuthenticated: boolean
}

export default function GameWithAds({ puzzle, profile, leaderboard, isAuthenticated }: GameWithAdsProps) {
  const [userTier, setUserTier] = useState<'free' | 'plus'>('free')
  const [gameCompleted, setGameCompleted] = useState(false)
  const [showPostGameAd, setShowPostGameAd] = useState(false)

  useEffect(() => {
    const checkUserTier = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profileData, error } = await supabase
          .from('player_profiles')
          .select('subscription_tier')
          .eq('user_id', user.id)
          .single() as { data: PlayerProfile | null, error: any }
        
        if (profileData && !error) {
          setUserTier((profileData.subscription_tier as 'free' | 'plus') || 'free')
        }
      }
    }

    checkUserTier()
  }, [])

  const handleGameComplete = () => {
    setGameCompleted(true)
    
    // Show post-game ad for free users after a delay
    if (userTier === 'free') {
      setTimeout(() => setShowPostGameAd(true), 2000)
    }
  }

  const shouldShowAds = userTier === 'free' && AD_PLACEMENT_STRATEGY.HOME.maxAds > 0

  return (
    <div className="min-h-screen">
      {/* Main Game Component */}
      <DailyGame
        puzzle={puzzle}
        profile={profile}
        leaderboard={leaderboard}
        isAuthenticated={isAuthenticated}
        onGameComplete={handleGameComplete}
      />

      {/* Ad below puzzle - only for free users after completion */}
      {shouldShowAds && showPostGameAd && (
        <div className="mt-8">
          <AdBanner 
            position="bottom" 
            className="mb-4" 
          />
          
          {/* Subscription CTA after ad */}
          <div className="text-center p-6 bg-white border-2 border-[#57bc45]/30 rounded-2xl mx-4 shadow-lg">
            <h3 className="text-[#083c09] font-bold text-lg mb-2">
              🎉 Great job! Ready for more?
            </h3>
            <p className="text-[#083c09]/70 text-sm mb-4">
              Go ad-free and unlock the full archive with Cast Party Plus!
            </p>
            <button
              onClick={() => window.location.href = '/subscription'}
              className="bg-gradient-to-r from-[#57bc45] to-[#6fd854] hover:from-[#6fd854] hover:to-[#57bc45] text-white font-bold px-6 py-2 rounded-xl transition-all duration-300 shadow-lg shadow-[#57bc45]/30"
            >
              ✨ Upgrade to Plus
            </button>
          </div>
        </div>
      )}

      {/* Footer ad placement - always show for free users */}
      {shouldShowAds && (
        <div className="mt-8 pt-8 border-t border-amber-800/30">
          <AdBanner 
            position="bottom" 
            className="mb-4" 
          />
        </div>
      )}
    </div>
  )
}
