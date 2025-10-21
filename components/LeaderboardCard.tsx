'use client'

import type { LeaderboardEntry } from '@/types/game'

interface LeaderboardCardProps {
  entries: LeaderboardEntry[]
}

export default function LeaderboardCard({ entries }: LeaderboardCardProps) {
  return (
    <div className="relative overflow-hidden bg-white border-2 border-[#57bc45]/20 rounded-3xl p-6 backdrop-blur-sm shadow-lg shadow-gray-200/40">
      <div className="absolute top-0 right-0 w-40 h-40 bg-yellow-100/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#57bc45]/10 rounded-full blur-3xl" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold bg-gradient-to-r from-[#57bc45] via-yellow-500 to-[#57bc45] bg-clip-text text-transparent">
            🏆 Monthly Leaders
          </h2>
          <span className="text-xs text-yellow-700 px-2 py-1 bg-yellow-100 rounded-full border border-yellow-300">
            Top 10
          </span>
        </div>
        
        {entries.length === 0 ? (
          <div className="text-center py-8 bg-[#57bc45]/10 rounded-2xl border-2 border-[#57bc45]/20">
            <span className="text-3xl mb-2 block">🎯</span>
            <p className="text-sm text-[#083c09]/70">No entries yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry, index) => (
              <div
                key={entry.id}
                className={`group flex items-center justify-between p-3.5 rounded-xl transition-all duration-300 ${
                  entry.position <= 3
                    ? 'bg-gradient-to-r from-[#57bc45]/10 to-[#57bc45]/20 border-2 border-[#57bc45] hover:border-[#57bc45]'
                    : 'bg-white border-2 border-[#57bc45]/20 hover:border-[#57bc45]/40 hover:bg-[#57bc45]/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-300 group-hover:scale-110 ${
                      entry.position === 1
                        ? 'bg-gradient-to-br from-yellow-300 to-yellow-500 text-gray-900 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/50'
                        : entry.position === 2
                        ? 'bg-gradient-to-br from-[#57bc45] to-[#6fd854] text-white shadow-lg shadow-[#57bc45]/30'
                        : entry.position === 3
                        ? 'bg-gradient-to-br from-[#57bc45] to-[#4a9c37] text-white shadow-lg shadow-[#57bc45]/30'
                        : 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-700 shadow-md'
                    }`}
                  >
                    {entry.position === 1 ? '👑' : entry.position === 2 ? '🥈' : entry.position === 3 ? '🥉' : entry.position}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#083c09]">{entry.name}</p>
                    {entry.streak > 0 && (
                      <p className="text-xs text-orange-600 flex items-center gap-1">
                        <span>🔥</span> {entry.streak} day streak
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] bg-clip-text text-transparent">
                    {entry.score}
                  </p>
                  <p className="text-xs text-[#083c09]/60">points</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

