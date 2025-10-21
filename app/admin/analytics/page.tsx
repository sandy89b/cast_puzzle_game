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
          <div className="w-16 h-16 border-4 border-[#57bc45]/30 border-t-[#57bc45] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#083c09]">Loading...</p>
        </div>
      </div>
    )
  }

  const { totalPuzzles, publishedPuzzles, draftPuzzles, totalUsers, plusUsers, totalSessions, completedSessions, avgScore, avgTime, completionRate, subscriptionRate, completedSessionsData } = stats

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#083c09] mb-2">Analytics Dashboard</h1>
        <p className="text-[#083c09]/70">Detailed statistics and insights</p>
      </div>

      {/* Puzzle Stats */}
      <div>
        <h2 className="text-xl font-bold text-[#083c09] mb-4">Puzzle Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border-2 border-blue-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">🎬</div>
            <div className="text-3xl font-bold text-blue-600">{totalPuzzles || 0}</div>
            <div className="text-sm text-blue-700/70 font-medium">Total Puzzles</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-green-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">✅</div>
            <div className="text-3xl font-bold text-green-600">{publishedPuzzles || 0}</div>
            <div className="text-sm text-green-700/70 font-medium">Published</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-[#57bc45]/40 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">📝</div>
            <div className="text-3xl font-bold text-[#57bc45]">{draftPuzzles || 0}</div>
            <div className="text-sm text-[#083c09]/70 font-medium">Drafts</div>
          </div>
        </div>
      </div>

      {/* User Stats */}
      <div>
        <h2 className="text-xl font-bold text-[#083c09] mb-4">User Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border-2 border-purple-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">👥</div>
            <div className="text-3xl font-bold text-purple-600">{totalUsers || 0}</div>
            <div className="text-sm text-purple-700/70 font-medium">Total Users</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-[#57bc45]/40 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">⭐</div>
            <div className="text-3xl font-bold text-[#57bc45]">{plusUsers || 0}</div>
            <div className="text-sm text-[#083c09]/70 font-medium">Plus Subscribers</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-green-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">📊</div>
            <div className="text-3xl font-bold text-green-600">{subscriptionRate}%</div>
            <div className="text-sm text-green-700/70 font-medium">Subscription Rate</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-blue-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">💰</div>
            <div className="text-3xl font-bold text-blue-600">${((plusUsers || 0) * 1.99).toFixed(2)}</div>
            <div className="text-sm text-blue-700/70 font-medium">Est. MRR</div>
          </div>
        </div>
      </div>

      {/* Game Stats */}
      <div>
        <h2 className="text-xl font-bold text-[#083c09] mb-4">Game Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border-2 border-[#57bc45]/40 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">🎮</div>
            <div className="text-3xl font-bold text-[#57bc45]">{totalSessions || 0}</div>
            <div className="text-sm text-[#083c09]/70 font-medium">Total Sessions</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-green-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">✓</div>
            <div className="text-3xl font-bold text-green-600">{completedSessions || 0}</div>
            <div className="text-sm text-green-700/70 font-medium">Completed</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-blue-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">📈</div>
            <div className="text-3xl font-bold text-blue-600">{completionRate}%</div>
            <div className="text-sm text-blue-700/70 font-medium">Completion Rate</div>
          </div>
          <div className="bg-white rounded-2xl border-2 border-purple-300 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-3xl mb-2">⏱️</div>
            <div className="text-3xl font-bold text-purple-600">{avgTime}s</div>
            <div className="text-sm text-purple-700/70 font-medium">Avg. Time</div>
          </div>
        </div>
      </div>

      {/* Score Distribution */}
      <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 p-6 shadow-lg">
        <h2 className="text-xl font-bold text-[#083c09] mb-6">Score Distribution</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-4 bg-[#57bc45]/10 rounded-lg border-2 border-[#57bc45]/30">
            <div className="text-2xl font-bold text-[#57bc45]">{avgScore}</div>
            <div className="text-xs text-[#083c09]/70 mt-1 font-medium">Average Score</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg border-2 border-green-300">
            <div className="text-2xl font-bold text-green-600">
              {completedSessionsData.filter((s: any) => s.final_score >= 100).length}
            </div>
            <div className="text-xs text-green-700/70 mt-1 font-medium">100+ Points</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-300">
            <div className="text-2xl font-bold text-blue-600">
              {completedSessionsData.filter((s: any) => s.final_score >= 90 && s.final_score < 100).length}
            </div>
            <div className="text-xs text-blue-700/70 mt-1 font-medium">90-99 Points</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg border-2 border-yellow-300">
            <div className="text-2xl font-bold text-yellow-600">
              {completedSessionsData.filter((s: any) => s.final_score >= 80 && s.final_score < 90).length}
            </div>
            <div className="text-xs text-yellow-700/70 mt-1 font-medium">80-89 Points</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg border-2 border-red-300">
            <div className="text-2xl font-bold text-red-600">
              {completedSessionsData.filter((s: any) => s.final_score < 80).length}
            </div>
            <div className="text-xs text-red-700/70 mt-1 font-medium">Below 80</div>
          </div>
        </div>
      </div>
    </div>
  )
}

