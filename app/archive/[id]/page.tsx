'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import GameBoard from '@/components/GameBoard'
import HintList from '@/components/HintList'
import { buildBoardTemplate, evaluateGuess, isGuessCorrect } from '@/lib/utils/game'
import { getDifficultyIcon, getDifficultyColor } from '@/lib/utils/difficulty'
import type { BoardSlot } from '@/types/game'

import type { PuzzleHint } from '@/types/game'

interface ArchivePuzzle {
  id: number
  puzzle_number: number
  title: string
  solution: string
  puzzle_type: string
  puzzle_year: number
  difficulty: string
  archive_type: 'daily' | 'subscriber' | 'bonus'
  is_scored: boolean
  hints: PuzzleHint[]
}

export default function ArchivePuzzlePage() {
  const [puzzle, setPuzzle] = useState<ArchivePuzzle | null>(null)
  const [loading, setLoading] = useState(true)
  const [guess, setGuess] = useState('')
  const [attemptIndex, setAttemptIndex] = useState(0)
  const [rows, setRows] = useState<BoardSlot[][]>([])
  const [revealedHints, setRevealedHints] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: string; text: string } | null>(null)
  
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const maxAttempts = 2

  useEffect(() => {
    const loadPuzzle = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/auth/login')
        return
      }

      const { data: puzzleData } = await (supabase as any)
        .from('puzzles')
        .select(`
          *,
          hints:puzzle_hints(*)
        `)
        .eq('id', (params.id as string))
        .eq('status', 'archived')
        .single()

      if (!puzzleData) {
        router.push('/archive')
        return
      }

      // Check access permissions
      const { data: profile } = await (supabase as any)
        .from('player_profiles')
        .select('subscription_tier')
        .eq('user_id', user.id)
        .single()

      if ((puzzleData as any).archive_type !== 'daily' && (profile as any)?.subscription_tier !== 'plus') {
        router.push('/archive')
        return
      }

      setPuzzle(puzzleData)
      
      // Initialize game board
      const template = buildBoardTemplate(puzzleData.solution)
      setRows([template, template])
      
      setLoading(false)
    }

    loadPuzzle()
  }, [params.id, supabase, router])

  const normalizeGuess = (text: string) => {
    return text.toUpperCase().replace(/[^A-Z0-9]/g, '')
  }

  const handleGuess = () => {
    if (!puzzle || solved || attemptIndex >= maxAttempts) return

    if (!guess.trim()) {
      setStatusMessage({ type: 'error', text: 'Enter a guess to continue.' })
      return
    }

    // Use the proper isGuessCorrect function that normalizes both strings
    const win = isGuessCorrect(guess, puzzle.solution)
    
    const evaluation = evaluateGuess(guess, puzzle.solution)
    const newRows = [...rows]
    newRows[attemptIndex] = evaluation
    setRows(newRows)
    
    if (win) {
      setSolved(true)
      setStatusMessage({ type: 'success', text: '🎉 Correct! Great job solving this archive puzzle!' })
    } else if (attemptIndex >= maxAttempts - 1) {
      setStatusMessage({ type: 'error', text: `Out of guesses. The answer was ${puzzle.solution}.` })
      setAttemptIndex(maxAttempts)
    } else {
      setStatusMessage({ type: 'info', text: 'Not quite. Try again!' })
      setAttemptIndex(attemptIndex + 1)
    }
    
    setGuess('')
  }

  const revealHint = (hintId: number) => {
    if (!revealedHints.includes(hintId)) {
      setRevealedHints([...revealedHints, hintId])
      setStatusMessage({ type: 'success', text: `Hint ${revealedHints.length + 1} revealed!` })
    }
  }

  const toneStyles = {
    success: 'border-2 border-green-400 bg-gradient-to-r from-green-50 to-green-100 text-green-800 shadow-lg shadow-green-200/40',
    error: 'border-2 border-rose-400 bg-gradient-to-r from-rose-50 to-rose-100 text-rose-800 shadow-lg shadow-rose-200/40',
    info: 'border-2 border-blue-400 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 shadow-lg shadow-blue-200/40',
  }

  const statusTone = statusMessage?.type || 'info'
  const statusClasses = toneStyles[statusTone as keyof typeof toneStyles]

  if (loading) {
    return (
      <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4] flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-green-700/30 border-t-green-700 rounded-full animate-spin"></div>
          <div className="text-gray-800 text-base sm:text-xl font-medium">Loading puzzle...</div>
        </div>
      </div>
    )
  }

  if (!puzzle) {
    return (
      <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4] flex items-center justify-center px-4">
        <div className="text-gray-800 text-base sm:text-xl">Puzzle not found</div>
      </div>
    )
  }

  const solutionLetters = puzzle?.solution.replace(/[^A-Z]/g, '') || ''

  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Hollywood Spotlights Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 opacity-10 sm:opacity-15 lg:opacity-20">
          <div className="absolute inset-0 bg-gradient-radial from-yellow-400/30 via-yellow-300/20 to-transparent rounded-full blur-3xl"></div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 opacity-10 sm:opacity-15 lg:opacity-20">
          <div className="absolute inset-0 bg-gradient-radial from-yellow-400/30 via-yellow-300/20 to-transparent rounded-full blur-3xl"></div>
        </div>
        <div className="absolute top-10 sm:top-20 left-1/4 text-yellow-300/20 hidden sm:block">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 0 L11 9 L20 10 L11 11 L10 20 L9 11 L0 10 L9 9 Z" />
          </svg>
        </div>
        <div className="absolute bottom-20 sm:bottom-40 right-20 sm:right-40 text-yellow-300/40 hidden lg:block">
          <svg width="55" height="55" viewBox="0 0 55 55" fill="currentColor">
            <path d="M27.5 0 L29 26 L55 27.5 L29 29 L27.5 55 L26 29 L0 27.5 L26 26 Z" />
          </svg>
        </div>
      </div>
      
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:gap-6 lg:gap-8 px-3 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 relative z-10 w-full min-w-0">
        <motion.header
          className="flex flex-col gap-4 sm:gap-6 text-center lg:text-left"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 lg:gap-6 w-full">
              <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-xl overflow-hidden shadow-lg shadow-green-800/30 ring-2 ring-green-700/40 flex-shrink-0">
                <img 
                  src="/logo.png" 
                  alt="Cast Party" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0 text-center sm:text-left">
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent leading-tight break-words">
                  Archive #{puzzle.puzzle_number} 
                </h1>
                <p className="text-green-700 text-xs sm:text-sm mt-1 sm:mt-2 flex flex-wrap items-center gap-1 justify-center sm:justify-start">
                  <span className="inline-block">🗂️ Practice Mode</span> 
                  <span className="hidden sm:inline">-</span> 
                  <span className="inline-block">{puzzle.archive_type} • {puzzle.puzzle_type === 'tv_show' ? 'TV Show' : 'Movie'}</span>
                  {puzzle.difficulty && (
                    <>
                      <span className="hidden sm:inline">•</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${getDifficultyColor(puzzle.difficulty)}`}>
                        {getDifficultyIcon(puzzle.difficulty)} {puzzle.difficulty}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl sm:rounded-2xl p-3 sm:p-4">
            <p className="text-blue-700 text-xs sm:text-sm">
              🎯 Practice Mode - This puzzle doesn't affect your score or leaderboard. Free hints, unlimited practice!
            </p>
          </div>
        </motion.header>

        {statusMessage && (
          <motion.div
            key={`${statusTone}-${statusMessage.text}`}
            className={`rounded-xl sm:rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium ${statusClasses}`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {statusMessage.text}
          </motion.div>
        )}

        <motion.main
          className="grid gap-4 sm:gap-6 lg:grid-cols-[1.65fr,1fr]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
        >
          <section className="space-y-4 sm:space-y-6 w-full min-w-0">
            {/* Game Board */}
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-green-700 bg-white p-3 sm:p-6 lg:p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
              <div className="absolute top-0 right-0 w-40 h-40 bg-green-100/30 rounded-full blur-3xl" />
              
              <div className="relative flex flex-col gap-3 sm:gap-4 lg:gap-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-widest font-semibold">
                  <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-green-50 border-2 border-green-700 text-green-800">
                    <span className="text-green-700 text-xs sm:text-sm">📝</span> <span className="text-xs">Attempt {attemptIndex + 1} / {maxAttempts}</span>
                  </span>
                  {solved && (
                    <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-green-100 border-2 border-green-700 text-green-800 text-xs">
                      <span>✓</span> Solved
                    </span>
                  )}
                </div>
                
                {/* Puzzle Category */}
                <div className="text-center -mt-1 sm:-mt-2">
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                    {puzzle.puzzle_year} {puzzle.puzzle_type === 'tv_show' ? 'TV Show' : 'Movie'}
                  </h2>
                </div>
                
                <GameBoard rows={rows} />
                
                <form className="flex flex-col gap-2 sm:gap-3" onSubmit={(e) => { e.preventDefault(); handleGuess(); }}>
                  <input
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                    type="text"
                    placeholder="Enter your best guess..."
                    className="w-full rounded-xl border-2 border-green-700 bg-white px-4 sm:px-5 py-2.5 sm:py-3 md:py-3.5 text-sm sm:text-base text-gray-800 placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-green-800 focus:ring-green-200/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={solved || attemptIndex >= maxAttempts}
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-r from-green-700 via-green-800 to-green-700 px-6 sm:px-8 py-2.5 sm:py-3 md:py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-green-800/30 transition-all duration-300 hover:from-green-600 hover:via-green-700 hover:to-green-600 hover:shadow-green-800/50 disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:cursor-not-allowed disabled:opacity-50 ring-1 ring-green-700/50 cursor-pointer"
                    disabled={solved || attemptIndex >= maxAttempts}
                  >
                    Submit Guess
                  </button>
                </form>
                
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-green-50 border-2 border-green-700 text-green-800">
                    <span className="text-green-700">📏</span> <span className="whitespace-nowrap">{solutionLetters.length} letters</span>
                  </span>
                  <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-green-50 border-2 border-green-700 text-green-800">
                    <span className="text-green-700">💡</span> <span className="whitespace-nowrap">{revealedHints.length}/{puzzle.hints.length} hints</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Hints */}
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-green-700 bg-white p-3 sm:p-6 lg:p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
              <div className="absolute top-0 left-0 w-32 h-32 bg-green-100/30 rounded-full blur-3xl" />
              
              <div className="relative">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-2">
                  <h2 className="text-base sm:text-lg font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                    💡 Available Hints
                  </h2>
                  <span className="text-xs text-green-700">
                    Free in practice mode!
                  </span>
                </div>
                {puzzle.hints && puzzle.hints.length > 0 ? (
                  <HintList
                    hints={puzzle.hints}
                    unlocked={revealedHints}
                    remaining={1000}
                    onUnlock={revealHint}
                  />
                ) : (
                  <div className="text-center py-6 sm:py-8">
                    <div className="text-4xl sm:text-5xl mb-2 sm:mb-3">🔍</div>
                    <p className="text-gray-600 font-medium mb-1 sm:mb-2 text-sm sm:text-base">No hints available for this puzzle</p>
                    <p className="text-gray-500 text-xs sm:text-sm">Try solving it without hints to test your skills!</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <aside className="space-y-4 sm:space-y-6 w-full min-w-0">
            {/* Navigation Card */}
            <div className="relative overflow-hidden bg-white border-2 border-green-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 backdrop-blur-sm shadow-lg shadow-green-800/20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-100/20 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="text-base sm:text-lg font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-4 sm:mb-5">
                  Navigation
                </h2>
                
                <div className="space-y-2 sm:space-y-3">
                  <Link
                    href="/archive"
                    className="block w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-center font-semibold rounded-xl transition-colors border-2 border-gray-200 text-sm sm:text-base"
                  >
                    ← Back to Archive
                  </Link>
                  <Link
                    href="/"
                    className="block w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white text-center font-semibold rounded-xl transition-colors shadow-lg shadow-green-800/40 text-sm sm:text-base"
                  >
                    Play Today's Puzzle
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </motion.main>
      </div>
    </div>
  )
}
