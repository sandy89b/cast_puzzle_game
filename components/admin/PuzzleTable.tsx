'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Pagination from './Pagination'

interface Puzzle {
  id: number
  ulid: string
  title: string
  solution: string
  puzzle_type: string
  difficulty: string | null
  status: string
  publish_at: string | null
  hint_allowance: number
  starting_points: number
  puzzle_hints?: any[]
}

export default function PuzzleTable({ puzzles }: { puzzles: Puzzle[] }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<number | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)

  // Pagination logic
  const totalItems = puzzles.length
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedPuzzles = itemsPerPage === totalItems ? puzzles : puzzles.slice(startIndex, endIndex)

  const handleDelete = async (puzzleId: number) => {
    if (!confirm('Are you sure you want to delete this puzzle?')) {
      return
    }

    setDeleting(puzzleId)

    try {
      const response = await fetch(`/api/admin/puzzles/${puzzleId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.refresh()
      } else {
        alert('Failed to delete puzzle')
      }
    } catch (error) {
      console.error('Error deleting puzzle:', error)
      alert('Error deleting puzzle')
    } finally {
      setDeleting(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-600/20 text-gray-300'
      case 'scheduled':
        return 'bg-blue-600/20 text-blue-300'
      case 'published':
        return 'bg-green-600/20 text-green-300'
      case 'archived':
        return 'bg-amber-600/20 text-amber-300'
      default:
        return 'bg-gray-600/20 text-gray-300'
    }
  }

  return (
    <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-amber-900/30 border-b border-amber-900/40">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Difficulty
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Hints
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Points
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-900/30">
            {puzzles.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-amber-300/60">
                  <div className="flex flex-col items-center gap-3">
                    <span className="text-4xl">🎬</span>
                    <p>No puzzles found</p>
                    <Link
                      href="/admin/puzzles/new"
                      className="text-amber-400 hover:text-amber-300 underline"
                    >
                      Create your first puzzle
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedPuzzles.map((puzzle) => (
                <tr key={puzzle.id} className="hover:bg-amber-900/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-300">
                    #{puzzle.id}
                  </td>
                  <td className="px-6 py-4 text-sm text-amber-200">
                    <div className="font-medium max-w-xs truncate">{puzzle.title}</div>
                    <div className="text-xs text-amber-300/60 mt-1">{puzzle.solution}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                    {puzzle.puzzle_type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                    {puzzle.difficulty || 'Standard'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs rounded-full ${getStatusColor(puzzle.status)}`}>
                      {puzzle.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                    {puzzle.puzzle_hints?.length || 0} / {puzzle.hint_allowance}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                    {puzzle.starting_points}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/puzzles/${puzzle.id}/edit`}
                        className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded-lg transition-colors"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(puzzle.id)}
                        disabled={deleting === puzzle.id}
                        className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {deleting === puzzle.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {puzzles.length > 0 && (
        <Pagination
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      )}
    </div>
  )
}

