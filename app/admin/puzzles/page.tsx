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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#57bc45]/30 border-t-[#57bc45] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#083c09]">Loading...</p>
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
            <h1 className="text-3xl font-bold text-[#083c09] mb-2">Puzzle Management</h1>
            <p className="text-[#083c09]/70">Manage all movie and TV show puzzles</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#57bc45] hover:border-[#57bc45] hover:bg-[#57bc45]/10 text-[#083c09] font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-[#57bc45]/20 cursor-pointer"
            >
              <span className="text-[#57bc45] font-bold text-1xl leading-none">+</span>
              Import from CSV/Excel
            </button>
            <Link
              href="/admin/puzzles/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#57bc45] to-[#6fd854] hover:from-[#6fd854] hover:to-[#57bc45] text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-[#57bc45]/30"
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

