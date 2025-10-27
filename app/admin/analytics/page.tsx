'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AdminAnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalPuzzles: 0,
    publishedPuzzles: 0,
    draftPuzzles: 0,
    totalUsers: 0,
    plusUsers: 0,
    totalSessions: 0,
    completedSessions: 0,
    avgScore: 0,
    avgTime: 0,
    completionRate: 0,
    subscriptionRate: 0,
    completedSessionsData: [] as any[]
  })
  const supabase = createClient()

  useEffect(() => {
    const fetchAnalytics = async () => {
      // Fetch analytics data
      const [
        { count: totalPuzzles },
        { count: publishedPuzzles },
        { count: draftPuzzles },
        { count: totalUsers },
        { count: plusUsers },
        { count: totalSessions },
        { count: completedSessions },
        { data: recentSessions }
      ] = await Promise.all([
        supabase.from('puzzles').select('*', { count: 'exact', head: true }),
        supabase.from('puzzles').select('*', { count: 'exact', head: true }).eq('status', 'published'),
        supabase.from('puzzles').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
        supabase.from('player_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('player_profiles').select('*', { count: 'exact', head: true }).eq('subscription_tier', 'plus'),
        supabase.from('game_sessions').select('*', { count: 'exact', head: true }),
        supabase.from('game_sessions').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
        supabase
          .from('game_sessions')
          .select('final_score, elapsed_seconds, status, created_at')
          .order('created_at', { ascending: false })
          .limit(100)
      ])

      // Calculate average score and time
      const completedSessionsData = recentSessions?.filter((s: any) => s.status === 'completed' && s.final_score) || []
      const avgScore = completedSessionsData.length > 0
        ? Math.round(completedSessionsData.reduce((acc: number, s: any) => acc + (s.final_score || 0), 0) / completedSessionsData.length)
        : 0
      const avgTime = completedSessionsData.length > 0
        ? Math.round(completedSessionsData.reduce((acc: number, s: any) => acc + (s.elapsed_seconds || 0), 0) / completedSessionsData.length)
        : 0

      const completionRate = totalSessions ? Math.round((completedSessions! / totalSessions!) * 100) : 0
      const subscriptionRate = totalUsers ? Math.round((plusUsers! / totalUsers!) * 100) : 0

      setStats({
        totalPuzzles: totalPuzzles || 0,
        publishedPuzzles: publishedPuzzles || 0,
        draftPuzzles: draftPuzzles || 0,
        totalUsers: totalUsers || 0,
        plusUsers: plusUsers || 0,
        totalSessions: totalSessions || 0,
        completedSessions: completedSessions || 0,
        avgScore,
        avgTime,
        completionRate,
        subscriptionRate,
        completedSessionsData
      })
      setLoading(false)
    }

    fetchAnalytics()
  }, [supabase])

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

  const { totalPuzzles, publishedPuzzles, draftPuzzles, totalUsers, plusUsers, totalSessions, completedSessions, avgScore, avgTime, completionRate, subscriptionRate, completedSessionsData } = stats

  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-full overflow-x-hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Analytics Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600">Detailed statistics and insights</p>
        </div>

        {/* Puzzle Stats */}
        <div className="w-full">
          <h2 className="text-base sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Puzzle Statistics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-blue-700 p-4 sm:p-6 shadow-lg shadow-blue-800/20 hover:shadow-xl hover:shadow-blue-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="2" />
                  <path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-blue-600">{totalPuzzles || 0}</div>
              <div className="text-xs sm:text-sm text-blue-700 font-medium">Total Puzzles</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20 hover:shadow-xl hover:shadow-green-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">{publishedPuzzles || 0}</div>
              <div className="text-xs sm:text-sm text-green-700 font-medium">Published</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-gray-700 p-4 sm:p-6 shadow-lg shadow-gray-800/20 hover:shadow-xl hover:shadow-gray-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-gray-600">{draftPuzzles || 0}</div>
              <div className="text-xs sm:text-sm text-gray-700 font-medium">Drafts</div>
            </div>
          </div>
        </div>

        {/* User Stats */}
        <div className="w-full">
          <h2 className="text-base sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">User Statistics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-purple-700 p-4 sm:p-6 shadow-lg shadow-purple-800/20 hover:shadow-xl hover:shadow-purple-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-purple-600">{totalUsers || 0}</div>
              <div className="text-xs sm:text-sm text-purple-700 font-medium">Total Users</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20 hover:shadow-xl hover:shadow-green-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">{plusUsers || 0}</div>
              <div className="text-xs sm:text-sm text-green-700 font-medium">Plus Subscribers</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20 hover:shadow-xl hover:shadow-green-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">{subscriptionRate}%</div>
              <div className="text-xs sm:text-sm text-green-700 font-medium">Subscription Rate</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-blue-700 p-4 sm:p-6 shadow-lg shadow-blue-800/20 hover:shadow-xl hover:shadow-blue-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600">${((plusUsers || 0) * 1.99).toFixed(2)}</div>
              <div className="text-xs sm:text-sm text-blue-700 font-medium">Est. MRR</div>
            </div>
          </div>
        </div>

        {/* Game Stats */}
        <div className="w-full">
          <h2 className="text-base sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Game Performance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20 hover:shadow-xl hover:shadow-green-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                  <path d="M22 12A10 10 0 0 0 12 2v10z" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">{totalSessions || 0}</div>
              <div className="text-xs sm:text-sm text-green-700 font-medium">Total Sessions</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20 hover:shadow-xl hover:shadow-green-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">{completedSessions || 0}</div>
              <div className="text-xs sm:text-sm text-green-700 font-medium">Completed</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-blue-700 p-4 sm:p-6 shadow-lg shadow-blue-800/20 hover:shadow-xl hover:shadow-blue-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-blue-600">{completionRate}%</div>
              <div className="text-xs sm:text-sm text-blue-700 font-medium">Completion Rate</div>
            </div>
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-purple-700 p-4 sm:p-6 shadow-lg shadow-purple-800/20 hover:shadow-xl hover:shadow-purple-800/30 transition-all duration-200">
              <div className="mb-1 sm:mb-2">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-purple-600">{avgTime}s</div>
              <div className="text-xs sm:text-sm text-purple-700 font-medium">Avg. Time</div>
            </div>
          </div>
        </div>

        {/* Score Distribution */}
        <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20">
          <h2 className="text-base sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Score Distribution</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
            <div className="text-center p-3 sm:p-4 bg-gradient-to-r from-green-100 to-green-200 rounded-xl sm:rounded-2xl border border-green-700">
              <div className="text-xl sm:text-2xl font-bold text-green-800">{avgScore}</div>
              <div className="text-xs text-gray-700 mt-1 font-medium">Average Score</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gradient-to-r from-green-100 to-green-200 rounded-xl sm:rounded-2xl border border-green-700">
              <div className="text-xl sm:text-2xl font-bold text-green-600">
                {completedSessionsData.filter((s: any) => s.final_score >= 100).length}
              </div>
              <div className="text-xs text-green-700 mt-1 font-medium">100+ Points</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gradient-to-r from-blue-100 to-blue-200 rounded-xl sm:rounded-2xl border border-blue-700">
              <div className="text-xl sm:text-2xl font-bold text-blue-600">
                {completedSessionsData.filter((s: any) => s.final_score >= 90 && s.final_score < 100).length}
              </div>
              <div className="text-xs text-blue-700 mt-1 font-medium">90-99 Points</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-xl sm:rounded-2xl border border-yellow-700">
              <div className="text-xl sm:text-2xl font-bold text-yellow-600">
                {completedSessionsData.filter((s: any) => s.final_score >= 80 && s.final_score < 90).length}
              </div>
              <div className="text-xs text-yellow-700 mt-1 font-medium">80-89 Points</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gradient-to-r from-red-100 to-red-200 rounded-xl sm:rounded-2xl border border-red-700">
              <div className="text-xl sm:text-2xl font-bold text-red-600">
                {completedSessionsData.filter((s: any) => s.final_score < 80).length}
              </div>
              <div className="text-xs text-red-700 mt-1 font-medium">Below 80</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

