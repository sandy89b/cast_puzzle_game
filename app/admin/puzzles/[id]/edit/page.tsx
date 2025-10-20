'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import PuzzleEditForm from '@/components/admin/PuzzleEditForm'

export default function EditPuzzlePage() {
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
        .select('*, puzzle_hints(*)')
        .eq('id', puzzleId)
        .single()

      if (error || !data) {
        router.push('/admin/puzzles')
        return
      }

      setPuzzle(data)
      setLoading(false)
    }

    fetchPuzzle()
  }, [params.id, router, supabase])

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

  if (!puzzle) {
    return null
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

