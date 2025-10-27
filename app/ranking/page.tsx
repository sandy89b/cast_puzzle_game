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
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-4">
            🏆 Top Players
          </h1>
          <p className="text-gray-600 text-sm sm:text-base lg:text-lg px-4">
            Monthly leaderboard - compete with the best puzzle solvers
          </p>
        </div>

        <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-10 backdrop-blur-sm shadow-2xl shadow-green-800/20">
          <div className="absolute top-0 right-0 w-48 h-48 bg-green-50 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-yellow-100/50 rounded-full blur-3xl" />
          
          <div className="relative">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-green-700 via-green-800 to-green-700 bg-clip-text text-transparent">
                Monthly Rankings
              </h2>
              <div className="text-xs sm:text-sm text-gray-800/70 font-bold">
                Top {leaderboard.length} players
              </div>
            </div>

            {/* Top 3 Podium */}
            {leaderboard.length >= 3 && (
              <div className="mb-12 pt-8">
                <div className="flex items-end justify-center gap-3 sm:gap-6 mb-8 px-2">
                  {/* 2nd Place */}
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="flex-1 max-w-[180px] sm:max-w-[200px]"
                  >
                    <div className={`relative bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-2xl border-2 ${
                      leaderboard[1]?.isCurrentUser ? 'border-green-800 ring-4 ring-green-200' : 'border-slate-300'
                    }`}>
                      {/* Glow effect */}
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-200/50 to-transparent rounded-2xl sm:rounded-3xl" />
                      
                      {/* Medal on top */}
                      <div className="absolute -top-10 sm:-top-12 left-1/2 transform -translate-x-1/2 z-10">
                        <div className="relative">
                          <div className="absolute inset-0 bg-slate-400 rounded-full blur-xl opacity-60" />
                          <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 rounded-full flex items-center justify-center shadow-2xl border-4 border-white ring-2 ring-slate-300">
                            <span className="text-3xl sm:text-4xl drop-shadow-lg">🥈</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="relative pt-8 sm:pt-10 pb-2 text-center">
                        <div className="text-xl sm:text-2xl font-black text-slate-700 mb-1 drop-shadow">2nd</div>
                        <h3 className="font-bold text-xs sm:text-sm text-gray-800 mb-1 truncate px-1">
                          {leaderboard[1]?.name}
                        </h3>
                        {leaderboard[1]?.subscriptionTier === 'plus' && (
                          <span className="inline-block text-[10px] sm:text-xs px-2 py-0.5 bg-gradient-to-r from-yellow-300 to-yellow-400 text-yellow-900 rounded-full font-bold mb-2 shadow-md">
                            ⭐ Plus
                          </span>
                        )}
                        <div className="text-2xl sm:text-3xl font-black bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800 bg-clip-text text-transparent mb-1 drop-shadow-sm">
                          {leaderboard[1]?.score.toLocaleString()}
                        </div>
                        <div className="text-[10px] sm:text-xs text-slate-600">
                          🔥 {leaderboard[1]?.streak} days
                        </div>
                      </div>
                    </div>
                    {/* Podium Base with 3D effect */}
                    <div className="relative mt-1">
                      <div className="absolute inset-0 bg-slate-500 rounded-b-xl sm:rounded-b-2xl blur-md opacity-40" />
                      <div className="relative h-20 sm:h-24 bg-gradient-to-b from-slate-300 via-slate-400 to-slate-500 rounded-b-xl sm:rounded-b-2xl border-2 border-t-0 border-slate-400 flex items-center justify-center shadow-xl overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                        <div className="absolute top-0 left-0 right-0 h-1 bg-slate-500/50" />
                        <span className="relative text-4xl sm:text-5xl font-black text-slate-600 drop-shadow-md">2</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* 1st Place - Taller */}
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="flex-1 max-w-[200px] sm:max-w-[240px]"
                  >
                    <div className={`relative bg-gradient-to-br from-yellow-100 via-yellow-200 to-yellow-300 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl border-2 ${
                      leaderboard[0]?.isCurrentUser ? 'border-green-800 ring-4 ring-green-200' : 'border-yellow-400'
                    }`}>
                      {/* Radiant glow */}
                      <div className="absolute inset-0 bg-gradient-to-br from-yellow-100/80 via-yellow-200/40 to-transparent rounded-2xl sm:rounded-3xl" />
                      <div className="absolute -inset-4 bg-yellow-200/30 rounded-3xl blur-2xl" />
                      
                      {/* Crown on top */}
                      <div className="absolute -top-12 sm:-top-16 left-1/2 transform -translate-x-1/2 z-10">
                        <div className="relative">
                          <div className="absolute inset-0 bg-yellow-400 rounded-full blur-2xl opacity-70 animate-pulse" />
                          <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-yellow-200 via-yellow-300 to-yellow-500 rounded-full flex items-center justify-center shadow-2xl border-4 sm:border-[6px] border-white ring-2 ring-yellow-400 animate-pulse">
                            <span className="text-4xl sm:text-5xl drop-shadow-lg">👑</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Sparkles */}
                      <div className="absolute -top-4 -left-4 text-3xl sm:text-4xl animate-bounce drop-shadow-lg">✨</div>
                      <div className="absolute -top-4 -right-4 text-3xl sm:text-4xl animate-bounce drop-shadow-lg" style={{ animationDelay: '0.2s' }}>✨</div>
                      <div className="absolute top-6 -left-6 text-2xl sm:text-3xl animate-bounce drop-shadow-lg" style={{ animationDelay: '0.4s' }}>⭐</div>
                      <div className="absolute top-6 -right-6 text-2xl sm:text-3xl animate-bounce drop-shadow-lg" style={{ animationDelay: '0.6s' }}>⭐</div>
                      
                      <div className="relative pt-10 sm:pt-14 pb-2 text-center">
                        <div className="text-2xl sm:text-4xl font-black text-yellow-800 mb-2 drop-shadow-md">1st</div>
                        <h3 className="font-bold text-sm sm:text-base text-gray-800 mb-2 truncate px-1">
                          {leaderboard[0]?.name}
                        </h3>
                        {leaderboard[0]?.subscriptionTier === 'plus' && (
                          <span className="inline-block text-xs sm:text-sm px-3 py-1 bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 text-yellow-900 rounded-full font-bold mb-2 shadow-lg border border-yellow-500">
                            ⭐ Plus
                          </span>
                        )}
                        <div className="text-3xl sm:text-4xl font-black bg-gradient-to-br from-yellow-600 via-yellow-700 to-yellow-800 bg-clip-text text-transparent mb-2 drop-shadow-sm">
                          {leaderboard[0]?.score.toLocaleString()}
                        </div>
                        <div className="text-xs sm:text-sm text-yellow-800 font-semibold">
                          🔥 {leaderboard[0]?.streak} days
                        </div>
                      </div>
                    </div>
                    {/* Podium Base with 3D effect */}
                    <div className="relative mt-1">
                      <div className="absolute inset-0 bg-yellow-600 rounded-b-xl sm:rounded-b-2xl blur-lg opacity-50" />
                      <div className="relative h-32 sm:h-40 bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-600 rounded-b-xl sm:rounded-b-2xl border-2 border-t-0 border-yellow-500 flex items-center justify-center shadow-2xl overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-200/40 to-transparent" />
                        <div className="absolute inset-0 bg-gradient-to-t from-yellow-700/20 to-transparent" />
                        <div className="absolute top-0 left-0 right-0 h-1 bg-yellow-600/50" />
                        <span className="relative text-5xl sm:text-7xl font-black text-yellow-700 drop-shadow-lg">1</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* 3rd Place */}
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="flex-1 max-w-[180px] sm:max-w-[200px]"
                  >
                    <div className={`relative bg-gradient-to-br from-orange-100 via-orange-200 to-orange-300 rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-2xl border-2 ${
                      leaderboard[2]?.isCurrentUser ? 'border-green-800 ring-4 ring-green-200' : 'border-orange-300'
                    }`}>
                      {/* Glow effect */}
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-200/50 to-transparent rounded-2xl sm:rounded-3xl" />
                      
                      {/* Medal on top */}
                      <div className="absolute -top-10 sm:-top-12 left-1/2 transform -translate-x-1/2 z-10">
                        <div className="relative">
                          <div className="absolute inset-0 bg-orange-400 rounded-full blur-xl opacity-60" />
                          <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-orange-200 via-orange-300 to-orange-500 rounded-full flex items-center justify-center shadow-2xl border-4 border-white ring-2 ring-orange-300">
                            <span className="text-3xl sm:text-4xl drop-shadow-lg">🥉</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="relative pt-8 sm:pt-10 pb-2 text-center">
                        <div className="text-xl sm:text-2xl font-black text-orange-800 mb-1 drop-shadow">3rd</div>
                        <h3 className="font-bold text-xs sm:text-sm text-gray-800 mb-1 truncate px-1">
                          {leaderboard[2]?.name}
                        </h3>
                        {leaderboard[2]?.subscriptionTier === 'plus' && (
                          <span className="inline-block text-[10px] sm:text-xs px-2 py-0.5 bg-gradient-to-r from-yellow-300 to-yellow-400 text-yellow-900 rounded-full font-bold mb-2 shadow-md">
                            ⭐ Plus
                          </span>
                        )}
                        <div className="text-2xl sm:text-3xl font-black bg-gradient-to-br from-orange-600 via-orange-700 to-orange-800 bg-clip-text text-transparent mb-1 drop-shadow-sm">
                          {leaderboard[2]?.score.toLocaleString()}
                        </div>
                        <div className="text-[10px] sm:text-xs text-orange-700">
                          🔥 {leaderboard[2]?.streak} days
                        </div>
                      </div>
                    </div>
                    {/* Podium Base with 3D effect */}
                    <div className="relative mt-1">
                      <div className="absolute inset-0 bg-orange-500 rounded-b-xl sm:rounded-b-2xl blur-md opacity-40" />
                      <div className="relative h-16 sm:h-20 bg-gradient-to-b from-orange-300 via-orange-400 to-orange-500 rounded-b-xl sm:rounded-b-2xl border-2 border-t-0 border-orange-400 flex items-center justify-center shadow-xl overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                        <div className="absolute top-0 left-0 right-0 h-1 bg-orange-600/50" />
                        <span className="relative text-4xl sm:text-5xl font-black text-orange-700 drop-shadow-md">3</span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            )}

            {/* Rest of Leaderboard */}
            {leaderboard.length > 3 && (
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4 px-2">Other Top Players</h3>
                <div className="space-y-3">
                  {leaderboard.slice(3).map((player, index) => (
                    <motion.div
                      key={player.id}
                      className={`relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-6 transition-all duration-300 ${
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
                      
                      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                          {/* Position */}
                          <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl font-bold text-base sm:text-lg flex-shrink-0 bg-green-100 text-gray-800 border-1 border-green-800/40">
                            {index + 4}
                          </div>

                          {/* Player Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="text-base sm:text-lg font-bold truncate text-gray-800">
                                {player.name}
                              </h3>
                              {player.subscriptionTier === 'plus' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold bg-yellow-400 text-gray-800 rounded-full shadow-lg flex-shrink-0">
                                  ⭐ Plus
                                </span>
                              )}
                              {player.isCurrentUser && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold bg-gradient-to-r from-green-700 to-green-800 text-white rounded-full shadow-lg flex-shrink-0">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs sm:text-sm text-gray-800/70">
                              <span className="whitespace-nowrap">🔥 {player.streak} day streak</span>
                              <span className="whitespace-nowrap">🏆 Best: {player.longestStreak} days</span>
                            </div>
                          </div>
                        </div>

                        {/* Score */}
                        <div className="text-left sm:text-right w-full sm:w-auto flex items-center justify-between sm:block">
                          <div className="text-xl sm:text-2xl font-bold text-green-800">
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
              </div>
            )}

            {/* Footer */}
            <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t-2 border-green-700">
              <div className="text-center text-xs sm:text-sm text-gray-800/70 px-4">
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
