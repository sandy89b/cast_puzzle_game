'use client'

import PuzzleForm from '@/components/admin/PuzzleForm'

export default function NewPuzzlePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-amber-100 mb-2">Create New Puzzle</h1>
        <p className="text-amber-300/70">Add a new movie or TV show puzzle to the game</p>
      </div>

      <PuzzleForm />
    </div>
  )
}

