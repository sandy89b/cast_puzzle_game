'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Puzzle {
  id: number
  puzzle_number: number
  title: string
  solution: string
  archive_type: 'daily' | 'subscriber' | 'bonus'
  is_scored: boolean
  status: string
  released_at: string
}

export default function ArchiveManager() {
  const [puzzles, setPuzzles] = useState<Puzzle[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<'daily' | 'subscriber' | 'bonus'>('subscriber')
  const supabase = createClient()

  useEffect(() => {
    loadPuzzles()
  }, [selectedType])

  const loadPuzzles = async () => {
    const { data } = await supabase
      .from('puzzles')
      .select('*')
      .eq('archive_type', selectedType)
      .order('puzzle_number', { ascending: true })
    
    setPuzzles(data || [])
    setLoading(false)
  }

  const assignPuzzleNumbers = async () => {
    setLoading(true)
    
    // Get the highest puzzle number
    const { data: maxPuzzle } = await (supabase as any)
      .from('puzzles')
      .select('puzzle_number')
      .order('puzzle_number', { ascending: false })
      .limit(1)
    
    let nextNumber = ((maxPuzzle?.[0] as any)?.puzzle_number || 0) + 1
    
    // Assign numbers to puzzles without numbers
    for (const puzzle of puzzles.filter(p => !p.puzzle_number)) {
      await (supabase as any)
        .from('puzzles')
        .update({ puzzle_number: nextNumber } as never)
        .eq('id', puzzle.id)
      
      nextNumber++
    }
    
    loadPuzzles()
  }

  const addMonthlyBonusPuzzles = async () => {
    // This would be called monthly to add 5 new bonus puzzles
    const bonusPuzzles = [
      { title: 'Bonus Puzzle 1', solution: 'EXAMPLE 1', puzzle_type: 'movie' },
      { title: 'Bonus Puzzle 2', solution: 'EXAMPLE 2', puzzle_type: 'movie' },
      { title: 'Bonus Puzzle 3', solution: 'EXAMPLE 3', puzzle_type: 'movie' },
      { title: 'Bonus Puzzle 4', solution: 'EXAMPLE 4', puzzle_type: 'movie' },
      { title: 'Bonus Puzzle 5', solution: 'EXAMPLE 5', puzzle_type: 'movie' },
    ]

    for (const puzzle of bonusPuzzles) {
      await (supabase as any)
        .from('puzzles')
        .insert([{
          ...puzzle,
          archive_type: 'bonus',
          is_scored: false,
          status: 'archived',
          released_at: new Date().toISOString(),
        } as never])
    }
    
    loadPuzzles()
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading archive...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#083c09]">Archive Management</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedType('daily')}
            className={`px-4 py-2 rounded-xl transition-colors ${
              selectedType === 'daily' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/40' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-200'
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setSelectedType('subscriber')}
            className={`px-4 py-2 rounded-xl transition-colors ${
              selectedType === 'subscriber' ? 'bg-[#57bc45] text-white shadow-lg shadow-[#57bc45]/40' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-200'
            }`}
          >
            Subscriber
          </button>
          <button
            onClick={() => setSelectedType('bonus')}
            className={`px-4 py-2 rounded-xl transition-colors ${
              selectedType === 'bonus' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/40' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-200'
            }`}
          >
            Bonus
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={assignPuzzleNumbers}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/40 transition-colors"
        >
          Assign Puzzle Numbers
        </button>
        <button
          onClick={addMonthlyBonusPuzzles}
          className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl shadow-lg shadow-purple-500/40 transition-colors"
        >
          Add Monthly Bonus Puzzles
        </button>
      </div>

      <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 overflow-hidden shadow-lg shadow-green-300/30">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-[#083c09] font-semibold">#</th>
              <th className="px-4 py-3 text-left text-[#083c09] font-semibold">Title</th>
              <th className="px-4 py-3 text-left text-[#083c09] font-semibold">Solution</th>
              <th className="px-4 py-3 text-left text-[#083c09] font-semibold">Type</th>
              <th className="px-4 py-3 text-left text-[#083c09] font-semibold">Scored</th>
              <th className="px-4 py-3 text-left text-[#083c09] font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {puzzles.map((puzzle) => (
              <tr key={puzzle.id} className="border-t border-gray-200 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-600">{puzzle.puzzle_number || '-'}</td>
                <td className="px-4 py-3 text-[#083c09] font-medium">{puzzle.title}</td>
                <td className="px-4 py-3 text-gray-600 font-mono">{puzzle.solution}</td>
                <td className="px-4 py-3 text-gray-600 capitalize">{puzzle.archive_type}</td>
                <td className="px-4 py-3 text-gray-600">{puzzle.is_scored ? 'Yes' : 'No'}</td>
                <td className="px-4 py-3 text-gray-600 capitalize">{puzzle.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
