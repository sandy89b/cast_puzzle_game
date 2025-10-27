'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { AdSense, AdBanner } from '@/components/AdSense'

interface ArchivePuzzle {
  id: number
  puzzle_number: number
  title: string
  solution: string
  puzzle_type: string
  difficulty: string
  archive_type: 'daily' | 'subscriber' | 'bonus'
  is_scored: boolean
  released_at: string
  hints: Array<{
    id: number
    sequence: number
    body: string
  }>
}

interface Profile {
  subscription_tier: string
}

export default function ArchivePage() {
  const [puzzles, setPuzzles] = useState<ArchivePuzzle[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<'all' | 'daily' | 'subscriber' | 'bonus'>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const supabase = createClient()

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profileData } = await supabase
          .from('player_profiles')
          .select('subscription_tier')
          .eq('user_id', user.id)
          .single()
        
        setProfile(profileData as Profile | null)
        
        // Load puzzles based on subscription tier
        let query = supabase
          .from('puzzles')
          .select(`
            *,
            hints:puzzle_hints(*)
          `)
          .eq('status', 'archived')
          .order('puzzle_number', { ascending: true })

        if ((profileData as Profile | null)?.subscription_tier === 'free') {
          // Free users can only see daily puzzles
          query = query.eq('archive_type', 'daily')
        }
        // Plus users can see all archive types

        const { data: puzzlesData } = await query
        setPuzzles(puzzlesData || [])
      }
      
      setLoading(false)
    }

    loadData()
  }, [supabase])

  const filteredPuzzles = puzzles.filter(puzzle => {
    const matchesType = selectedType === 'all' || puzzle.archive_type === selectedType
    const matchesSearch = puzzle.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         puzzle.solution.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesType && matchesSearch
  })

  const getArchiveTypeLabel = (type: string) => {
    switch (type) {
      case 'daily': return 'Daily Puzzle'
      case 'subscriber': return 'Subscriber Archive'
      case 'bonus': return 'Bonus Puzzle'
      default: return type
    }
  }

  const getArchiveTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'bg-blue-100 text-blue-800'
      case 'subscriber': return 'bg-green-100 text-green-800'
      case 'bonus': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-700/30 border-t-green-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading archive...</p>
        </div>
      </div>
    )
  }

  // Check if user has access
  if (!profile || profile.subscription_tier === 'free') {
    return (
      <div className="min-h-screen text-gray-800 relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100">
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
        
        <div className="container mx-auto px-4 py-8 sm:py-16 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-green-800 mb-6">Archive Access</h1>
            <div className="bg-white rounded-2xl border-2 border-green-700 p-4 sm:p-8 mb-8 shadow-lg shadow-green-800/20">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">Upgrade to Cast Party Plus</h2>
              <p className="text-gray-600 mb-6">
                Unlock access to hundreds of past puzzles, bonus monthly puzzles, and ad-free gameplay.
              </p>
              <Link 
                href="/subscription"
                className="inline-block bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-green-800/40 hover:shadow-green-800/60 transition-all duration-300 ring-2 ring-green-700/50"
              >
                Upgrade Now
              </Link>
            </div>
            <AdBanner position="bottom" />
          </div>
        </div>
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
        <div className="absolute top-1/3 left-20 text-yellow-300/35">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="currentColor">
            <path d="M20 0 L21 19 L40 20 L21 21 L20 40 L19 21 L0 20 L19 19 Z" />
          </svg>
        </div>
        <div className="absolute bottom-40 right-40 text-yellow-300/40">
          <svg width="55" height="55" viewBox="0 0 55 55" fill="currentColor">
            <path d="M27.5 0 L29 26 L55 27.5 L29 29 L27.5 55 L26 29 L0 27.5 L26 26 Z" />
          </svg>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-6 sm:py-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-green-800 mb-6 sm:mb-8">Puzzle Archive</h1>
          
          {/* Search and Filter */}
          <div className="rounded-2xl sm:rounded-3xl p-2 sm:p-4 mb-6 sm:mb-8">
            <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
              <div className="flex-1">
                <div className="relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search puzzles by title or solution..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-4 bg-gray-50 border border-green-700 rounded-2xl text-gray-800 placeholder-gray-500 focus:outline-none focus:border-green-800 focus:bg-white focus:shadow-lg focus:shadow-green-800/20 transition-all duration-200"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedType('all')}
                  className={`px-4 py-3 rounded-2xl font-medium transition-all duration-200 ${
                    selectedType === 'all' 
                      ? 'bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg shadow-green-800/30' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-400'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setSelectedType('daily')}
                  className={`px-4 py-3 rounded-2xl font-medium transition-all duration-200 ${
                    selectedType === 'daily' 
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-700/30' 
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-400'
                  }`}
                >
                  Daily
                </button>
                <button
                  onClick={() => setSelectedType('subscriber')}
                  className={`px-4 py-3 rounded-2xl font-medium transition-all duration-200 ${
                    selectedType === 'subscriber' 
                      ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg shadow-green-700/30' 
                      : 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-400'
                  }`}
                >
                  Archive
                </button>
                <button
                  onClick={() => setSelectedType('bonus')}
                  className={`px-4 py-3 rounded-2xl font-medium transition-all duration-200 ${
                    selectedType === 'bonus' 
                      ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-700/30' 
                      : 'bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-400'
                  }`}
                >
                  Bonus
                </button>
              </div>
            </div>
          </div>

          {/* Puzzles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredPuzzles.map((puzzle) => (
              <Link
                key={puzzle.id}
                href={`/archive/${puzzle.id}`}
                className="bg-white rounded-2xl border-2 border-green-700 p-6 hover:border-green-800 hover:shadow-lg hover:shadow-green-800/30 transition-all duration-300 group"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-gray-500">
                    #{puzzle.puzzle_number}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getArchiveTypeColor(puzzle.archive_type)}`}>
                    {getArchiveTypeLabel(puzzle.archive_type)}
                  </span>
                </div>
                
                {/* <h3 className="text-lg font-semibold text-[#083c09] mb-2 group-hover:text-[#57bc45] transition-colors">
                  {puzzle.title}
                </h3>
                
                <p className="text-gray-600 text-sm mb-3">
                  {puzzle.solution}
                </p> */}
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className="capitalize">{puzzle.difficulty}</span>
                  <span>{puzzle.is_scored ? 'Scored' : 'Practice'}</span>
                </div>
              </Link>
            ))}
          </div>

          {filteredPuzzles.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-600 text-xl">No puzzles found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
