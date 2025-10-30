'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import GameBoard from '@/components/GameBoard'
import HintList from '@/components/HintList'
import ScoreSummary from '@/components/ScoreSummary'
import SubscriptionPrompt from '@/components/SubscriptionPrompt'
import ShareButton from '@/components/ShareButton'
import type { Puzzle, PlayerProfile, LeaderboardEntry, BoardSlot } from '@/types/game'
import { buildBoardTemplate, evaluateGuess, isGuessCorrect } from '@/lib/utils/game'

interface DailyGameProps {
  puzzle: Puzzle | null
  profile: PlayerProfile | null
  leaderboard: LeaderboardEntry[]
  isAuthenticated: boolean
  onGameComplete?: () => void
}

export default function DailyGame({ puzzle, profile, leaderboard, isAuthenticated, onGameComplete }: DailyGameProps) {
  const [guess, setGuess] = useState('')
  const [attemptIndex, setAttemptIndex] = useState(0)
  const [hintsUnlocked, setHintsUnlocked] = useState<number[]>([])
  const [points, setPoints] = useState(0)
  const [solved, setSolved] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: string; text: string } | null>(null)
  const [rows, setRows] = useState<BoardSlot[][]>([])
  const [sessionUlid, setSessionUlid] = useState<string | null>(null)
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [completionData, setCompletionData] = useState<{
    attempts: number
    timeElapsed: number
    score: number
  } | null>(null)
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [firstGuessNoHints, setFirstGuessNoHints] = useState(true)

  const maxAttempts = 2

  const boardTemplate = useMemo(() => {
    if (!puzzle) return []
    return buildBoardTemplate(puzzle.solution, false)
  }, [puzzle])

  const solutionLetters = useMemo(() => {
    return boardTemplate.filter((slot) => slot.type === 'letter').map((slot) => slot.solution!)
  }, [boardTemplate])

  useEffect(() => {
    if (puzzle) {
      // Initialize game state but don't start automatically
      const tier = profile?.subscription_tier || 'free'
      const startingPoints = tier === 'plus' ? 75 : 50
      setPoints(startingPoints)
      setRows(Array.from({ length: maxAttempts }, () => createEmptyRow()))
      setAttemptIndex(0)
      setGuess('')
      setHintsUnlocked([])
      setStatusMessage(null)
      setSolved(false)
      setGameStarted(false)
      setElapsedSeconds(0)
      setFirstGuessNoHints(true)
    }
  }, [puzzle])

  // Timer effect
  useEffect(() => {
    if (!gameStarted || solved || attemptIndex >= maxAttempts) return
    
    const interval = setInterval(() => {
      if (startTime) {
        const elapsed = Math.floor((Date.now() - startTime.getTime()) / 1000)
        setElapsedSeconds(elapsed)
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [gameStarted, startTime, solved, attemptIndex, maxAttempts])

  const createEmptyRow = () => {
    return boardTemplate.map((slot) => {
      if (slot.type === 'space') {
        return { type: 'space', char: '', state: 'space' } as BoardSlot
      }
      if (slot.type === 'visible') {
        return { ...slot } as BoardSlot
      }
      return {
        type: 'letter',
        char: '',
        solution: slot.solution,
        raw: slot.raw ?? slot.solution,
        state: 'empty',
      } as BoardSlot
    })
  }

  const startGame = async () => {
    if (!puzzle) return

    setGameStarted(true)
    setStartTime(new Date())

    // Start a game session
    try {
      const response = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_token: sessionToken }),
      })

      const data = await response.json()

      if (response.ok) {
        setSessionUlid(data.session.ulid)
        setSessionToken(data.session_token)

        // Check if this is a completed session
        const isCompleted = data.is_completed || data.session.status === 'completed'

        // Restore session state if it exists
        if (data.session.guesses && data.session.guesses.length > 0) {
          // Restore guesses
          const newRows = [...rows]
          data.session.guesses.forEach((g: any, index: number) => {
            if (g.guess) {
              const evaluation = evaluateGuess(g.guess, puzzle.solution)
              newRows[index] = evaluation
              if (g.correct) {
                setSolved(true)
              }
            }
          })
          setRows(newRows)
          setAttemptIndex(data.session.guesses.length)
          
          // If game is over (completed or lost), show solution
          const hasWon = data.session.guesses.some((g: any) => g.correct)
          const hasLost = data.session.guesses.length >= maxAttempts && !hasWon
          
          if (hasLost) {
            // Show the solution in the board
            const solutionRow = evaluateGuess(puzzle.solution, puzzle.solution)
            setRows([...newRows, solutionRow])
            setStatusMessage({ type: 'error', text: `Game over! The answer was "${puzzle.solution}".` })
          } else if (hasWon && isCompleted) {
            setStatusMessage({ type: 'success', text: 'You solved it! Keep your streak going tomorrow.' })
          }
        }

        if (data.session.hints_unlocked) {
          setHintsUnlocked(data.session.hints_unlocked)
        }
        
        // If completed, restore final score
        if (isCompleted && data.session.final_score !== null && data.session.final_score !== undefined) {
          setPoints(data.session.final_score)
          if (!data.session.guesses.some((g: any) => g.correct)) {
            setSolved(true) // Mark as solved to disable inputs
          }
        }
      }
    } catch (error) {
      console.error('Error starting game:', error)
    }
  }

  const submitGuess = async () => {
    if (!puzzle || !sessionUlid) return
    if (solved || attemptIndex >= maxAttempts) return

    if (!guess.trim()) {
      setStatusMessage({ type: 'error', text: 'Enter a guess to continue.' })
      return
    }

    try {
      const response = await fetch(`/api/game/${sessionUlid}/guess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess }),
      })

      const data = await response.json()

      const evaluation = evaluateGuess(guess, puzzle.solution)
      const newRows = [...rows]
      newRows[attemptIndex] = evaluation
      setRows(newRows)

      const win = data.correct

      if (win) {
        setSolved(true)
        setStatusMessage({ type: 'success', text: 'You solved it! Keep your streak going tomorrow.' })
        
        // Reveal all hints when puzzle is solved
        if (puzzle.hints) {
          const allHintIds = puzzle.hints.map((h) => h.id)
          setHintsUnlocked(allHintIds)
        }
        
        // Call the game completion callback
        if (onGameComplete) {
          onGameComplete()
        }
        
        // Complete the game
        if (startTime) {
          const elapsed = Math.floor((Date.now() - startTime.getTime()) / 1000)
          const correctOnFirstGuess = attemptIndex === 0 && firstGuessNoHints
          
          // Save completion data for sharing
          setCompletionData({
            attempts: attemptIndex + 1,
            timeElapsed: elapsed,
            score: points
          })
          
          await fetch(`/api/game/${sessionUlid}/complete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              elapsed_seconds: elapsedSeconds, // Use the tracked elapsed seconds
              correct_on_first_guess: correctOnFirstGuess
            }),
          })
        }
      } else if (data.game_over) {
        setSolved(true)
        setStatusMessage({ type: 'error', text: `Out of guesses. The answer was "${data.solution}".` })
        setAttemptIndex(maxAttempts)
        
        // Reveal all hints when game is lost
        if (puzzle.hints) {
          const allHintIds = puzzle.hints.map((h) => h.id)
          setHintsUnlocked(allHintIds)
        }
        
        // Show the correct solution in an additional row
        const solutionRow = evaluateGuess(data.solution, puzzle.solution)
        const updatedRows = [...rows]
        updatedRows.push(solutionRow)
        setRows(updatedRows)
        
        // Set final score to 0 for lost games
        setPoints(0)
        
        // Call the game completion callback
        if (onGameComplete) {
          onGameComplete()
        }
      } else {
        // Deduct 5 points for wrong guess
        setPoints(points - 5)
        setStatusMessage({ type: 'info', text: 'Not quite. Adjust your guess and try again. (-5 points)' })
        setAttemptIndex(attemptIndex + 1)
      }

      setGuess('')
    } catch (error) {
      console.error('Error submitting guess:', error)
      setStatusMessage({ type: 'error', text: 'An error occurred. Please try again.' })
    }
  }

  const handleUnlockHint = async (hintId: number) => {
    if (!puzzle || !sessionUlid) return
    if (hintsUnlocked.includes(hintId)) return

    const hint = puzzle.hints?.find((h) => h.id === hintId)
    if (!hint) return

    // Calculate hint cost based on sequence: Hint 1 = -5, Hint 2 = -10, Hint 3 = -15
    const hintCost = hint.sequence === 1 ? 5 : hint.sequence === 2 ? 10 : 15

    if (points < hintCost) {
      setStatusMessage({ type: 'error', text: 'Not enough points to reveal that hint.' })
      return
    }

    try {
      const response = await fetch(`/api/game/${sessionUlid}/hint/${hintId}`, {
        method: 'POST',
      })

      const data = await response.json()

      if (response.ok) {
        setPoints(points - hintCost)
        setHintsUnlocked(data.hints_unlocked)
        setStatusMessage({ type: 'success', text: `${hint.label || `Hint ${hint.sequence}`} unlocked. (-${hintCost} points)` })
        
        // Track that hints were used before first guess
        if (attemptIndex === 0) {
          setFirstGuessNoHints(false)
        }
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'Failed to unlock hint.' })
      }
    } catch (error) {
      console.error('Error unlocking hint:', error)
      setStatusMessage({ type: 'error', text: 'An error occurred. Please try again.' })
    }
  }

  if (!puzzle) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 sm:px-6">
        <div className="text-center max-w-md">
          <div className="text-5xl sm:text-6xl lg:text-7xl mb-4 sm:mb-6 animate-bounce">🎬</div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-3 sm:mb-4">
            No Puzzle Available
          </h1>
          <p className="text-sm sm:text-base text-gray-500">Check back later for the daily puzzle!</p>
        </div>
      </div>
    )
  }

  const toneStyles = {
    success: 'border-2 border-green-400 bg-gradient-to-r from-green-50 to-green-100 text-green-800 shadow-lg shadow-green-200/40',
    error: 'border-2 border-rose-400 bg-gradient-to-r from-rose-50 to-rose-100 text-rose-800 shadow-lg shadow-rose-200/40',
    info: 'border-2 border-blue-400 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 shadow-lg shadow-blue-200/40',
  }

  const statusTone = statusMessage?.type || 'info'
  const statusClasses = toneStyles[statusTone as keyof typeof toneStyles]

  const subscriptionData = profile?.subscription_tier === 'plus'
    ? {
        highlight: 'Thanks for being a Plus member.',
        monthly_price: null,
        annual_price: null,
        cta: null,
        cta_route: null,
        perks: ['Archive unlocked', 'Bonus hints applied automatically', 'Ad-free sessions active'],
      }
    : {
        highlight: 'Upgrade for bonus hints, archive access, and ad-free sessions.',
        monthly_price: '$1.99',
        annual_price: '$20.00',
        cta: 'Upgrade to Cast Party Plus',
        cta_route: isAuthenticated ? '/subscription' : '/auth/register',
        perks: [
          'Daily streak multipliers',
          'Full archive access',
          'Bonus archive puzzles added each month',
          'Ad-free experience',
        ],
      }


  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Hollywood Spotlights Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Left spotlight */}
        <div className="absolute top-0 left-0 w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 opacity-10 sm:opacity-15 lg:opacity-20">
          <div className="absolute inset-0 bg-gradient-radial from-yellow-400/30 via-yellow-300/20 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute top-8 left-8 w-2 h-32 bg-gradient-to-b from-yellow-400 to-transparent rounded-full blur-sm hidden sm:block"></div>
        </div>
        {/* Right spotlight */}
        <div className="absolute top-0 right-0 w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 opacity-10 sm:opacity-15 lg:opacity-20">
          <div className="absolute inset-0 bg-gradient-radial from-yellow-400/30 via-yellow-300/20 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute top-8 right-8 w-2 h-32 bg-gradient-to-b from-yellow-400 to-transparent rounded-full blur-sm hidden sm:block"></div>
        </div>
        {/* Subtle stars scattered - hidden on mobile for cleaner look */}
        <div className="hidden md:block absolute top-20 left-1/4 text-yellow-300/20">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 0 L11 9 L20 10 L11 11 L10 20 L9 11 L0 10 L9 9 Z" />
          </svg>
        </div>
        <div className="hidden md:block absolute top-40 right-1/3 text-yellow-300/15">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
            <path d="M7.5 0 L8 7 L15 7.5 L8 8 L7.5 15 L7 8 L0 7.5 L7 7 Z" />
          </svg>
        </div>
        <div className="hidden lg:block absolute bottom-1/3 left-1/3 text-yellow-300/10">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d="M6 0 L6.5 6 L12 6 L6.5 6 L6 12 L5.5 6 L0 6 L5.5 6 Z" />
          </svg>
        </div>
        
        {/* Small star right center */}
        <div className="hidden md:block absolute top-1/2 right-16 sm:right-24 text-yellow-300/30">
          <svg width="20" height="20" viewBox="0 0 25 25" fill="currentColor" className="w-4 h-4 sm:w-6 sm:h-6">
            <path d="M12.5 0 L13 12 L25 12.5 L13 13 L12.5 25 L12 13 L0 12.5 L12 12 Z" />
          </svg>
        </div>
        
        {/* Large star bottom right */}
        <div className="hidden lg:block absolute bottom-40 right-40 text-yellow-300/40">
          <svg width="55" height="55" viewBox="0 0 55 55" fill="currentColor">
            <path d="M27.5 0 L29 26 L55 27.5 L29 29 L27.5 55 L26 29 L0 27.5 L26 26 Z" />
          </svg>
        </div>
        
        {/* Tiny star bottom left */}
        <div className="hidden md:block absolute bottom-32 left-32 sm:left-56 text-yellow-300/25">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 0 L10.5 9.5 L20 10 L10.5 10.5 L10 20 L9.5 10.5 L0 10 L9.5 9.5 Z" />
          </svg>
        </div>
      </div>
      
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:gap-8 px-3 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 relative z-10 w-full">
        <motion.header
          className="flex flex-col gap-4 sm:gap-6 text-center lg:text-left"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <div className="flex flex-col items-center gap-4 lg:flex-row lg:justify-between">
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 w-full lg:w-auto">
              <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-xl overflow-hidden shadow-lg shadow-green-800/30 ring-2 ring-green-700/40 shrink-0">
                <img 
                  src="/logo.png" 
                  alt="Cast Party" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent leading-tight">
                  Your Daily Movie & TV Word Game
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 w-full lg:w-auto">
              <a
                href="https://instagram.com/castpartygame"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center text-center gap-2 rounded-xl border-2 border-green-700 bg-green-50 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-green-800 hover:text-green-900 transition-all duration-300 hover:border-green-800 hover:bg-green-100"
              >
               <span className="hidden sm:inline">Follow us on IG for<br/> a free daily hint!</span>
               <span className="sm:hidden">Follow us on IG for<br /> a free daily hint!</span>
              </a>

            </div>
          </div>
          {!isAuthenticated && (
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 text-sm lg:justify-start">
              <Link
                href="/auth/login"
                className="inline-flex items-center rounded-xl border-2 border-green-700 bg-white px-4 sm:px-5 py-2 sm:py-2.5 font-medium text-gray-700 transition-all duration-300 hover:border-green-800 hover:bg-green-50 hover:text-green-800 text-xs sm:text-sm"
              >
                Log in to track your streak
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-green-700 via-green-800 to-green-700 px-4 sm:px-5 py-2 sm:py-2.5 font-bold text-white shadow-lg shadow-green-800/30 transition-all duration-300 hover:from-green-600 hover:via-green-700 hover:to-green-600 hover:shadow-green-800/50 ring-1 ring-green-700/50 text-xs sm:text-sm"
              >
                <span>✨</span> Create free account
              </Link>
            </div>
          )}
          <p className="mx-auto max-w-3xl text-xs sm:text-sm leading-relaxed text-gray-600 lg:mx-0 px-2 sm:px-0">
          Test your knowledge of film and TV. Each hint reveals an additional actor/actress, but costs points. Some answers will be obvious, others devious!

          </p>
        </motion.header>

        {statusMessage && (
          <motion.div
            key={`${statusTone}-${statusMessage.text}`}
            className={`rounded-xl sm:rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium ${statusClasses}`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex flex-col gap-2 sm:gap-3">
              <p className="break-words">{statusMessage.text}</p>
              
              {/* Show share button when puzzle is solved */}
              {solved && completionData && puzzle && (
                <ShareButton 
                  attempts={completionData.attempts}
                  timeElapsed={completionData.timeElapsed}
                  score={completionData.score}
                  puzzleTitle={puzzle.title}
                  onShare={() => {
                    // Optional: Track share analytics
                    console.log('Puzzle shared!')
                  }}
                />
              )}
            </div>
          </motion.div>
        )}

        <motion.main
          className="grid gap-4 sm:gap-6 lg:grid-cols-[1.65fr,1fr]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: 'easeOut' }}
        >
          <section className="space-y-4 sm:space-y-6 w-full min-w-0">
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-green-700 bg-white p-3 sm:p-6 lg:p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
              <div className="absolute top-0 right-0 w-40 h-40 bg-green-100/30 rounded-full blur-3xl" />
              
              <div className="relative flex flex-col gap-4 sm:gap-6">
                {!gameStarted ? (
                  // Start Game Section
                  <div className="text-center py-8 sm:py-12">
                    <div className="mb-6 sm:mb-8">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 rounded-2xl overflow-hidden shadow-lg shadow-green-800/30 ring-2 ring-green-700/40">
                        <img 
                          src="/logo.png" 
                          alt="Cast Party" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-3 sm:mb-4 px-4">
                         Ready to Play?
                      </h2>
                      <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8 max-w-md mx-auto px-4">
                        You have {maxAttempts} attempts to guess the title of the movie or TV show. Use hints wisely to maximize your score! Don't forget to check out our subscriber bonuses!
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8 px-4">
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-bold text-green-800 mb-1">{points}</div>
                        <div className="text-xs text-green-800 uppercase tracking-wider">Starting Points</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-bold text-green-800 mb-1">{maxAttempts}</div>
                        <div className="text-xs text-green-800 uppercase tracking-wider">Attempts</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-bold text-green-800 mb-1">{puzzle.hint_allowance}</div>
                        <div className="text-xs text-green-800 uppercase tracking-wider">Hints Available</div>
                      </div>
                    </div>

                    <button
                      onClick={startGame}
                      className="inline-flex items-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-green-700 via-green-800 to-green-700 px-8 sm:px-12 py-3 sm:py-4 text-base sm:text-lg font-bold text-white shadow-lg shadow-green-800/30 transition-all duration-300 hover:from-green-600 hover:via-green-700 hover:to-green-600 hover:shadow-green-800/50 hover:scale-105 ring-1 ring-green-700/50 cursor-pointer"
                    >
                      <svg className="w-6 h-6 sm:w-7 sm:h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Clapperboard base - black and white */}
                        <rect x="2" y="8" width="20" height="13" rx="2" fill="white" stroke="black" strokeWidth="1"/>
                        {/* Clapperboard top stripes - black and white */}
                        <path d="M2 8 L8 4 L14 4 L8 8 Z" fill="black" stroke="black" strokeWidth="0.5"/>
                        <path d="M8 8 L14 4 L20 4 L14 8 Z" fill="white" stroke="black" strokeWidth="0.5"/>
                        <path d="M14 8 L20 4 L22 6 L16 10 Z" fill="black" stroke="black" strokeWidth="0.5"/>
                        {/* Clapperboard hinge circles - black */}
                        <circle cx="8" cy="6" r="1" fill="black"/>
                        <circle cx="14" cy="6" r="1" fill="black"/>
                        {/* Play triangle - black */}
                        <path d="M10 12.5 L15 15.5 L10 18.5 V12.5 Z" fill="black"/>
                      </svg>
                      Start Game
                    </button>
                  </div>
                ) : (
                  // Game Board Section
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-widest font-semibold">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-green-50 border-2 border-green-700 text-green-800 text-xs">
                          <span className="text-green-700">📝</span> <span className="hidden sm:inline">Attempt {attemptIndex + 1} / {maxAttempts}</span><span className="sm:hidden">{attemptIndex + 1}/{maxAttempts}</span>
                        </span>
                        {!solved && attemptIndex < maxAttempts && (
                          <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-blue-50 border-2 border-blue-600 text-blue-800 text-xs">
                            <span className="text-blue-600">⏱️</span> 
                            <span className="font-mono">{Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, '0')}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {solved && (
                          <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-green-100 border-2 border-green-700 text-green-800 text-xs">
                            <span>✓</span> Solved
                          </span>
                        )}
                        {!solved && attemptIndex >= maxAttempts - 1 && (
                          <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-rose-50 border-2 border-rose-400 text-rose-700 animate-pulse text-xs">
                            <span>⚠️</span> <span className="hidden sm:inline">Final Attempt</span><span className="sm:hidden">Final</span>
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Puzzle Category */}
                    <div className="text-center px-2">
                      <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                        {puzzle.puzzle_year} {puzzle.puzzle_type === 'tv_show' ? 'TV Show' : 'Movie'}
                      </h2>
                    </div>
                    
                    <GameBoard rows={rows} />
                    
                    <form className="flex flex-col gap-2 sm:gap-3" onSubmit={(e) => { e.preventDefault(); submitGuess(); }}>
                      <input
                        value={guess}
                        onChange={(e) => setGuess(e.target.value)}
                        type="text"
                        placeholder="Enter your best guess..."
                        className="w-full rounded-xl border-2 border-green-700 bg-white px-4 sm:px-5 py-3 sm:py-3.5 text-sm sm:text-base text-gray-800 placeholder-gray-400 outline-none ring-2 ring-transparent transition-all duration-300 focus:border-green-800 focus:ring-green-200/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={solved || attemptIndex >= maxAttempts}
                      />
                      <button
                        type="submit"
                        className="w-full sm:w-auto shrink-0 rounded-xl bg-gradient-to-r from-green-700 via-green-800 to-green-700 px-6 sm:px-8 py-3 sm:py-3.5 text-sm font-bold text-white shadow-lg shadow-green-800/30 transition-all duration-300 hover:from-green-600 hover:via-green-700 hover:to-green-600 hover:shadow-green-800/50 disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:cursor-not-allowed disabled:opacity-50 ring-1 ring-green-700/50 cursor-pointer"
                        disabled={solved || attemptIndex >= maxAttempts}
                      >
                        Submit Guess
                      </button>
                    </form>
                    
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs justify-center sm:justify-start">
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-green-50 border-2 border-green-700 text-green-800">
                        <span className="text-green-700">📏</span> {solutionLetters.length} letters
                      </span>
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-green-50 border-2 border-green-700 text-green-800">
                        <span className="text-green-700">💡</span> {hintsUnlocked.length}/{puzzle.hint_allowance} hints
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {gameStarted && (
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-green-700 bg-white p-3 sm:p-6 lg:p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
                <div className="absolute top-0 left-0 w-32 h-32 bg-green-100/30 rounded-full blur-3xl" />
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <h2 className="text-base sm:text-lg font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent">
                      💡 Available Hints
                    </h2>
                    <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-green-100 border-2 border-green-700 text-xs font-semibold text-green-800">
                      <span>💰</span> {points} pts
                    </span>
                  </div>
                  <HintList
                    hints={puzzle.hints || []}
                    unlocked={hintsUnlocked}
                    remaining={points}
                    onUnlock={handleUnlockHint}
                  />
                </div>
              </div>
            )}
          </section>

          <aside className="space-y-4 sm:space-y-6">
            <ScoreSummary 
              points={points} 
              streak={profile?.current_streak || 0} 
              puzzle={puzzle}
              subscriptionTier={profile?.subscription_tier || 'free'}
            />
            {subscriptionData.cta && <SubscriptionPrompt subscription={subscriptionData} />}
          </aside>
        </motion.main>
      </div>
    </div>
  )
}

