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
      <div className="text-sm text-amber-300/60 text-center py-8 bg-amber-950/20 rounded-2xl border-2 border-amber-900/30">
        <span className="text-3xl mb-2 block">💡</span>
        No hints available for this puzzle
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {hints.map((hint, index) => {
        const isUnlocked = unlocked.includes(hint.id)
        // Calculate hint cost based on sequence: Hint 1 = -5, Hint 2 = -10, Hint 3 = -15
        const hintCost = hint.sequence === 1 ? 5 : hint.sequence === 2 ? 10 : 15
        const canAfford = remaining >= hintCost

        return (
          <motion.div
            key={hint.id}
            className={`relative overflow-hidden rounded-2xl p-5 transition-all duration-300 ${
              isUnlocked
                ? 'bg-gradient-to-br from-amber-600/20 via-amber-700/10 to-transparent border-2 border-amber-500/40 shadow-lg shadow-amber-600/20'
                : 'bg-amber-950/20 border-2 border-amber-900/30 hover:border-amber-800/50 hover:bg-amber-950/30'
            }`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
            whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
          >
            {isUnlocked && (
              <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/15 rounded-full blur-2xl" />
            )}
            
            <div className="relative flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`inline-flex items-center gap-2 text-sm font-semibold ${
                    isUnlocked ? 'text-amber-300' : 'text-amber-200'
                  }`}>
                    {isUnlocked ? '✓' : '🔒'} {hint.label || `Hint ${hint.sequence}`}
                  </span>
                  {!isUnlocked && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-300 rounded-full border border-amber-500/40">
                      <span className="text-amber-300">💰</span> {hintCost}
                    </span>
                  )}
                </div>
                {isUnlocked ? (
                  <p className="text-sm leading-relaxed text-amber-100 bg-black/30 px-3 py-2 rounded-lg border border-amber-900/30">
                    {hint.body}
                  </p>
                ) : (
                  <p className="text-sm text-amber-300/60 italic">
                    Spend {hintCost} points to reveal this hint
                  </p>
                )}
              </div>
              {!isUnlocked && (
                <button
                  onClick={() => onUnlock(hint.id)}
                  disabled={!canAfford}
                  className="shrink-0 px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-black hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:from-stone-700 disabled:to-stone-800 disabled:shadow-none disabled:text-stone-500"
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

