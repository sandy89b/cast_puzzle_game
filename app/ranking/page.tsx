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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-700/30 border-t-green-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  const shouldShowAds = userTier === 'free'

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
            🏆 Top Players
          </h1>
          <p className="text-gray-600 text-lg">
            Monthly leaderboard - compete with the best puzzle solvers
          </p>
        </div>

        <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-3xl p-8 sm:p-10 backdrop-blur-sm shadow-2xl shadow-green-800/20">
          <div className="absolute top-0 right-0 w-48 h-48 bg-green-50 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-yellow-100/50 rounded-full blur-3xl" />
          
          <div className="relative">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-green-700 via-green-800 to-green-700 bg-clip-text text-transparent">
                Monthly Rankings
              </h2>
              <div className="text-sm text-gray-800/70 font-bold">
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
                      ? 'bg-gradient-to-r from-green-50 to-green-100 border-1 border-green-800 shadow-lg shadow-green-800/20'
                      : 'bg-white border-1 border-green-700 hover:border-green-800/50 hover:bg-green-50'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                >
                  {player.isCurrentUser && (
                    <div className="absolute top-0 right-0 w-20 h-20 bg-green-100 rounded-full blur-2xl" />
                  )}
                  
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* Position */}
                      <div className={`flex items-center justify-center w-12 h-12 rounded-xl font-bold text-lg ${
                        index === 0
                          ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-800 shadow-lg shadow-yellow-500/30'
                          : index === 1
                          ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800 shadow-lg shadow-gray-400/30'
                          : index === 2
                          ? 'bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg shadow-green-800/30'
                          : 'bg-green-100 text-gray-800 border-1 border-green-800/40'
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
                            player.isCurrentUser ? 'text-gray-800' : 'text-gray-800'
                          }`}>
                            {player.name}
                          </h3>
                          {player.subscriptionTier === 'plus' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold bg-yellow-400 text-gray-800 rounded-full shadow-lg">
                              ⭐ Plus
                            </span>
                          )}
                          {player.isCurrentUser && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold bg-gradient-to-r from-green-700 to-green-800 text-white rounded-full shadow-lg">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-800/70">
                          <span>🔥 {player.streak} day streak</span>
                          <span>🏆 Best: {player.longestStreak} days</span>
                        </div>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${
                        player.isCurrentUser ? 'text-green-800' : 'text-green-800'
                      }`}>
                        {player.score.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-800/60 uppercase tracking-wider">
                        Monthly Score
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t-2 border-green-700">
              <div className="text-center text-sm text-gray-800/70">
                <p className="mb-2">💡 <strong className="text-gray-800">Tip:</strong> Play daily puzzles to climb the leaderboard!</p>
                <p>Monthly scores reset at the beginning of each month.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer ad placement */}
        {shouldShowAds && (
          <div className="mt-8 pt-8 border-t border-green-700">
            <AdBanner position="bottom" className="mb-4" />
          </div>
        )}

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
