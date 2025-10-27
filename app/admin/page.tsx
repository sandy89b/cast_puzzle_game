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
        { 
          label: 'Total Puzzles', 
          value: totalPuzzles || 0, 
          icon: (
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="2" y="2" width="20" height="20" rx="2" />
              <path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5" />
            </svg>
          ), 
          color: 'from-blue-500 to-blue-600',
          iconColor: 'text-blue-500'
        },
        { 
          label: 'Total Users', 
          value: totalUsers || 0, 
          icon: (
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          ), 
          color: 'from-green-500 to-green-600',
          iconColor: 'text-green-500'
        },
        { 
          label: 'Game Sessions', 
          value: totalSessions || 0, 
          icon: (
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="6" y="4" width="12" height="13" rx="2" />
              <path d="M9 17v4M15 17v4M7 21h10M12 4v3" />
              <circle cx="9" cy="10" r="1" fill="currentColor" />
              <circle cx="15" cy="10" r="1" fill="currentColor" />
            </svg>
          ), 
          color: 'from-purple-500 to-purple-600',
          iconColor: 'text-purple-500'
        },
        { 
          label: 'Active Now', 
          value: activeSessions || 0, 
          icon: (
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          ), 
          color: 'from-amber-500 to-amber-600',
          iconColor: 'text-amber-500'
        },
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-700/30 border-t-green-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden from-gray-50 via-white to-gray-100">
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-full overflow-x-hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600">Welcome to Cast Party Admin Panel</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20 hover:shadow-xl hover:shadow-green-800/30 transition-all duration-200"
            >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="flex-shrink-0">
                {stat.icon}
              </div>
              <div className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </div>
            </div>
              <div className="text-gray-800 text-xs sm:text-sm font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 w-full">
          {/* Recent Sessions */}
          <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20">
            <h2 className="text-base sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-800 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span className="truncate">Recent Game Sessions</span>
            </h2>
            <div className="space-y-2 sm:space-y-3">
              {recentSessions && recentSessions.length > 0 ? (
                recentSessions.map((session: any) => (
                  <div
                    key={session.id}
                    className="w-full bg-gradient-to-r from-green-50 to-green-100 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-green-700 hover:border-green-800 transition-all duration-200"
                  >
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <span className="text-gray-800 font-medium text-sm sm:text-base break-words flex-1 min-w-0">
                        {session.puzzles?.title || 'Unknown Puzzle'}
                      </span>
                      <span className={`text-xs px-2 sm:px-3 py-1 rounded-full font-medium whitespace-nowrap flex-shrink-0 ${
                        session.status === 'completed' 
                          ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-700' 
                          : 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-700'
                      }`}>
                        {session.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 flex-wrap">
                      <span>Score: {session.final_score || 'N/A'}</span>
                      <span>•</span>
                      <span>Time: {session.elapsed_seconds ? `${session.elapsed_seconds}s` : 'N/A'}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4 text-sm">No recent sessions</p>
              )}
            </div>
          </div>

          {/* Top Players */}
          <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20">
            <h2 className="text-base sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-800 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              <span className="truncate">Top Players This Month</span>
            </h2>
            <div className="space-y-2 sm:space-y-3">
              {topPlayers && topPlayers.length > 0 ? (
                topPlayers.map((player: any, index: number) => (
                  <div
                    key={player.user_id}
                    className="w-full bg-gradient-to-r from-green-50 to-green-100 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-green-700 hover:border-green-800 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                        <span className="text-xl sm:text-2xl flex-shrink-0">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-gray-800 font-medium text-sm sm:text-base truncate">
                            Player {player.user_id.slice(0, 8)}
                          </div>
                          <div className="text-xs text-gray-600">
                            Streak: {player.current_streak} days
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-base sm:text-lg font-bold text-green-800">
                          {player.monthly_score}
                        </div>
                        {player.subscription_tier === 'plus' && (
                          <span className="text-xs px-2 sm:px-3 py-1 rounded-full bg-gradient-to-r from-yellow-200 to-yellow-300 text-yellow-900 border border-yellow-700 font-medium whitespace-nowrap inline-block mt-1">
                            Plus
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4 text-sm">No players yet</p>
              )}
            </div>
          </div>
        </div>


        {/* Quick Actions */}
        <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 p-4 sm:p-6 shadow-lg shadow-green-800/20">
          <h2 className="text-base sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <a
              href="/admin/puzzles/new"
              className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-green-50 to-green-100 border border-green-700 hover:border-green-800 hover:shadow-lg hover:shadow-green-800/20 transition-all duration-200"
            >
              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-green-800 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <div className="min-w-0">
                <div className="font-semibold text-gray-800 text-sm sm:text-base">Add New Puzzle</div>
                <div className="text-xs text-gray-600">Create a new movie puzzle</div>
              </div>
            </a>
            <a
              href="/admin/users"
              className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-700 hover:border-blue-800 hover:shadow-lg hover:shadow-blue-800/20 transition-all duration-200"
            >
              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <div className="min-w-0">
                <div className="font-semibold text-blue-900 text-sm sm:text-base">Manage Users</div>
                <div className="text-xs text-blue-700">View and edit user profiles</div>
              </div>
            </a>
            <a
              href="/admin/analytics"
              className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-700 hover:border-purple-800 hover:shadow-lg hover:shadow-purple-800/20 transition-all duration-200"
            >
              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-purple-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              <div className="min-w-0">
                <div className="font-semibold text-purple-900 text-sm sm:text-base">View Analytics</div>
                <div className="text-xs text-purple-700">Detailed game statistics</div>
              </div>
            </a>
            <a
              href="/admin/archive"
              className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-green-50 to-green-100 border border-green-700 hover:border-green-800 hover:shadow-lg hover:shadow-green-800/20 transition-all duration-200"
            >
              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                <path d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
              </svg>
              <div className="min-w-0">
                <div className="font-semibold text-green-900 text-sm sm:text-base">Archive Manager</div>
                <div className="text-xs text-green-700">Manage puzzle archives</div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

