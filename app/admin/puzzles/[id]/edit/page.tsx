import { createServerSupabaseClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PuzzleEditForm from '@/components/admin/PuzzleEditForm'

export default async function EditPuzzlePage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerSupabaseClient()
  const { id } = await params
  const puzzleId = parseInt(id)

  const { data: puzzle, error } = await supabase
    .from('puzzles')
    .select('*, puzzle_hints(*)')
    .eq('id', puzzleId)
    .single()

  if (error || !puzzle) {
    redirect('/admin/puzzles')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-amber-100 mb-2">Edit Puzzle</h1>
        <p className="text-amber-300/70">Update puzzle details and hints</p>
      </div>

      <PuzzleEditForm puzzle={puzzle} />
    </div>
  )
}

