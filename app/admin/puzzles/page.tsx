'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function AdminPuzzlesPage() {
  const [loading, setLoading] = useState(true)
  const [puzzles, setPuzzles] = useState<any[]>([])
  const [error, setError] = useState<any>(null)
  const supabase = createClient()

  const fetchPuzzles = async () => {
    const { data, error: fetchError } = await supabase
      .from('puzzles')
      .select('*, puzzle_hints(*)')
      .order('created_at', { ascending: false })

    setPuzzles(data || [])
    setError(fetchError)
    setLoading(false)
  }

  useEffect(() => {
    fetchPuzzles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Puzzle Management</h1>
          <p className="text-gray-600">Manage all movie and TV show puzzles</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/puzzles/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-700 to-green-800 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-green-800/30"
          >
            <span className="text-white font-bold text-xl leading-none">+</span>
            Add New Puzzle
          </Link>
        </div>
      </div>

      {error ? (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-xl p-4 text-rose-700">
          Error loading puzzles: {error.message}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border-2 border-green-700 overflow-hidden shadow-lg shadow-green-800/20">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Puzzles ({puzzles.length})
            </h2>
            {puzzles.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No puzzles found</p>
            ) : (
              <div className="space-y-3">
                {puzzles.map((puzzle) => (
                  <div key={puzzle.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                    <div>
                      <h3 className="font-medium text-gray-800">{puzzle.title}</h3>
                      <p className="text-sm text-gray-600">Solution: {puzzle.solution}</p>
                      <p className="text-xs text-gray-500">Status: {puzzle.status}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/puzzles/${puzzle.id}/edit`}
                        className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

