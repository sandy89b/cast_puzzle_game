'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import PuzzleTable from '@/components/admin/PuzzleTable'
import ImportPuzzlesModal from '@/components/admin/ImportPuzzlesModal'

export default function AdminPuzzlesPage() {
  const [loading, setLoading] = useState(true)
  const [puzzles, setPuzzles] = useState<any[]>([])
  const [error, setError] = useState<any>(null)
  const [showImportModal, setShowImportModal] = useState(false)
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
      <div className="min-h-screen text-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-amber-300">Loading...</p>
        </div>
      </div>
    )
  }

  const handleImportSuccess = () => {
    fetchPuzzles()
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-amber-100 mb-2">Puzzle Management</h1>
            <p className="text-amber-300/70">Manage all movie and TV show puzzles</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-950/30 border-2 border-amber-700/60 hover:border-amber-600/80 hover:bg-amber-900/40 text-amber-200 font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-amber-900/20 cursor-pointer"
            >
              <span className="text-amber-400 font-bold text-1xl leading-none">+</span>
              Import from CSV/Excel
            </button>
            <Link
              href="/admin/puzzles/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/30"
            >
              <span className="text-amber-900 font-bold text-xl leading-none">+</span>
              Add New Puzzle
            </Link>
          </div>
        </div>

        {error ? (
          <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 text-red-200">
            Error loading puzzles: {error.message}
          </div>
        ) : (
          <PuzzleTable puzzles={puzzles || []} />
        )}
      </div>

      <ImportPuzzlesModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onSuccess={handleImportSuccess}
      />
    </>
  )
}

