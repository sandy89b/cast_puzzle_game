'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface ArchivePuzzle {
  id: number
  puzzle_number: number
  title: string
  solution: string
  puzzle_type: string
  difficulty: string
  archive_type: 'daily' | 'subscriber' | 'bonus'
  is_scored: boolean
  hints: Array<{
    id: number
    sequence: number
    body: string
    cost: number
  }>
}

export default function ArchivePuzzlePage() {
  const [puzzle, setPuzzle] = useState<ArchivePuzzle | null>(null)
  const [loading, setLoading] = useState(true)
  const [guess, setGuess] = useState('')
  const [guesses, setGuesses] = useState<string[]>([])
  const [revealedHints, setRevealedHints] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const loadPuzzle = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/auth/login')
        return
      }

      const { data: puzzleData } = await supabase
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
      const { data: profile } = await supabase
        .from('player_profiles')
        .select('subscription_tier')
        .eq('user_id', user.id)
        .single()

      if ((puzzleData as any).archive_type !== 'daily' && (profile as any)?.subscription_tier !== 'plus') {
        router.push('/archive')
        return
      }

      setPuzzle(puzzleData)
      setLoading(false)
    }

    loadPuzzle()
  }, [params.id, supabase, router])

  const normalizeGuess = (text: string) => {
    return text.toUpperCase().replace(/[^A-Z0-9]/g, '')
  }

  const handleGuess = () => {
    if (!puzzle || solved) return

    const normalizedGuess = normalizeGuess(guess)
    const normalizedSolution = normalizeGuess(puzzle.solution)
    
    if (normalizedGuess === normalizedSolution) {
      setSolved(true)
      setShowSolution(true)
    } else {
      setGuesses([...guesses, guess])
      if (guesses.length >= 1) { // 2 total attempts
        setShowSolution(true)
      }
    }
    
    setGuess('')
  }

  const revealHint = (hintId: number) => {
    if (!revealedHints.includes(hintId)) {
      setRevealedHints([...revealedHints, hintId])
    }
  }

  const getMaskedTitle = () => {
    if (!puzzle) return ''
    
    return puzzle.solution.split('').map((char, index) => {
      if (/[A-Z]/.test(char)) {
        return '_'
      }
      return char
    }).join('')
  }

  if (loading) {
    return (
      <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4] flex items-center justify-center">
        <div className="text-gray-800 text-xl">Loading puzzle...</div>
      </div>
    )
  }

  if (!puzzle) {
    return (
      <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4] flex items-center justify-center">
        <div className="text-gray-800 text-xl">Puzzle not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-[#f5f3f0] via-[#fefefe] to-[#f9f7f4]">
      {/* Decorative Stars Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-32 text-yellow-300/40">
          <svg width="60" height="60" viewBox="0 0 60 60" fill="currentColor">
            <path d="M30 0 L32 28 L60 30 L32 32 L30 60 L28 32 L0 30 L28 28 Z" />
          </svg>
        </div>
        <div className="absolute top-32 right-48 text-yellow-300/30">
          <svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor">
            <path d="M15 0 L16 14 L30 15 L16 16 L15 30 L14 16 L0 15 L14 14 Z" />
          </svg>
        </div>
        <div className="absolute bottom-40 right-40 text-yellow-300/40">
          <svg width="55" height="55" viewBox="0 0 55 55" fill="currentColor">
            <path d="M27.5 0 L29 26 L55 27.5 L29 29 L27.5 55 L26 29 L0 27.5 L26 26 Z" />
          </svg>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Link 
              href="/archive"
              className="text-[#57bc45] hover:text-[#083c09] transition-colors font-medium"
            >
              ← Back to Archive
            </Link>
            <div className="text-sm text-gray-500">
              #{puzzle.puzzle_number} • {puzzle.archive_type}
            </div>
          </div>

          {/* Puzzle Info */}
          <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 p-6 mb-8 shadow-lg shadow-green-300/30">
            <h1 className="text-3xl font-bold text-[#083c09] mb-4">{puzzle.title}</h1>
            <div className="text-lg text-gray-700 mb-6 font-mono tracking-wider">
              {showSolution ? puzzle.solution : getMaskedTitle()}
            </div>
            
            {!puzzle.is_scored && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
                <p className="text-blue-700 text-sm">
                  🎯 Practice Mode - This puzzle doesn't affect your score
                </p>
              </div>
            )}
          </div>

          {/* Hints */}
          <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 p-6 mb-8 shadow-lg shadow-green-300/30">
            <h2 className="text-xl font-semibold text-[#083c09] mb-4">Hints</h2>
            <div className="space-y-3">
              {puzzle.hints.map((hint, index) => (
                <div key={hint.id} className="flex items-center gap-3">
                  <button
                    onClick={() => revealHint(hint.id)}
                    disabled={revealedHints.includes(hint.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      revealedHints.includes(hint.id)
                        ? 'bg-[#57bc45] text-white shadow-lg shadow-[#57bc45]/40'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-200'
                    }`}
                  >
                    Hint {index + 1}
                  </button>
                  {revealedHints.includes(hint.id) && (
                    <span className="text-gray-700">{hint.body}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Guess Input */}
          {!solved && guesses.length < 2 && (
            <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 p-6 mb-8 shadow-lg shadow-green-300/30">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  placeholder="Enter your guess..."
                  className="flex-1 px-4 py-2 bg-gray-50 text-gray-800 rounded-xl border-2 border-gray-200 focus:border-[#57bc45] focus:outline-none transition-colors"
                  onKeyPress={(e) => e.key === 'Enter' && handleGuess()}
                />
                <button
                  onClick={handleGuess}
                  className="px-6 py-2 bg-[#57bc45] hover:bg-[#083c09] text-white font-semibold rounded-xl transition-colors shadow-lg shadow-[#57bc45]/40"
                >
                  Guess
                </button>
              </div>
              <p className="text-gray-500 text-sm mt-2">
                Attempts: {guesses.length}/2
              </p>
            </div>
          )}

          {/* Result */}
          {(solved || showSolution) && (
            <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 p-6 mb-8 shadow-lg shadow-green-300/30">
              <h2 className="text-xl font-semibold text-[#083c09] mb-4">
                {solved ? '🎉 Correct!' : 'Game Over'}
              </h2>
              <p className="text-gray-700 mb-4">
                The answer was: <span className="font-mono text-[#57bc45]">{puzzle.solution}</span>
              </p>
              {guesses.length > 0 && (
                <div className="mb-4">
                  <p className="text-gray-500 text-sm mb-2">Your guesses:</p>
                  <ul className="space-y-1">
                    {guesses.map((g, index) => (
                      <li key={index} className="text-gray-700 font-mono">
                        {index + 1}. {g}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-center gap-4">
            <Link
              href="/archive"
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors border-2 border-gray-200"
            >
              Back to Archive
            </Link>
            <Link
              href="/"
              className="px-6 py-3 bg-[#57bc45] hover:bg-[#083c09] text-white rounded-xl transition-colors shadow-lg shadow-[#57bc45]/40"
            >
              Play Today's Puzzle
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
