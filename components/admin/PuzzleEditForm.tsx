'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function PuzzleEditForm({ puzzle }: { puzzle: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: puzzle.title || '',
    solution: puzzle.solution || '',
    puzzle_type: puzzle.puzzle_type || 'Movie',
    difficulty: puzzle.difficulty || 'Standard',
    starting_points: puzzle.starting_points || 100,
    hint_allowance: puzzle.hint_allowance || 3,
    status: puzzle.status || 'draft',
    publish_at: puzzle.publish_at ? new Date(puzzle.publish_at).toISOString().slice(0, 16) : '',
    hint1: puzzle.puzzle_hints?.find((h: any) => h.sequence === 1)?.body || '',
    hint2: puzzle.puzzle_hints?.find((h: any) => h.sequence === 2)?.body || '',
    hint3: puzzle.puzzle_hints?.find((h: any) => h.sequence === 3)?.body || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Update puzzle
      const puzzleResponse = await fetch(`/api/admin/puzzles/${puzzle.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          solution: formData.solution,
          puzzle_type: formData.puzzle_type,
          difficulty: formData.difficulty,
          starting_points: formData.starting_points,
          hint_allowance: formData.hint_allowance,
          status: formData.status,
          publish_at: formData.publish_at || null,
        }),
      })

      if (!puzzleResponse.ok) {
        throw new Error('Failed to update puzzle')
      }

      // Update hints
      const hintsResponse = await fetch(`/api/admin/puzzles/${puzzle.id}/hints`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hints: [
            { sequence: 1, body: formData.hint1, cost: 5 },
            { sequence: 2, body: formData.hint2, cost: 10 },
            { sequence: 3, body: formData.hint3, cost: 15 },
          ].filter(h => h.body),
        }),
      })

      if (!hintsResponse.ok) {
        throw new Error('Failed to update hints')
      }

      router.push('/admin/puzzles')
      router.refresh()
    } catch (error) {
      console.error('Error updating puzzle:', error)
      alert('Error updating puzzle')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-8">
        <h2 className="text-xl font-bold text-amber-200 mb-6">Basic Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Title (Display Name)
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Solution (Answer)
            </label>
            <input
              type="text"
              name="solution"
              value={formData.solution}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Type
            </label>
            <select
              name="puzzle_type"
              value={formData.puzzle_type}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            >
              <option value="Movie">Movie</option>
              <option value="TV Show">TV Show</option>
              <option value="Classic Film">Classic Film</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Difficulty
            </label>
            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            >
              <option value="Easy">Easy</option>
              <option value="Standard">Standard</option>
              <option value="Hard">Hard</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Starting Points
            </label>
            <input
              type="number"
              name="starting_points"
              value={formData.starting_points}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Hint Allowance
            </label>
            <input
              type="number"
              name="hint_allowance"
              value={formData.hint_allowance}
              onChange={handleChange}
              min="1"
              max="3"
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            >
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Publish Date
            </label>
            <input
              type="datetime-local"
              name="publish_at"
              value={formData.publish_at}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>
        </div>
      </div>

      {/* Hints Section */}
      <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 p-8">
        <h2 className="text-xl font-bold text-amber-200 mb-6">Hints (Actor Names)</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Hint 1 (5 points cost)
            </label>
            <input
              type="text"
              name="hint1"
              value={formData.hint1}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Hint 2 (10 points cost)
            </label>
            <input
              type="text"
              name="hint2"
              value={formData.hint2}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-200 mb-2">
              Hint 3 (15 points cost)
            </label>
            <input
              type="text"
              name="hint3"
              value={formData.hint3}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/30 border border-amber-900/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-600/50"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 border border-amber-900/40 text-amber-200 rounded-xl hover:bg-amber-900/20 transition-all duration-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/30 disabled:opacity-50"
        >
          {loading ? 'Updating...' : 'Update Puzzle'}
        </button>
      </div>
    </form>
  )
}

