'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { AdBanner } from '@/components/AdSense'

interface PlayerProfile {
  subscription_tier: string
}

interface LeaderboardEntry {
  id: string
  name: string
  score: number
  streak: number
  longestStreak: number
  position: number
  subscriptionTier: string
  isCurrentUser: boolean
}

export default function RankingPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [userTier, setUserTier] = useState<'free' | 'plus'>('free')
  const supabase = createClient()

  useEffect(() => {
    const getLeaderboardData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      // Get user tier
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
      
      // Get leaderboard data
      const { data: leaderboardData } = await supabase
        .from('player_profiles')
        .select('id, monthly_score, current_streak, longest_streak, subscription_tier, user_id')
        .order('monthly_score', { ascending: false })
        .order('id', { ascending: true })
        .limit(50)

      // Get user names for leaderboard (simplified version)
      const leaderboardWithNames = (leaderboardData || []).map((entry: any, index: number) => ({
        id: entry.id.toString(),
        name: `Player ${entry.id}`,
        score: entry.monthly_score,
        streak: entry.current_streak,
        longestStreak: entry.longest_streak,
        position: index + 1,
        subscriptionTier: entry.subscription_tier,
        isCurrentUser: user ? entry.user_id === user.id : false,
      }))

      setLeaderboard(leaderboardWithNames)
      setLoading(false)
    }

    getLeaderboardData()
  }, [supabase])

  if (loading) {
    return (
      <div className="min-h-screen text-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-amber-300">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  const shouldShowAds = userTier === 'free'

  return (
    <div className="min-h-screen text-amber-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-4">
            🏆 Top Players
          </h1>
          <p className="text-amber-200/70 text-lg">
            Monthly leaderboard - compete with the best puzzle solvers
          </p>
        </div>

        <div className="relative overflow-hidden bg-gradient-to-br from-amber-900/30 via-amber-950/20 to-black/40 border-2 border-amber-700/40 rounded-3xl p-8 sm:p-10 backdrop-blur-sm shadow-2xl shadow-amber-900/20">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-600/15 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-amber-700/10 rounded-full blur-3xl" />
          
          <div className="relative">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
                Monthly Rankings
              </h2>
              <div className="text-sm text-amber-300/70">
                Top {leaderboard.length} players
              </div>
            </div>

            {/* Leaderboard */}
            <div className="space-y-3">
              {leaderboard.map((player, index) => (
                <motion.div
                  key={player.id}
                  className={`relative overflow-hidden rounded-2xl p-6 transition-all duration-300 ${
                    player.isCurrentUser
                      ? 'bg-gradient-to-r from-amber-600/30 via-amber-700/20 to-amber-800/10 border-2 border-amber-500/50 shadow-lg shadow-amber-600/20'
                      : 'bg-amber-950/20 border-2 border-amber-900/30 hover:border-amber-800/50 hover:bg-amber-950/30'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                >
                  {player.isCurrentUser && (
                    <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/15 rounded-full blur-2xl" />
                  )}
                  
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* Position */}
                      <div className={`flex items-center justify-center w-12 h-12 rounded-xl font-bold text-lg ${
                        index === 0
                          ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-black shadow-lg shadow-yellow-500/30'
                          : index === 1
                          ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-black shadow-lg shadow-gray-400/30'
                          : index === 2
                          ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-amber-100 shadow-lg shadow-amber-600/30'
                          : 'bg-amber-800/40 text-amber-300 border-2 border-amber-700/40'
                      }`}>
                        {index < 3 ? (
                          <span className="text-2xl">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                          </span>
                        ) : (
                          index + 1
                        )}
                      </div>

                      {/* Player Info */}
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className={`text-lg font-bold ${
                            player.isCurrentUser ? 'text-amber-200' : 'text-amber-100'
                          }`}>
                            {player.name}
                          </h3>
                          {player.subscriptionTier === 'plus' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold bg-gradient-to-r from-amber-400 to-amber-500 text-black rounded-full shadow-lg">
                              ⭐ Plus
                            </span>
                          )}
                          {player.isCurrentUser && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-amber-100 rounded-full shadow-lg">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-amber-300/70">
                          <span>🔥 {player.streak} day streak</span>
                          <span>🏆 Best: {player.longestStreak} days</span>
                        </div>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${
                        player.isCurrentUser ? 'text-amber-300' : 'text-amber-200'
                      }`}>
                        {player.score.toLocaleString()}
                      </div>
                      <div className="text-xs text-amber-400 uppercase tracking-wider">
                        Monthly Score
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t-2 border-amber-800/40">
              <div className="text-center text-sm text-amber-300/70">
                <p className="mb-2">💡 <strong>Tip:</strong> Play daily puzzles to climb the leaderboard!</p>
                <p>Monthly scores reset at the beginning of each month.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer ad placement */}
        {shouldShowAds && (
          <div className="mt-8 pt-8 border-t border-amber-800/30">
            <AdBanner position="bottom" className="mb-4" />
          </div>
        )}

        <div className="mt-8 text-center">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-amber-400/60 hover:text-amber-300 transition-colors duration-300"
          >
            <span>←</span> Back to game
          </Link>
        </div>
      </div>
    </div>
  )
}
