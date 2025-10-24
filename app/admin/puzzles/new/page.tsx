'use client'

import PuzzleForm from '@/components/admin/PuzzleForm'

export default function NewPuzzlePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Create New Puzzle</h1>
        <p className="text-gray-600">Add a new movie or TV show puzzle to the game</p>
      </div>

      <PuzzleForm />
    </div>
  )
}

