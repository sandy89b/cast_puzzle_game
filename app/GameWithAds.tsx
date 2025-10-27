'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import DailyGame from './DailyGame'
import { AfterPuzzleAd, StickyFooterAd } from '@/components/AdSense'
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
    <div className="min-h-screen pb-16 sm:pb-20">
      {/* Main Game Component */}
      <DailyGame
        puzzle={puzzle}
        profile={profile}
        leaderboard={leaderboard}
        isAuthenticated={isAuthenticated}
        onGameComplete={handleGameComplete}
      />

      {/* After Puzzle Ad - Clean placement below puzzle after completion */}
      {shouldShowAds && showPostGameAd && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <AfterPuzzleAd showCTA={true} />
        </div>
      )}

      {/* Sticky Footer Ad - Minimal, dismissible banner at bottom */}
      <StickyFooterAd />
    </div>
  )
}
