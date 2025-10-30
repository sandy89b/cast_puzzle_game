'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function PuzzleEditForm({ puzzle }: { puzzle: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  // Extract hints safely from puzzle data
  const hints = puzzle.puzzle_hints || []
  const hint1 = hints.find((h: any) => h.sequence === 1)?.body || ''
  const hint2 = hints.find((h: any) => h.sequence === 2)?.body || ''
  const hint3 = hints.find((h: any) => h.sequence === 3)?.body || ''
  
  // Log hints for debugging
  console.log('Puzzle hints loaded:', { hints, hint1, hint2, hint3 })
  
  const [formData, setFormData] = useState({
    title: puzzle.title || '',
    solution: puzzle.solution || '',
    puzzle_type: puzzle.puzzle_type || 'Movie',
    puzzle_year: puzzle.puzzle_year || new Date().getFullYear().toString(),
    difficulty: puzzle.difficulty || 'Standard',
    starting_points: puzzle.starting_points || 100,
    hint_allowance: puzzle.hint_allowance || 3,
    status: puzzle.status || 'draft',
    archive_type: puzzle.archive_type || 'daily',
    publish_at: puzzle.publish_at ? new Date(puzzle.publish_at).toISOString().slice(0, 16) : '',
    hint1,
    hint2,
    hint3,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Prepare hints data
      const hints = [
        { sequence: 1, body: formData.hint1, cost: 5 },
        { sequence: 2, body: formData.hint2, cost: 10 },
        { sequence: 3, body: formData.hint3, cost: 15 },
      ].filter(h => h.body)

      // Update puzzle with hints in one request
      const puzzleResponse = await fetch(`/api/admin/puzzles/${puzzle.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          solution: formData.solution,
          puzzle_type: formData.puzzle_type,
          puzzle_year: formData.puzzle_year,
          difficulty: formData.difficulty,
          starting_points: parseInt(formData.starting_points.toString()),
          hint_allowance: parseInt(formData.hint_allowance.toString()),
          status: formData.status,
          archive_type: formData.archive_type,
          publish_at: formData.publish_at || null,
          hints: hints, // Include hints in the same request
        }),
      })

      if (!puzzleResponse.ok) {
        const errorData = await puzzleResponse.json()
        throw new Error(errorData.error || 'Failed to update puzzle')
      }

      // Success! Navigate back
      router.push('/admin/puzzles')
      router.refresh()
    } catch (error: any) {
      console.error('Error updating puzzle:', error)
      alert(error.message || 'Error updating puzzle. Please try again.')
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
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-8 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Basic Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Title (Display Name)
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Solution (Answer)
            </label>
            <input
              type="text"
              name="solution"
              value={formData.solution}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Type
            </label>
            <select
              name="puzzle_type"
              value={formData.puzzle_type}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            >
              <option value="Movie">Movie</option>
              <option value="TV Show">TV Show</option>
              <option value="Classic Film">Classic Film</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Year <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="puzzle_year"
              value={formData.puzzle_year}
              onChange={handleChange}
              required
              placeholder="e.g., 1985 or 1990s or 2020-2024"
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">Can be a year (1985), decade (1990s), or range (2020-2024)</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Difficulty
            </label>
            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            >
              <option value="Easy">Easy</option>
              <option value="Standard">Standard</option>
              <option value="Hard">Hard</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Starting Points
            </label>
            <input
              type="number"
              name="starting_points"
              value={formData.starting_points}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Hint Allowance
            </label>
            <input
              type="number"
              name="hint_allowance"
              value={formData.hint_allowance}
              onChange={handleChange}
              min="1"
              max="3"
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            >
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="live">Live</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Archive Type
            </label>
            <select
              name="archive_type"
              value={formData.archive_type}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            >
              <option value="daily">Daily (Free Access)</option>
              <option value="subscriber">Archived (Subscriber Access)</option>
              <option value="bonus">Bonus Content</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Publish Date
            </label>
            <input
              type="datetime-local"
              name="publish_at"
              value={formData.publish_at}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Hints Section */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-8 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Hints (Actor Names)</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Hint 1 (5 points cost)
            </label>
            <input
              type="text"
              name="hint1"
              value={formData.hint1}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Hint 2 (10 points cost)
            </label>
            <input
              type="text"
              name="hint2"
              value={formData.hint2}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Hint 3 (15 points cost)
            </label>
            <input
              type="text"
              name="hint3"
              value={formData.hint3}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 focus:border-green-600 rounded-xl text-gray-800 focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 rounded-xl transition-all duration-200 font-semibold cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-green-700/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? 'Updating...' : 'Update Puzzle'}
        </button>
      </div>
    </form>
  )
}
