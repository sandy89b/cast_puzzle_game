import { createServerSupabaseClient } from '@/lib/supabase/server'
import Link from 'next/link'
import PuzzleTable from '@/components/admin/PuzzleTable'

export default async function AdminPuzzlesPage() {
  const supabase = await createServerSupabaseClient()

  const { data: puzzles, error } = await supabase
    .from('puzzles')
    .select('*, puzzle_hints(*)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-amber-100 mb-2">Puzzle Management</h1>
          <p className="text-amber-300/70">Manage all movie and TV show puzzles</p>
        </div>
        <Link
          href="/admin/puzzles/new"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/30"
        >
          <span>➕</span>
          Add New Puzzle
        </Link>
      </div>

      {error ? (
        <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 text-red-200">
          Error loading puzzles: {error.message}
        </div>
      ) : (
        <PuzzleTable puzzles={puzzles || []} />
      )}
    </div>
  )
}

