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

      console.log('Loaded puzzle with hints:', data)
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
          <p className="text-gray-800">Loading...</p>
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Edit Puzzle</h1>
        <p className="text-gray-600">Update puzzle details and hints</p>
      </div>

      <PuzzleEditForm puzzle={puzzle} />
    </div>
  )
}

