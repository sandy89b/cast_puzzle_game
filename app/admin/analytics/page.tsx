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
      <div className="min-h-screen text-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-amber-300">Loading...</p>
        </div>
      </div>
    )
  }

  const { totalPuzzles, publishedPuzzles, draftPuzzles, totalUsers, plusUsers, totalSessions, completedSessions, avgScore, avgTime, completionRate, subscriptionRate, completedSessionsData } = stats

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-amber-100 mb-2">Analytics Dashboard</h1>
        <p className="text-amber-300/70">Detailed statistics and insights</p>
      </div>

      {/* Puzzle Stats */}
      <div>
        <h2 className="text-xl font-bold text-amber-200 mb-4">Puzzle Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-950/30 to-blue-950/10 rounded-2xl border-2 border-blue-900/40 p-6">
            <div className="text-3xl mb-2">🎬</div>
            <div className="text-3xl font-bold text-blue-300">{totalPuzzles || 0}</div>
            <div className="text-sm text-blue-200/70">Total Puzzles</div>
          </div>
          <div className="bg-gradient-to-br from-green-950/30 to-green-950/10 rounded-2xl border-2 border-green-900/40 p-6">
            <div className="text-3xl mb-2">✅</div>
            <div className="text-3xl font-bold text-green-300">{publishedPuzzles || 0}</div>
            <div className="text-sm text-green-200/70">Published</div>
          </div>
          <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6">
            <div className="text-3xl mb-2">📝</div>
            <div className="text-3xl font-bold text-amber-300">{draftPuzzles || 0}</div>
            <div className="text-sm text-amber-200/70">Drafts</div>
          </div>
        </div>
      </div>

      {/* User Stats */}
      <div>
        <h2 className="text-xl font-bold text-amber-200 mb-4">User Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-purple-950/30 to-purple-950/10 rounded-2xl border-2 border-purple-900/40 p-6">
            <div className="text-3xl mb-2">👥</div>
            <div className="text-3xl font-bold text-purple-300">{totalUsers || 0}</div>
            <div className="text-sm text-purple-200/70">Total Users</div>
          </div>
          <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6">
            <div className="text-3xl mb-2">⭐</div>
            <div className="text-3xl font-bold text-amber-300">{plusUsers || 0}</div>
            <div className="text-sm text-amber-200/70">Plus Subscribers</div>
          </div>
          <div className="bg-gradient-to-br from-green-950/30 to-green-950/10 rounded-2xl border-2 border-green-900/40 p-6">
            <div className="text-3xl mb-2">📊</div>
            <div className="text-3xl font-bold text-green-300">{subscriptionRate}%</div>
            <div className="text-sm text-green-200/70">Subscription Rate</div>
          </div>
          <div className="bg-gradient-to-br from-blue-950/30 to-blue-950/10 rounded-2xl border-2 border-blue-900/40 p-6">
            <div className="text-3xl mb-2">💰</div>
            <div className="text-3xl font-bold text-blue-300">${((plusUsers || 0) * 1.99).toFixed(2)}</div>
            <div className="text-sm text-blue-200/70">Est. MRR</div>
          </div>
        </div>
      </div>

      {/* Game Stats */}
      <div>
        <h2 className="text-xl font-bold text-amber-200 mb-4">Game Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6">
            <div className="text-3xl mb-2">🎮</div>
            <div className="text-3xl font-bold text-amber-300">{totalSessions || 0}</div>
            <div className="text-sm text-amber-200/70">Total Sessions</div>
          </div>
          <div className="bg-gradient-to-br from-green-950/30 to-green-950/10 rounded-2xl border-2 border-green-900/40 p-6">
            <div className="text-3xl mb-2">✓</div>
            <div className="text-3xl font-bold text-green-300">{completedSessions || 0}</div>
            <div className="text-sm text-green-200/70">Completed</div>
          </div>
          <div className="bg-gradient-to-br from-blue-950/30 to-blue-950/10 rounded-2xl border-2 border-blue-900/40 p-6">
            <div className="text-3xl mb-2">📈</div>
            <div className="text-3xl font-bold text-blue-300">{completionRate}%</div>
            <div className="text-sm text-blue-200/70">Completion Rate</div>
          </div>
          <div className="bg-gradient-to-br from-purple-950/30 to-purple-950/10 rounded-2xl border-2 border-purple-900/40 p-6">
            <div className="text-3xl mb-2">⏱️</div>
            <div className="text-3xl font-bold text-purple-300">{avgTime}s</div>
            <div className="text-sm text-purple-200/70">Avg. Time</div>
          </div>
        </div>
      </div>

      {/* Score Distribution */}
      <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6">
        <h2 className="text-xl font-bold text-amber-200 mb-6">Score Distribution</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-4 bg-black/20 rounded-lg border border-amber-900/30">
            <div className="text-2xl font-bold text-amber-300">{avgScore}</div>
            <div className="text-xs text-amber-200/70 mt-1">Average Score</div>
          </div>
          <div className="text-center p-4 bg-black/20 rounded-lg border border-amber-900/30">
            <div className="text-2xl font-bold text-green-300">
              {completedSessionsData.filter((s: any) => s.final_score >= 100).length}
            </div>
            <div className="text-xs text-amber-200/70 mt-1">100+ Points</div>
          </div>
          <div className="text-center p-4 bg-black/20 rounded-lg border border-amber-900/30">
            <div className="text-2xl font-bold text-blue-300">
              {completedSessionsData.filter((s: any) => s.final_score >= 90 && s.final_score < 100).length}
            </div>
            <div className="text-xs text-amber-200/70 mt-1">90-99 Points</div>
          </div>
          <div className="text-center p-4 bg-black/20 rounded-lg border border-amber-900/30">
            <div className="text-2xl font-bold text-amber-300">
              {completedSessionsData.filter((s: any) => s.final_score >= 80 && s.final_score < 90).length}
            </div>
            <div className="text-xs text-amber-200/70 mt-1">80-89 Points</div>
          </div>
          <div className="text-center p-4 bg-black/20 rounded-lg border border-amber-900/30">
            <div className="text-2xl font-bold text-red-300">
              {completedSessionsData.filter((s: any) => s.final_score < 80).length}
            </div>
            <div className="text-xs text-amber-200/70 mt-1">Below 80</div>
          </div>
        </div>
      </div>
    </div>
  )
}

