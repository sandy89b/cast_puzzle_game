'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any[]>([])
  const [recentSessions, setRecentSessions] = useState<any[]>([])
  const [topPlayers, setTopPlayers] = useState<any[]>([])
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      // Fetch analytics data
      const [
        { count: totalPuzzles },
        { count: totalUsers },
        { count: totalSessions },
        { count: activeSessions },
        { data: recentSessionsData },
        { data: topPlayersData }
      ] = await Promise.all([
        supabase.from('puzzles').select('*', { count: 'exact', head: true }),
        supabase.from('player_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('game_sessions').select('*', { count: 'exact', head: true }),
        supabase.from('game_sessions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase
          .from('game_sessions')
          .select('*, puzzles(title), player_profiles(user_id)')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('player_profiles')
          .select('user_id, monthly_score, current_streak, subscription_tier')
          .order('monthly_score', { ascending: false })
          .limit(5)
      ])

      const statsData = [
        { label: 'Total Puzzles', value: totalPuzzles || 0, icon: '🎬', color: 'from-blue-500 to-blue-600' },
        { label: 'Total Users', value: totalUsers || 0, icon: '👥', color: 'from-green-500 to-green-600' },
        { label: 'Game Sessions', value: totalSessions || 0, icon: '🎮', color: 'from-purple-500 to-purple-600' },
        { label: 'Active Now', value: activeSessions || 0, icon: '⚡', color: 'from-amber-500 to-amber-600' },
      ]

      setStats(statsData)
      setRecentSessions(recentSessionsData || [])
      setTopPlayers(topPlayersData || [])
      setLoading(false)
    }

    fetchData()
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-amber-100 mb-2">Dashboard</h1>
        <p className="text-amber-300/70">Welcome to Cast Party Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{stat.icon}</span>
              <div className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </div>
            </div>
            <div className="text-amber-200/70 text-sm font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sessions */}
        <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6">
          <h2 className="text-xl font-bold text-amber-200 mb-4 flex items-center gap-2">
            <span>🕐</span>
            Recent Game Sessions
          </h2>
          <div className="space-y-3">
            {recentSessions && recentSessions.length > 0 ? (
              recentSessions.map((session: any) => (
                <div
                  key={session.id}
                  className="bg-black/20 rounded-lg p-4 border border-amber-900/30"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-amber-200 font-medium">
                      {session.puzzles?.title || 'Unknown Puzzle'}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      session.status === 'completed' 
                        ? 'bg-green-600/20 text-green-300' 
                        : 'bg-amber-600/20 text-amber-300'
                    }`}>
                      {session.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-amber-300/60">
                    <span>Score: {session.final_score || 'N/A'}</span>
                    <span>•</span>
                    <span>Time: {session.elapsed_seconds ? `${session.elapsed_seconds}s` : 'N/A'}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-amber-300/60 text-center py-4">No recent sessions</p>
            )}
          </div>
        </div>

        {/* Top Players */}
        <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6">
          <h2 className="text-xl font-bold text-amber-200 mb-4 flex items-center gap-2">
            <span>🏆</span>
            Top Players This Month
          </h2>
          <div className="space-y-3">
            {topPlayers && topPlayers.length > 0 ? (
              topPlayers.map((player: any, index: number) => (
                <div
                  key={player.user_id}
                  className="bg-black/20 rounded-lg p-4 border border-amber-900/30"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                      </span>
                      <div>
                        <div className="text-amber-200 font-medium">
                          Player {player.user_id.slice(0, 8)}
                        </div>
                        <div className="text-xs text-amber-300/60">
                          Streak: {player.current_streak} days
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-amber-300">
                        {player.monthly_score}
                      </div>
                      {player.subscription_tier === 'plus' && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-600/20 text-amber-300">
                          Plus
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-amber-300/60 text-center py-4">No players yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-6">
        <h2 className="text-xl font-bold text-amber-200 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/puzzles/new"
            className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-amber-600/20 to-amber-700/10 border border-amber-500/40 hover:border-amber-400/50 transition-all duration-300"
          >
            <span className="text-2xl">➕</span>
            <div>
              <div className="font-semibold text-amber-200">Add New Puzzle</div>
              <div className="text-xs text-amber-300/60">Create a new movie puzzle</div>
            </div>
          </a>
          <a
            href="/admin/users"
            className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-blue-600/20 to-blue-700/10 border border-blue-500/40 hover:border-blue-400/50 transition-all duration-300"
          >
            <span className="text-2xl">👥</span>
            <div>
              <div className="font-semibold text-amber-200">Manage Users</div>
              <div className="text-xs text-amber-300/60">View and edit user profiles</div>
            </div>
          </a>
          <a
            href="/admin/analytics"
            className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-purple-600/20 to-purple-700/10 border border-purple-500/40 hover:border-purple-400/50 transition-all duration-300"
          >
            <span className="text-2xl">📊</span>
            <div>
              <div className="font-semibold text-amber-200">View Analytics</div>
              <div className="text-xs text-amber-300/60">Detailed game statistics</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  )
}

