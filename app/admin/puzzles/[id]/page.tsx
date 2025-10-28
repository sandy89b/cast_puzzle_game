'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

export default function ViewPuzzlePage() {
  const [loading, setLoading] = useState(true)
  const [puzzle, setPuzzle] = useState<any>(null)
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()

  useEffect(() => {
    const fetchPuzzle = async () => {
      const id = params.id as string
      const puzzleId = parseInt(id)

      const { data, error } = await supabase
        .from('puzzles')
        .select(`
          *,
          puzzle_hints (
            id,
            sequence,
            label,
            body,
            cost
          )
        `)
        .eq('id', puzzleId)
        .single()

      if (error || !data) {
        console.error('Error fetching puzzle:', error)
        router.push('/admin/puzzles')
        return
      }

      // Sort hints by sequence for consistency
      if ((data as any).puzzle_hints && Array.isArray((data as any).puzzle_hints)) {
        (data as any).puzzle_hints.sort((a: any, b: any) => a.sequence - b.sequence)
      }

      setPuzzle(data)
      setLoading(false)
    }

    fetchPuzzle()
  }, [params.id, router, supabase])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-green-700 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading puzzle...</p>
        </div>
      </div>
    )
  }

  if (!puzzle) {
    return null
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      draft: 'bg-gray-100 text-gray-700 border-gray-300',
      scheduled: 'bg-blue-100 text-blue-700 border-blue-300',
      live: 'bg-green-100 text-green-700 border-green-300',
      archived: 'bg-purple-100 text-purple-700 border-purple-300',
    }
    return badges[status as keyof typeof badges] || badges.draft
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-gray-800">Puzzle Details</h1>
            <span className={`px-4 py-1.5 text-sm font-semibold rounded-full border ${getStatusBadge(puzzle.status)}`}>
              {puzzle.status}
            </span>
          </div>
          <p className="text-gray-600">View puzzle information and hints</p>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/admin/puzzles/${puzzle.id}/edit`}
            className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-green-700/30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Puzzle
          </Link>
          <Link
            href="/admin/puzzles"
            className="inline-flex items-center gap-2 px-5 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-xl transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to List
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Basic Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Title</label>
                <p className="text-lg text-gray-900 font-medium">{puzzle.title}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-600 block mb-1">Solution</label>
                <p className="text-lg text-gray-900 font-mono bg-green-50 px-4 py-3 rounded-xl border-2 border-green-200">
                  {puzzle.solution}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Type</label>
                  <p className="text-gray-900">{puzzle.puzzle_type === 'tv_show' ? 'TV Show' : 'Movie'}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600 block mb-1">Difficulty</label>
                  <p className="text-gray-900">{puzzle.difficulty || 'Standard'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Hints Section */}
          <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Hints ({puzzle.puzzle_hints?.length || 0})
            </h2>
            {puzzle.puzzle_hints && puzzle.puzzle_hints.length > 0 ? (
              <div className="space-y-3">
                {puzzle.puzzle_hints
                  .sort((a: any, b: any) => a.sequence - b.sequence)
                  .map((hint: any) => (
                    <div key={hint.id} className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-gray-800">
                          Hint {hint.sequence}
                        </span>
                        <span className="text-sm font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full border border-green-200">
                          {hint.cost} points
                        </span>
                      </div>
                      <p className="text-gray-900">{hint.body}</p>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No hints configured</p>
            )}
          </div>
        </div>

        {/* Right Column - Metadata */}
        <div className="space-y-6">
          {/* Game Settings */}
          <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Game Settings
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Starting Points</span>
                <span className="font-bold text-gray-900">{puzzle.starting_points}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Hint Allowance</span>
                <span className="font-bold text-gray-900">{puzzle.hint_allowance}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Status</span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${getStatusBadge(puzzle.status)}`}>
                  {puzzle.status}
                </span>
              </div>
            </div>
          </div>

          {/* Publishing Info */}
          <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Publishing
            </h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-gray-600 block mb-1">Publish Date</span>
                <span className="text-gray-900 font-medium">
                  {puzzle.publish_at ? new Date(puzzle.publish_at).toLocaleString() : 'Not scheduled'}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-600 block mb-1">Created</span>
                <span className="text-gray-900 text-sm">
                  {new Date(puzzle.created_at).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-600 block mb-1">Last Updated</span>
                <span className="text-gray-900 text-sm">
                  {new Date(puzzle.updated_at).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Puzzle ID */}
          <div className="bg-gray-50 rounded-2xl p-4 border-2 border-gray-200">
            <span className="text-xs text-gray-500 block mb-1">Puzzle ID</span>
            <span className="text-lg font-mono font-bold text-gray-800">#{puzzle.id}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

