'use client'

import { motion } from 'framer-motion'
import type { PuzzleHint } from '@/types/game'

interface HintListProps {
  hints: PuzzleHint[]
  unlocked: number[]
  remaining: number
  onUnlock: (index: number) => void
}

export default function HintList({ hints, unlocked, remaining, onUnlock }: HintListProps) {
  if (!hints || hints.length === 0) {
    return (
      <div className="text-sm text-[#083c09]/70 text-center py-8 bg-[#57bc45]/10 rounded-2xl border-2 border-[#57bc45]/20">
        <span className="text-3xl mb-2 block">💡</span>
        No hints available for this puzzle
      </div>
    )
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      {hints.map((hint, index) => {
        const isUnlocked = unlocked.includes(hint.id)
        // Calculate hint cost based on sequence: Hint 1 = -5, Hint 2 = -10, Hint 3 = -15
        const hintCost = hint.sequence === 1 ? 5 : hint.sequence === 2 ? 10 : 15
        const canAfford = remaining >= hintCost

        return (
          <motion.div
            key={hint.id}
            className={`relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-5 transition-all duration-300 ${
              isUnlocked
                ? 'bg-gradient-to-br from-[#57bc45]/10 to-[#57bc45]/20 border-2 border-[#57bc45] shadow-lg shadow-[#57bc45]/20'
                : 'bg-white border-2 border-[#57bc45]/20 hover:border-[#57bc45]/40 hover:bg-[#57bc45]/5'
            }`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
            whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
          >
            {isUnlocked && (
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-200/20 rounded-full blur-2xl" />
            )}
            
            <div className="relative flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4">
              <div className="flex-1 w-full">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold ${
                    isUnlocked ? 'text-[#083c09]' : 'text-[#083c09]/70'
                  }`}>
                    {isUnlocked ? '✓' : '🔒'} {hint.label || `Hint ${hint.sequence}`}
                  </span>
                  {!isUnlocked && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full border border-yellow-300">
                       Cost: {hintCost} pts
                    </span>
                  )}
                </div>
                {isUnlocked ? (
                  <p className="text-xs sm:text-sm leading-relaxed text-[#083c09] bg-white px-2 sm:px-3 py-2 rounded-lg border border-[#57bc45]/20">
                    {hint.body}
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm text-[#083c09]/60 italic">
                    Spend {hintCost} points to reveal this hint
                  </p>
                )}
              </div>
              {!isUnlocked && (
                <button
                  onClick={() => onUnlock(hint.id)}
                  disabled={!canAfford}
                  className="shrink-0 w-full sm:w-auto px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#57bc45] via-[#6fd854] to-[#57bc45] text-white hover:from-[#6fd854] hover:via-[#57bc45] hover:to-[#6fd854] shadow-lg shadow-[#57bc45]/30 hover:shadow-[#57bc45]/50 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:text-gray-300 cursor-pointer"
                >
                  Unlock
                </button>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

