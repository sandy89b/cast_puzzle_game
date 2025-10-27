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
    <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 backdrop-blur-sm shadow-lg shadow-green-800/20">
      <div className="absolute top-0 left-0 w-32 h-32 bg-yellow-100/20 rounded-full blur-3xl" />
      
      <div className="relative">
        <h2 className="text-base sm:text-lg font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-4 sm:mb-5">
           Your Progress
        </h2>
        
        <div className="space-y-2 sm:space-y-3">
          <div className="group relative overflow-hidden flex items-center justify-between p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-green-50 to-green-100 border-1 border-green-700 shadow-lg shadow-green-800/20 hover:shadow-green-800/30 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-200/20 rounded-full blur-2xl" />
            <div className="relative z-10">
              <p className="text-xs text-green-800 uppercase tracking-widest mb-1 font-semibold">Points Available</p>
              <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                {points}
              </p>
            </div>
            <div className="text-4xl sm:text-5xl group-hover:scale-110 transition-transform duration-300">💰</div>
          </div>

          {streak > 0 && (
            <div className="group relative overflow-hidden flex items-center justify-between p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-400 shadow-lg shadow-orange-200/40 hover:shadow-orange-300/50 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-200/20 rounded-full blur-2xl" />
              <div className="relative z-10">
                <p className="text-xs text-orange-700 uppercase tracking-widest mb-1 font-semibold">Daily Streak</p>
                <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent">
                  {streak} {streak === 1 ? 'day' : 'days'}
                </p>
              </div>
              <div className="text-4xl sm:text-5xl group-hover:scale-110 transition-transform duration-300 animate-pulse">🔥</div>
            </div>
          )}

          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-green-50 border-1 border-green-700 hover:border-green-800 transition-all duration-300">
            <p className="text-xs text-green-800 uppercase tracking-widest mb-2 font-semibold">Starting Points</p>
            <p className="text-lg sm:text-xl font-bold text-green-800">{startingPoints}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

