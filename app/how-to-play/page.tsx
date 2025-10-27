'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function HowToPlay() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Check auth status
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-700/30 border-t-green-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-800 relative overflow-hidden">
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
        <div className="absolute top-60 left-16 text-yellow-300/25">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="currentColor">
            <path d="M20 0 L21 19 L40 20 L21 21 L20 40 L19 21 L0 20 L19 19 Z" />
          </svg>
        </div>
        <div className="absolute bottom-20 left-48 text-yellow-300/35">
          <svg width="35" height="35" viewBox="0 0 35 35" fill="currentColor">
            <path d="M17.5 0 L18 17 L35 17.5 L18 18 L17.5 35 L17 18 L0 17.5 L17 17 Z" />
          </svg>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header */}
        <motion.div
          className="text-center mb-8 sm:mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-800 via-green-700 to-green-800 bg-clip-text text-transparent mb-4">
            🎬 How to Play Cast Party
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-gray-600 max-w-2xl mx-auto px-4">
            Master the art of movie title guessing with our daily puzzle game. Learn the rules, strategies, and tips to maximize your score!
          </p>
        </motion.div>

        {/* Game Overview */}
        <motion.section
          className="mb-8 sm:mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-green-700 p-4 sm:p-6 lg:p-8 backdrop-blur-sm shadow-lg shadow-green-800/20">
            <h2 className="text-xl sm:text-2xl font-bold text-green-800 mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
              <span className="text-2xl sm:text-3xl">🎬</span>
              Game Overview
            </h2>
            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-4">
                 <div className="flex items-start gap-3">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-1">Daily Challenge</h3>
                    <p className="text-gray-800/70 text-sm">One new movie or TV show puzzle every day. Test your knowledge of cinema!</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⏱️</span>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-1">Time Pressure</h3>
                    <p className="text-gray-800/70 text-sm">Solve quickly to earn bonus points and climb the leaderboard.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💡</span>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-1">Smart Hints</h3>
                    <p className="text-gray-800/70 text-sm">Use actor hints strategically - they cost points but can save your streak!</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🏆</span>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-1">Competition</h3>
                    <p className="text-gray-800/70 text-sm">Compete with players worldwide and maintain your daily streak.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Step by Step Guide */}
        <motion.section
          className="mb-8 sm:mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h2 className="text-xl sm:text-2xl font-bold text-green-800 mb-6 sm:mb-8 flex items-center gap-2 sm:gap-3">
            <span className="text-2xl sm:text-3xl">📋</span>
            Step-by-Step Guide
          </h2>
          
          <div className="space-y-4 sm:space-y-6">
            {/* Step 1 */}
            <div className="bg-white rounded-2xl border-2 border-green-700 p-6 shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-green-700 to-green-800 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Start Your Game</h3>
                  <p className="text-gray-800/70 mb-4">Each day brings a new puzzle. You'll see the category (like "1990s Movie" or "TV Show") and a masked title with only punctuation visible.</p>
                  <div className="bg-green-50 rounded-lg p-4 border-1 border-green-700">
                    <p className="text-green-800 font-mono text-lg font-bold">_ _ _ _   _ _   _ _ _   _ _ _ _ _ _</p>
                    <p className="text-gray-800 text-sm mt-2">Example: "Back to the Future"</p>
                  </div>
                  <div className="mt-4 bg-blue-50 rounded-lg p-4 border-1 border-blue-400">
                    <p className="text-blue-800 font-semibold mb-2">💡 Multi-Word Puzzle Tip:</p>
                    <p className="text-gray-800 text-sm">For multi-word titles, the color coding helps you identify which word a letter belongs to!</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-2xl border-2 border-green-700 p-6 shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-green-700 to-green-800 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Make Your Guess & Read the Colors</h3>
                  <p className="text-gray-800/70 mb-4">You have <strong className="text-green-800">2 attempts</strong> to guess the correct title. After each guess, tile colors give you clues:</p>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#57bc45] via-[#6fd854] to-[#57bc45] border-2 border-[#57bc45] flex items-center justify-center text-white font-bold">A</div>
                      <p className="text-sm text-gray-800"><strong className="text-green-700">Green:</strong> Correct letter in correct position</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 border-2 border-yellow-500 flex items-center justify-center text-[#083c09] font-bold">B</div>
                      <p className="text-sm text-gray-800"><strong className="text-yellow-600">Yellow:</strong> Letter is in the <em>same word</em> but wrong position</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 border-2 border-orange-500 flex items-center justify-center text-white font-bold">C</div>
                      <p className="text-sm text-gray-800"><strong className="text-orange-600">Orange:</strong> Letter exists but in a <em>different word</em></p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-400 to-gray-500 border-2 border-gray-300 flex items-center justify-center text-white font-bold">D</div>
                      <p className="text-sm text-gray-800"><strong className="text-gray-600">Gray:</strong> Letter not in the answer</p>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border-1 border-green-700">
                    <div className="flex gap-2 mb-2">
                      <div className="bg-green-100 border-2 border-green-700 rounded px-3 py-1 text-sm text-gray-800 font-medium">Attempt 1/2</div>
                      <div className="bg-yellow-100 border-2 border-yellow-400 rounded px-3 py-1 text-sm text-yellow-700 font-medium">100 pts</div>
                    </div>
                    <input 
                      type="text" 
                      placeholder="Enter your guess..." 
                      className="w-full bg-white border-2 border-green-700 rounded-lg px-3 py-2 text-gray-800 placeholder-gray-400"
                      disabled
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-2xl border-2 border-green-700 p-6 shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-green-700 to-green-800 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Use Hints Wisely</h3>
                  <p className="text-gray-800/70 mb-4">Stuck? Buy hints to reveal actors/actresses from the movie or TV show. The more costly the hint, the more well known the actor/actress!</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-green-50 rounded-lg p-3 border-1 border-green-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-green-800 font-semibold">Hint 1</span>
                        <span className="text-yellow-700 text-sm font-medium">-5 pts</span>
                      </div>
                      <p className="text-gray-800 text-sm">Lea Thompson</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3 border-1 border-green-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-green-800 font-semibold">Hint 2</span>
                        <span className="text-yellow-700 text-sm font-medium">-10 pts</span>
                      </div>
                      <p className="text-gray-800 text-sm">Christopher Lloyd</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3 border-1 border-green-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-green-800 font-semibold">Hint 3</span>
                        <span className="text-yellow-700 text-sm font-medium">-15 pts</span>
                      </div>
                      <p className="text-gray-800 text-sm">Michael J. Fox</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white rounded-2xl border-2 border-green-700 p-6 shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-green-700 to-green-800 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Score & Compete</h3>
                  <p className="text-gray-800/70 mb-4">Earn points for correct guesses, speed bonuses, and daily streaks. See how you rank against other players!</p>
                  <div className="bg-green-50 rounded-lg p-4 border-1 border-green-700">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-green-800">95</div>
                        <div className="text-gray-800 text-sm">Final Score</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-800">7</div>
                        <div className="text-gray-800 text-sm">Day Streak</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Scoring System */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h2 className="text-2xl font-bold text-green-800 mb-8 flex items-center gap-3">
            <span className="text-3xl">💰</span>
            Scoring System
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Starting Points */}
            <div className="bg-white rounded-2xl border-2 border-green-700 p-6 shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">🎯</span>
                Starting Points
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-800/20">
                  <span className="text-gray-800">Free Players</span>
                  <span className="text-green-800 font-bold">100 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-100 rounded-lg border-2 border-green-700">
                  <span className="text-gray-800 font-medium">Subscribers</span>
                  <span className="text-green-800 font-bold">125 pts</span>
                </div>
              </div>
            </div>

            {/* Point Deductions */}
            <div className="bg-white rounded-2xl border-2 border-green-700 p-6 shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">➖</span>
                Point Deductions
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border-2 border-red-300">
                  <span className="text-gray-800">Wrong Guess</span>
                  <span className="text-red-600 font-bold">-5 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-300">
                  <span className="text-gray-800">Hint 1</span>
                  <span className="text-yellow-700 font-bold">-5 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-300">
                  <span className="text-gray-800">Hint 2</span>
                  <span className="text-yellow-700 font-bold">-10 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-300">
                  <span className="text-gray-800">Hint 3</span>
                  <span className="text-yellow-700 font-bold">-15 pts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bonuses */}
          <div className="mt-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border-2 border-green-800 p-6 shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-2xl">✨</span>
              Bonus Points
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-lg border border-green-700">
                <div className="text-2xl mb-2">⚡</div>
                <div className="text-green-800 font-bold mb-1">Speed Bonus</div>
                <div className="text-gray-800/70 text-sm">+10 pts for solving under 30 seconds</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-green-700">
                <div className="text-2xl mb-2">🎯</div>
                <div className="text-green-800 font-bold mb-1">First Try</div>
                <div className="text-gray-800/70 text-sm">+10 pts for correct first guess</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-green-700">
                <div className="text-2xl mb-2">🔥</div>
                <div className="text-green-800 font-bold mb-1">Streak Bonus</div>
                <div className="text-gray-800/70 text-sm">+5 pts per day (subscribers only)</div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Tips & Strategies */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-green-800 mb-8 flex items-center gap-3">
            <span className="text-3xl">💡</span>
            Pro Tips & Strategies
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-white rounded-xl border-2 border-green-700 p-4 shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <span className="text-xl">🎯</span>
                  Start Smart
                </h4>
                <p className="text-gray-800/70 text-sm">Look at the category and visible punctuation first. "The" and "A" are common words that can help narrow down possibilities.</p>
              </div>
              
              <div className="bg-white rounded-xl border-2 border-green-700 p-4 shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <span className="text-xl">⏰</span>
                  Time Management
                </h4>
                <p className="text-gray-800/70 text-sm">Don't rush your first guess. Take time to think, but remember speed bonuses reward quick solves!</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-white rounded-xl border-2 border-green-700 p-4 shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <span className="text-xl">💎</span>
                  Hint Strategy
                </h4>
                <p className="text-gray-800/70 text-sm">Use hints when you're stuck, but remember they cost points. Sometimes it's better to guess wrong than waste points on hints.</p>
              </div>
              
              <div className="bg-white rounded-xl border-2 border-green-700 p-4 shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <span className="text-xl">📚</span>
                  Learn Patterns
                </h4>
                <p className="text-gray-800/70 text-sm">Pay attention to common movie title patterns, especially in specific decades or genres mentioned in the category.</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Subscription Benefits */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h2 className="text-2xl font-bold text-green-800 mb-8 flex items-center gap-3">
            <span className="text-3xl">⭐</span>
            Why Subscribe?
          </h2>
          
          <div className="bg-white rounded-3xl border-2 border-green-700 p-8 shadow-lg">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🚫</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">Ad-Free Experience</h3>
                    <p className="text-gray-800/70 text-sm">Play without interruptions and focus on the puzzle.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📚</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">Full Archive Access</h3>
                    <p className="text-gray-800/70 text-sm">Play any past puzzle for practice and fun.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎁</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">Monthly Bonus Puzzles</h3>
                    <p className="text-gray-800/70 text-sm">5 new archive puzzles added every month.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">💰</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">Bonus Starting Points</h3>
                    <p className="text-gray-800/70 text-sm">Start with 125 points instead of 100.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🔥</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">Streak Bonuses</h3>
                    <p className="text-gray-800/70 text-sm">Earn +5 points per day for maintaining streaks.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🏆</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">Premium Leaderboards</h3>
                    <p className="text-gray-800/70 text-sm">Compete in subscriber-only rankings.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <Link
                href="/subscription"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-800/30 hover:shadow-green-800/50 transition-all duration-300 ring-1 ring-green-700/50"
              >
                <span className="text-xl">✨</span>
                Upgrade to Cast Party Plus
              </Link>
            </div>
          </div>
        </motion.section>

        {/* Call to Action */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <div className="bg-white rounded-3xl border-2 border-green-700 p-8 shadow-lg">
            <h2 className="text-3xl font-bold text-green-800 mb-4">✨ Ready to Play?</h2>
            <p className="text-gray-800/70 mb-6 max-w-2xl mx-auto">
              Now that you know how to play, it's time to test your movie knowledge! Start with today's puzzle and see how you stack up against other players.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-800/30 hover:shadow-green-800/50 transition-all duration-300 ring-1 ring-green-700/50"
              >
                <span className="text-xl">🎬</span>
                Play Today's Puzzle
              </Link>
              {user ? (
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 px-8 py-4 border-2 border-green-700 bg-white hover:bg-green-50 text-gray-800 font-semibold rounded-2xl transition-all duration-300 cursor-pointer"
                >
                  <span className="text-xl">👋</span>
                  Logout
                </button>
              ) : (
                <Link
                  href="/auth/register"
                  className="inline-flex items-center gap-2 px-8 py-4 border-2 border-green-700 bg-white hover:bg-green-50 text-gray-800 font-semibold rounded-2xl transition-all duration-300"
                >
                  <span className="text-xl">👤</span>
                  Create Account
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
