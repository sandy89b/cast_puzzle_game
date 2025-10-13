'use client'

import type { LeaderboardEntry } from '@/types/game'

interface LeaderboardCardProps {
  entries: LeaderboardEntry[]
}

export default function LeaderboardCard({ entries }: LeaderboardCardProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent border-2 border-amber-900/40 rounded-3xl p-6 backdrop-blur-sm shadow-lg shadow-amber-950/20">
      <div className="absolute top-0 right-0 w-40 h-40 bg-amber-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-700/10 rounded-full blur-3xl" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent">
            🏆 Monthly Leaders
          </h2>
          <span className="text-xs text-amber-300 px-2 py-1 bg-amber-900/30 rounded-full border border-amber-700/40">
            Top 10
          </span>
        </div>
        
        {entries.length === 0 ? (
          <div className="text-center py-8 bg-amber-950/20 rounded-2xl border-2 border-amber-900/30">
            <span className="text-3xl mb-2 block">🎯</span>
            <p className="text-sm text-amber-300/60">No entries yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry, index) => (
              <div
                key={entry.id}
                className={`group flex items-center justify-between p-3.5 rounded-xl transition-all duration-300 ${
                  entry.position <= 3
                    ? 'bg-gradient-to-r from-amber-900/40 to-amber-950/30 border-2 border-amber-700/40 hover:border-amber-600/50'
                    : 'bg-amber-950/20 border-2 border-amber-900/30 hover:border-amber-800/40 hover:bg-amber-950/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-300 group-hover:scale-110 ${
                      entry.position === 1
                        ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow-lg shadow-amber-400/40 ring-2 ring-amber-400/50'
                        : entry.position === 2
                        ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-amber-950 shadow-lg shadow-amber-500/30'
                        : entry.position === 3
                        ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-amber-100 shadow-lg shadow-amber-600/30'
                        : 'bg-gradient-to-br from-stone-600 to-stone-700 text-stone-200 shadow-md'
                    }`}
                  >
                    {entry.position === 1 ? '👑' : entry.position === 2 ? '🥈' : entry.position === 3 ? '🥉' : entry.position}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-amber-100">{entry.name}</p>
                    {entry.streak > 0 && (
                      <p className="text-xs text-amber-400 flex items-center gap-1">
                        <span>🔥</span> {entry.streak} day streak
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                    {entry.score}
                  </p>
                  <p className="text-xs text-amber-600">points</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

