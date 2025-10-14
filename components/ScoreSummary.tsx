'use client'

import type { Puzzle } from '@/types/game'

interface ScoreSummaryProps {
  points: number
  streak: number
  puzzle: Puzzle
  subscriptionTier?: string
}

export default function ScoreSummary({ points, streak, puzzle, subscriptionTier = 'free' }: ScoreSummaryProps) {
  const startingPoints = subscriptionTier === 'plus' ? 125 : 100

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent border-2 border-amber-900/40 rounded-3xl p-6 backdrop-blur-sm shadow-lg shadow-amber-950/20">
      <div className="absolute top-0 left-0 w-32 h-32 bg-amber-600/10 rounded-full blur-3xl" />
      
      <div className="relative">
        <h2 className="text-lg font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-5">
          📊 Your Progress
        </h2>
        
        <div className="space-y-3">
          <div className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-gradient-to-br from-amber-600/20 via-amber-700/10 to-transparent border-2 border-amber-500/40 shadow-lg shadow-amber-600/20 hover:shadow-amber-500/30 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/15 rounded-full blur-2xl" />
            <div className="relative z-10">
              <p className="text-xs text-amber-300 uppercase tracking-widest mb-1 font-semibold">Points Available</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                {points}
              </p>
            </div>
            <div className="text-5xl group-hover:scale-110 transition-transform duration-300">💰</div>
          </div>

          {streak > 0 && (
            <div className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-gradient-to-br from-orange-600/20 via-orange-700/10 to-transparent border-2 border-orange-500/40 shadow-lg shadow-orange-600/20 hover:shadow-orange-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/15 rounded-full blur-2xl" />
              <div className="relative z-10">
                <p className="text-xs text-orange-300 uppercase tracking-widest mb-1 font-semibold">Daily Streak</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-orange-300 via-orange-400 to-orange-500 bg-clip-text text-transparent">
                  {streak} {streak === 1 ? 'day' : 'days'}
                </p>
              </div>
              <div className="text-5xl group-hover:scale-110 transition-transform duration-300 animate-pulse">🔥</div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-amber-950/20 border-2 border-amber-900/30 hover:border-amber-800/40 transition-all duration-300">
            <p className="text-xs text-amber-400 uppercase tracking-widest mb-2 font-semibold">Starting Points</p>
            <p className="text-xl font-bold text-amber-200">{startingPoints}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

