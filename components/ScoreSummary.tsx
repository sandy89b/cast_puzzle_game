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
    <div className="relative overflow-hidden bg-white border-2 border-[#57bc45]/20 rounded-3xl p-6 backdrop-blur-sm shadow-lg shadow-gray-200/40">
      <div className="absolute top-0 left-0 w-32 h-32 bg-yellow-100/20 rounded-full blur-3xl" />
      
      <div className="relative">
        <h2 className="text-lg font-bold bg-gradient-to-r from-[#57bc45] via-yellow-500 to-[#57bc45] bg-clip-text text-transparent mb-5">
           Your Progress
        </h2>
        
        <div className="space-y-3">
          <div className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-gradient-to-br from-[#57bc45]/10 to-[#57bc45]/20 border-2 border-[#57bc45] shadow-lg shadow-[#57bc45]/20 hover:shadow-[#57bc45]/30 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-200/20 rounded-full blur-2xl" />
            <div className="relative z-10">
              <p className="text-xs text-[#083c09] uppercase tracking-widest mb-1 font-semibold">Points Available</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-green-600 via-green-500 to-yellow-600 bg-clip-text text-transparent">
                {points}
              </p>
            </div>
            <div className="text-5xl group-hover:scale-110 transition-transform duration-300">💰</div>
          </div>

          {streak > 0 && (
            <div className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-400 shadow-lg shadow-orange-200/40 hover:shadow-orange-300/50 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-200/20 rounded-full blur-2xl" />
              <div className="relative z-10">
                <p className="text-xs text-orange-700 uppercase tracking-widest mb-1 font-semibold">Daily Streak</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent">
                  {streak} {streak === 1 ? 'day' : 'days'}
                </p>
              </div>
              <div className="text-5xl group-hover:scale-110 transition-transform duration-300 animate-pulse">🔥</div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#57bc45]/10 border-2 border-[#57bc45]/30 hover:border-[#57bc45]/50 transition-all duration-300">
            <p className="text-xs text-[#083c09] uppercase tracking-widest mb-2 font-semibold">Starting Points</p>
            <p className="text-xl font-bold text-[#57bc45]">{startingPoints}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

