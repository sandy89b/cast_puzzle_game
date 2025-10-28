'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import DeleteConfirmModal from '@/components/admin/DeleteConfirmModal'
import ImportPuzzlesModal from '@/components/admin/ImportPuzzlesModal'

export default function AdminPuzzlesPage() {
  const [loading, setLoading] = useState(true)
  const [puzzles, setPuzzles] = useState<any[]>([])
  const [error, setError] = useState<any>(null)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; puzzleId: number | null; puzzleTitle: string }>({
    isOpen: false,
    puzzleId: null,
    puzzleTitle: ''
  })
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false)
  const [isDeletingAll, setIsDeletingAll] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const fetchPuzzles = async () => {
    const { data, error: fetchError } = await supabase
      .from('puzzles')
      .select('*, puzzle_hints(*)')
      .order('created_at', { ascending: false })

    setPuzzles(data || [])
    setError(fetchError)
    setLoading(false)
  }

  useEffect(() => {
    fetchPuzzles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openDeleteModal = (puzzleId: number, puzzleTitle: string) => {
    setDeleteModal({
      isOpen: true,
      puzzleId,
      puzzleTitle
    })
  }

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      puzzleId: null,
      puzzleTitle: ''
    })
  }

  const handleDelete = async () => {
    if (!deleteModal.puzzleId) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/admin/puzzles/${deleteModal.puzzleId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setPuzzles(puzzles.filter(p => p.id !== deleteModal.puzzleId))
        closeDeleteModal()
      } else {
        const data = await response.json()
        alert(`Error deleting puzzle: ${data.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error deleting puzzle:', error)
      alert('Error deleting puzzle. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDeleteAll = async () => {
    setIsDeletingAll(true)
    try {
      const response = await fetch('/api/admin/puzzles/delete-all', {
        method: 'DELETE',
      })

      if (response.ok) {
        setPuzzles([])
        setShowDeleteAllModal(false)
        alert('All puzzles deleted successfully!')
      } else {
        const data = await response.json()
        alert(`Error deleting puzzles: ${data.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error deleting all puzzles:', error)
      alert('Error deleting puzzles. Please try again.')
    } finally {
      setIsDeletingAll(false)
    }
  }

  // Filter puzzles
  const filteredPuzzles = puzzles.filter(puzzle => {
    const search = searchTerm.toLowerCase()
    const matchesSearch = 
      puzzle.title.toLowerCase().includes(search) ||
      puzzle.solution.toLowerCase().includes(search) ||
      puzzle.puzzle_year.toString().includes(search) ||
      puzzle.puzzle_type.toLowerCase().includes(search) ||
      puzzle.status.toLowerCase().includes(search) ||
      (puzzle.difficulty && puzzle.difficulty.toLowerCase().includes(search)) ||
      (puzzle.puzzle_hints && puzzle.puzzle_hints.some((hint: any) => hint.actor_name && hint.actor_name.toLowerCase().includes(search)))
    const matchesStatus = filterStatus === 'all' || puzzle.status === filterStatus
    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-700/30 border-t-green-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading puzzles...</p>
        </div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      draft: 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 border-gray-400',
      scheduled: 'bg-gradient-to-r from-blue-200 to-blue-300 text-blue-800 border-blue-400',
      live: 'bg-gradient-to-r from-green-200 to-green-300 text-green-800 border-green-400',
      archived: 'bg-gradient-to-r from-purple-200 to-purple-300 text-purple-800 border-purple-400',
    }
    return badges[status as keyof typeof badges] || badges.draft
  }

  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden from-gray-50 via-white to-gray-100">
      <div className="space-y-4 p-4 sm:p-6 max-w-full overflow-x-hidden">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3">
            <div className="flex-shrink-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Puzzle Management</h1>
              <p className="text-sm sm:text-base text-gray-600">Create, edit, and manage your puzzles</p>
            </div>
            {/* Desktop buttons - shown inline on extra large screens */}
            <div className="hidden xl:flex gap-2 flex-shrink-0">
              <button
                onClick={() => setShowDeleteAllModal(true)}
                disabled={puzzles.length === 0}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-red-600 via-red-700 to-red-600 hover:from-red-500 hover:via-red-600 hover:to-red-500 text-white text-xs font-semibold rounded-lg transition-all duration-200 shadow-md shadow-red-700/30 hover:shadow-red-600/40 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete All ({puzzles.length})
              </button>
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-blue-600 via-blue-700 to-blue-600 hover:from-blue-500 hover:via-blue-600 hover:to-blue-500 text-white text-xs font-semibold rounded-lg transition-all duration-200 shadow-md shadow-blue-700/30 hover:shadow-blue-600/40 cursor-pointer whitespace-nowrap"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Import Puzzles
              </button>
              <Link
                href="/admin/puzzles/new"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white text-xs font-semibold rounded-lg transition-all duration-200 shadow-md shadow-green-800/30 hover:shadow-green-700/40 whitespace-nowrap"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Puzzle
              </Link>
            </div>
          </div>
          
          {/* Mobile/Tablet buttons - stacked full width on smaller screens */}
          <div className="flex xl:hidden flex-col gap-2 w-full">
            <button
              onClick={() => setShowDeleteAllModal(true)}
              disabled={puzzles.length === 0}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-red-600 via-red-700 to-red-600 hover:from-red-500 hover:via-red-600 hover:to-red-500 text-white text-sm font-semibold rounded-lg transition-all duration-200 shadow-md shadow-red-700/30 hover:shadow-red-600/40 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete All ({puzzles.length})
            </button>
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 via-blue-700 to-blue-600 hover:from-blue-500 hover:via-blue-600 hover:to-blue-500 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-md shadow-blue-700/30 hover:shadow-blue-600/40 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Import Puzzles
            </button>
            <Link
              href="/admin/puzzles/new"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-green-700 via-green-800 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-600 text-white text-sm font-semibold rounded-lg transition-all duration-200 shadow-md shadow-green-800/30 hover:shadow-green-700/40"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Puzzle
            </Link>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="w-full rounded-2xl sm:rounded-3xl p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="w-full">
              <div className="relative w-full">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search puzzles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 sm:pl-10 pr-4 py-3 sm:py-4 bg-gray-50 border border-green-700 rounded-xl sm:rounded-2xl text-sm sm:text-base text-gray-800 placeholder-gray-500 focus:outline-none focus:border-green-800 focus:bg-white focus:shadow-lg focus:shadow-green-800/20 transition-all duration-200"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 ${filterStatus === 'all' ? 'bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg shadow-green-800/30' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-400'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('draft')}
                className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 ${filterStatus === 'draft' ? 'bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-lg shadow-gray-700/30' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-400'}`}
              >
                Draft
              </button>
              <button
                onClick={() => setFilterStatus('live')}
                className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 ${filterStatus === 'live' ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg shadow-green-700/30' : 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-400'}`}
              >
                Live
              </button>
              <button
                onClick={() => setFilterStatus('archived')}
                className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 ${filterStatus === 'archived' ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-700/30' : 'bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-400'}`}
              >
                Archived
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-300 rounded-2xl p-4 text-red-700 flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span>Error loading puzzles: {error.message}</span>
          </div>
        )}

        {/* Puzzles Grid */}
        <div className="w-full bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg shadow-green-800/20">
          <div className="p-4 sm:p-6 w-full">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                 Puzzles ({filteredPuzzles.length})
              </h2>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-xs sm:text-sm text-green-600 hover:text-green-800 font-medium flex-shrink-0"
                >
                  Clear search
                </button>
              )}
            </div>

            {filteredPuzzles.length === 0 ? (
              <div className="text-center py-8 sm:py-12 w-full">
                <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-gray-600 text-base sm:text-lg font-medium">No puzzles found</p>
                <p className="text-gray-500 text-xs sm:text-sm mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3 w-full">
                {filteredPuzzles.map((puzzle) => (
                  <div
                    key={puzzle.id}
                    className="group relative bg-gradient-to-r from-green-50 to-white hover:from-green-100 hover:to-green-50 rounded-xl sm:rounded-2xl hover:border-green-800 p-3 sm:p-5 transition-all duration-200 hover:shadow-lg hover:shadow-green-800/20 w-full"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:justify-between gap-3 sm:gap-4">
                      {/* Puzzle Info */}
                      <div className="flex-1 min-w-0 w-full overflow-hidden">
                        <div className="flex items-start sm:items-center gap-2 sm:gap-3 mb-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-bold text-gray-800 break-words flex-1 min-w-0">
                            {puzzle.title}
                          </h3>
                          <span className={`px-2 sm:px-3 py-1 text-xs font-semibold rounded-full border ${getStatusBadge(puzzle.status)} flex-shrink-0`}>
                            {puzzle.status}
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-gray-500">
                          <span className="font-medium break-words">Solution: <span className="font-normal">{puzzle.solution}</span></span>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            <span className="flex items-center gap-1 whitespace-nowrap">
                              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {puzzle.puzzle_year}
                            </span>
                            <span className="flex items-center gap-1 whitespace-nowrap">
                              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                              </svg>
                              {puzzle.puzzle_type === 'tv_show' ? 'TV Show' : 'Movie'}
                            </span>
                            <span className="flex items-center gap-1 whitespace-nowrap">
                              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              {puzzle.starting_points} pts
                            </span>
                            <span className="flex items-center gap-1 whitespace-nowrap">
                              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                              {puzzle.puzzle_hints?.length || 0} hints
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-shrink-0">
                        {/* View */}
                        <Link
                          href={`/admin/puzzles/${puzzle.id}`}
                          className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-110"
                          title="View Details"
                        >
                          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </Link>

                        {/* Edit */}
                        <Link
                          href={`/admin/puzzles/${puzzle.id}/edit`}
                          className="p-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-110"
                          title="Edit Puzzle"
                        >
                          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Link>

                        {/* Delete */}
                        <button
                          onClick={() => openDeleteModal(puzzle.id, puzzle.title)}
                          className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-110 cursor-pointer"
                          title="Delete Puzzle"
                        >
                          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <DeleteConfirmModal
          isOpen={deleteModal.isOpen}
          title="Delete Puzzle?"
          message={`Are you sure you want to delete "${deleteModal.puzzleTitle}"? This will permanently remove the puzzle and all its hints.`}
          onConfirm={handleDelete}
          onCancel={closeDeleteModal}
          isDeleting={isDeleting}
        />

        {/* Delete All Confirmation Modal */}
        {showDeleteAllModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-red-500 p-4 sm:p-8 max-w-md w-full shadow-2xl">
              <div className="flex items-center gap-3 mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h2 className="text-lg sm:text-2xl font-bold text-red-600">Delete All Puzzles?</h2>
              </div>
              <p className="text-sm sm:text-base text-gray-700 mb-2">
                Are you sure you want to delete <strong className="text-red-600">ALL {puzzles.length} puzzles</strong>?
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
                This action cannot be undone. All puzzles, hints, and associated data will be permanently removed.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={() => setShowDeleteAllModal(false)}
                  disabled={isDeletingAll}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAll}
                  disabled={isDeletingAll}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {isDeletingAll ? 'Deleting...' : 'Delete All'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Import Puzzles Modal */}
        <ImportPuzzlesModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onSuccess={() => {
            setIsImportModalOpen(false)
            fetchPuzzles()
          }}
        />
      </div>
    </div>
  )
}

