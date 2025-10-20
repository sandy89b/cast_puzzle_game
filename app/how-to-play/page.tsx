'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function HowToPlay() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading to show spinner during navigation
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen text-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-amber-300">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-amber-950/20 to-black text-amber-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-4">
            How to Play Cast Party
          </h1>
          <p className="text-lg text-amber-200/70 max-w-2xl mx-auto">
            Master the art of movie title guessing with our daily puzzle game. Learn the rules, strategies, and tips to maximize your score!
          </p>
        </motion.div>

        {/* Game Overview */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent rounded-3xl border-2 border-amber-900/40 p-8 backdrop-blur-sm shadow-lg shadow-amber-950/20">
            <h2 className="text-2xl font-bold text-amber-300 mb-6 flex items-center gap-3">
              <span className="text-3xl">🎬</span>
              Game Overview
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <h3 className="font-semibold text-amber-200 mb-1">Daily Challenge</h3>
                    <p className="text-amber-200/70 text-sm">One new movie or TV show puzzle every day. Test your knowledge of cinema!</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⏱️</span>
                  <div>
                    <h3 className="font-semibold text-amber-200 mb-1">Time Pressure</h3>
                    <p className="text-amber-200/70 text-sm">Solve quickly to earn bonus points and climb the leaderboard.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💡</span>
                  <div>
                    <h3 className="font-semibold text-amber-200 mb-1">Smart Hints</h3>
                    <p className="text-amber-200/70 text-sm">Use actor hints strategically - they cost points but can save your streak!</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🏆</span>
                  <div>
                    <h3 className="font-semibold text-amber-200 mb-1">Competition</h3>
                    <p className="text-amber-200/70 text-sm">Compete with players worldwide and maintain your daily streak.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Step by Step Guide */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold text-amber-300 mb-8 flex items-center gap-3">
            <span className="text-3xl">📋</span>
            Step-by-Step Guide
          </h2>
          
          <div className="space-y-6">
            {/* Step 1 */}
            <div className="bg-gradient-to-r from-amber-950/20 to-transparent rounded-2xl border border-amber-900/30 p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-black font-bold text-sm">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-amber-200 mb-2">Start Your Game</h3>
                  <p className="text-amber-200/70 mb-4">Each day brings a new puzzle. You'll see the category (like "1990s Movie" or "TV Show") and a masked title with only punctuation visible.</p>
                  <div className="bg-black/30 rounded-lg p-4 border border-amber-900/30">
                    <p className="text-amber-300 font-mono text-lg">_ _ _ _   _ _   _ _ _   _ _ _ _ _ _</p>
                    <p className="text-amber-400 text-sm mt-2">Example: "Back to the Future"</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-gradient-to-r from-amber-950/20 to-transparent rounded-2xl border border-amber-900/30 p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-black font-bold text-sm">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-amber-200 mb-2">Make Your Guess</h3>
                  <p className="text-amber-200/70 mb-4">You have <strong className="text-amber-300">2 attempts</strong> to guess the correct title. Type your answer and submit!</p>
                  <div className="bg-black/30 rounded-lg p-4 border border-amber-900/30">
                    <div className="flex gap-2 mb-2">
                      <div className="bg-amber-600/20 border border-amber-500/40 rounded px-3 py-1 text-sm text-amber-300">Attempt 1/2</div>
                      <div className="bg-amber-600/20 border border-amber-500/40 rounded px-3 py-1 text-sm text-amber-300">100 pts</div>
                    </div>
                    <input 
                      type="text" 
                      placeholder="Enter your guess..." 
                      className="w-full bg-transparent border border-amber-700/50 rounded-lg px-3 py-2 text-amber-100 placeholder-amber-500/50"
                      disabled
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-gradient-to-r from-amber-950/20 to-transparent rounded-2xl border border-amber-900/30 p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-black font-bold text-sm">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-amber-200 mb-2">Use Hints Wisely</h3>
                  <p className="text-amber-200/70 mb-4">Stuck? Buy hints to reveal actor names from the movie/show. Each hint costs points, so use them strategically!</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-black/30 rounded-lg p-3 border border-amber-900/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-amber-300 font-semibold">Hint 1</span>
                        <span className="text-amber-400 text-sm">-5 pts</span>
                      </div>
                      <p className="text-amber-200/70 text-sm">Michael J. Fox</p>
                    </div>
                    <div className="bg-black/30 rounded-lg p-3 border border-amber-900/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-amber-300 font-semibold">Hint 2</span>
                        <span className="text-amber-400 text-sm">-10 pts</span>
                      </div>
                      <p className="text-amber-200/70 text-sm">Christopher Lloyd</p>
                    </div>
                    <div className="bg-black/30 rounded-lg p-3 border border-amber-900/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-amber-300 font-semibold">Hint 3</span>
                        <span className="text-amber-400 text-sm">-15 pts</span>
                      </div>
                      <p className="text-amber-200/70 text-sm">Robert Zemeckis</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-gradient-to-r from-amber-950/20 to-transparent rounded-2xl border border-amber-900/30 p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-black font-bold text-sm">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-amber-200 mb-2">Score & Compete</h3>
                  <p className="text-amber-200/70 mb-4">Earn points for correct guesses, speed bonuses, and daily streaks. See how you rank against other players!</p>
                  <div className="bg-black/30 rounded-lg p-4 border border-amber-900/30">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-amber-300">95</div>
                        <div className="text-amber-400 text-sm">Final Score</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-amber-300">7</div>
                        <div className="text-amber-400 text-sm">Day Streak</div>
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
          <h2 className="text-2xl font-bold text-amber-300 mb-8 flex items-center gap-3">
            <span className="text-3xl">💰</span>
            Scoring System
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Starting Points */}
            <div className="bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent rounded-2xl border-2 border-amber-900/40 p-6">
              <h3 className="text-xl font-semibold text-amber-200 mb-4 flex items-center gap-2">
                <span className="text-2xl">🎯</span>
                Starting Points
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
                  <span className="text-amber-200">Free Players</span>
                  <span className="text-amber-300 font-bold">100 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-600/20 to-amber-700/10 rounded-lg border border-amber-500/30">
                  <span className="text-amber-200">Subscribers</span>
                  <span className="text-amber-300 font-bold">125 pts</span>
                </div>
              </div>
            </div>

            {/* Point Deductions */}
            <div className="bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent rounded-2xl border-2 border-amber-900/40 p-6">
              <h3 className="text-xl font-semibold text-amber-200 mb-4 flex items-center gap-2">
                <span className="text-2xl">➖</span>
                Point Deductions
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-900/20 rounded-lg border border-red-500/30">
                  <span className="text-amber-200">Wrong Guess</span>
                  <span className="text-red-300 font-bold">-5 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-900/20 rounded-lg border border-amber-500/30">
                  <span className="text-amber-200">Hint 1</span>
                  <span className="text-amber-300 font-bold">-5 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-900/20 rounded-lg border border-amber-500/30">
                  <span className="text-amber-200">Hint 2</span>
                  <span className="text-amber-300 font-bold">-10 pts</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-900/20 rounded-lg border border-amber-500/30">
                  <span className="text-amber-200">Hint 3</span>
                  <span className="text-amber-300 font-bold">-15 pts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bonuses */}
          <div className="mt-6 bg-gradient-to-br from-green-950/30 via-green-950/10 to-transparent rounded-2xl border-2 border-green-900/40 p-6">
            <h3 className="text-xl font-semibold text-green-200 mb-4 flex items-center gap-2">
              <span className="text-2xl">✨</span>
              Bonus Points
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-black/20 rounded-lg">
                <div className="text-2xl mb-2">⚡</div>
                <div className="text-green-300 font-bold mb-1">Speed Bonus</div>
                <div className="text-green-400 text-sm">+10 pts for solving under 30 seconds</div>
              </div>
              <div className="text-center p-4 bg-black/20 rounded-lg">
                <div className="text-2xl mb-2">🎯</div>
                <div className="text-green-300 font-bold mb-1">First Try</div>
                <div className="text-green-400 text-sm">+10 pts for correct first guess</div>
              </div>
              <div className="text-center p-4 bg-black/20 rounded-lg">
                <div className="text-2xl mb-2">🔥</div>
                <div className="text-green-300 font-bold mb-1">Streak Bonus</div>
                <div className="text-green-400 text-sm">+5 pts per day (subscribers only)</div>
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
          <h2 className="text-2xl font-bold text-amber-300 mb-8 flex items-center gap-3">
            <span className="text-3xl">💡</span>
            Pro Tips & Strategies
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-blue-950/20 to-transparent rounded-xl border border-blue-900/30 p-4">
                <h4 className="font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <span className="text-xl">🎯</span>
                  Start Smart
                </h4>
                <p className="text-blue-200/70 text-sm">Look at the category and visible punctuation first. "The" and "A" are common words that can help narrow down possibilities.</p>
              </div>
              
              <div className="bg-gradient-to-r from-purple-950/20 to-transparent rounded-xl border border-purple-900/30 p-4">
                <h4 className="font-semibold text-purple-200 mb-2 flex items-center gap-2">
                  <span className="text-xl">⏰</span>
                  Time Management
                </h4>
                <p className="text-purple-200/70 text-sm">Don't rush your first guess. Take time to think, but remember speed bonuses reward quick solves!</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-green-950/20 to-transparent rounded-xl border border-green-900/30 p-4">
                <h4 className="font-semibold text-green-200 mb-2 flex items-center gap-2">
                  <span className="text-xl">💎</span>
                  Hint Strategy
                </h4>
                <p className="text-green-200/70 text-sm">Use hints when you're stuck, but remember they cost points. Sometimes it's better to guess wrong than waste points on hints.</p>
              </div>
              
              <div className="bg-gradient-to-r from-orange-950/20 to-transparent rounded-xl border border-orange-900/30 p-4">
                <h4 className="font-semibold text-orange-200 mb-2 flex items-center gap-2">
                  <span className="text-xl">📚</span>
                  Learn Patterns
                </h4>
                <p className="text-orange-200/70 text-sm">Pay attention to common movie title patterns, especially in specific decades or genres mentioned in the category.</p>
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
          <h2 className="text-2xl font-bold text-amber-300 mb-8 flex items-center gap-3">
            <span className="text-3xl">⭐</span>
            Why Subscribe?
          </h2>
          
          <div className="bg-gradient-to-br from-amber-600/20 via-amber-700/10 to-transparent rounded-3xl border-2 border-amber-500/40 p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🚫</span>
                  <div>
                    <h3 className="font-semibold text-amber-200">Ad-Free Experience</h3>
                    <p className="text-amber-200/70 text-sm">Play without interruptions and focus on the puzzle.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📚</span>
                  <div>
                    <h3 className="font-semibold text-amber-200">Full Archive Access</h3>
                    <p className="text-amber-200/70 text-sm">Play any past puzzle for practice and fun.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎁</span>
                  <div>
                    <h3 className="font-semibold text-amber-200">Monthly Bonus Puzzles</h3>
                    <p className="text-amber-200/70 text-sm">5 new archive puzzles added every month.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">💰</span>
                  <div>
                    <h3 className="font-semibold text-amber-200">Bonus Starting Points</h3>
                    <p className="text-amber-200/70 text-sm">Start with 125 points instead of 100.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🔥</span>
                  <div>
                    <h3 className="font-semibold text-amber-200">Streak Bonuses</h3>
                    <p className="text-amber-200/70 text-sm">Earn +5 points per day for maintaining streaks.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🏆</span>
                  <div>
                    <h3 className="font-semibold text-amber-200">Premium Leaderboards</h3>
                    <p className="text-amber-200/70 text-sm">Compete in subscriber-only rankings.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <Link
                href="/subscription"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold rounded-2xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 ring-1 ring-amber-400/50"
              >
                <span className="text-xl">⭐</span>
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
          <div className="bg-gradient-to-br from-amber-950/30 via-amber-950/10 to-transparent rounded-3xl border-2 border-amber-900/40 p-8">
            <h2 className="text-3xl font-bold text-amber-300 mb-4">Ready to Play?</h2>
            <p className="text-amber-200/70 mb-6 max-w-2xl mx-auto">
              Now that you know how to play, it's time to test your movie knowledge! Start with today's puzzle and see how you stack up against other players.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:via-amber-500 hover:to-amber-400 text-black font-bold rounded-2xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 ring-1 ring-amber-400/50"
              >
                <span className="text-xl">🎬</span>
                Play Today's Puzzle
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 px-8 py-4 border-2 border-amber-500/40 bg-amber-950/30 hover:bg-amber-900/40 text-amber-200 font-semibold rounded-2xl transition-all duration-300"
              >
                <span className="text-xl">👤</span>
                Create Account
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
