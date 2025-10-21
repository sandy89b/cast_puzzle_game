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
        return 'bg-gray-100 text-gray-700 border border-gray-300'
      case 'scheduled':
        return 'bg-blue-100 text-blue-700 border border-blue-300'
      case 'published':
        return 'bg-green-100 text-green-700 border border-green-300'
      case 'archived':
        return 'bg-yellow-100 text-yellow-700 border border-yellow-300'
      default:
        return 'bg-gray-100 text-gray-700 border border-gray-300'
    }
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#57bc45]/20 border-b-2 border-[#57bc45]">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                Difficulty
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                Hints
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                Points
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#57bc45]/20">
            {puzzles.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-[#083c09]/60">
                  <div className="flex flex-col items-center gap-3">
                    <span className="text-4xl">🎬</span>
                    <p>No puzzles found</p>
                    <Link
                      href="/admin/puzzles/new"
                      className="text-[#57bc45] hover:text-[#083c09] underline"
                    >
                      Create your first puzzle
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedPuzzles.map((puzzle) => (
                <tr key={puzzle.id} className="hover:bg-[#57bc45]/10 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09] font-medium">
                    #{puzzle.id}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#083c09]">
                    <div className="font-medium max-w-xs truncate">{puzzle.title}</div>
                    <div className="text-xs text-[#083c09]/60 mt-1">{puzzle.solution}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]">
                    {puzzle.puzzle_type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]">
                    {puzzle.difficulty || 'Standard'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs rounded-full ${getStatusColor(puzzle.status)}`}>
                      {puzzle.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]">
                    {puzzle.puzzle_hints?.length || 0} / {puzzle.hint_allowance}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]">
                    {puzzle.starting_points}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/puzzles/${puzzle.id}/edit`}
                        className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-900 border border-blue-300 rounded-lg transition-colors font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(puzzle.id)}
                        disabled={deleting === puzzle.id}
                        className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 border border-red-300 rounded-lg transition-colors disabled:opacity-50 font-medium"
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

