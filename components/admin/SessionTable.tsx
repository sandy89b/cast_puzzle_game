'use client'

import { useState } from 'react'
import Pagination from './Pagination'

interface Session {
  id: number
  ulid: string
  status: string
  final_score: number | null
  elapsed_seconds: number | null
  started_at: string
  guesses: any
  puzzles?: {
    title: string
    solution: string
  }
}

export default function SessionTable({ sessions }: { sessions: Session[] }) {
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)

  // Pagination logic
  const totalItems = sessions.length
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedSessions = itemsPerPage === totalItems ? sessions : sessions.slice(startIndex, endIndex)

  const getStatusBadge = (status: string) => {
    if (status === 'completed') {
      return 'bg-gradient-to-r from-green-200 to-green-300 text-green-800 border-green-400'
    } else if (status === 'active') {
      return 'bg-gradient-to-r from-blue-200 to-blue-300 text-blue-800 border-blue-400'
    } else {
      return 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 border-gray-400'
    }
  }

  return (
    <div className="space-y-3 sm:space-y-6 w-full max-w-full overflow-x-hidden">
      {/* Mobile Card View - shown on small screens */}
      <div className="block md:hidden w-full bg-white rounded-2xl border border-green-300 overflow-hidden shadow-lg shadow-green-800/10">
        <div className="p-3 sm:p-4 w-full">
          {paginatedSessions.length === 0 ? (
            <div className="text-center py-12 text-gray-500 w-full">
              <div className="flex flex-col items-center gap-3">
                <span className="text-3xl">🎮</span>
                <p className="text-sm">No game sessions found</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 w-full">
              {paginatedSessions.map((session) => {
                const guesses = session.guesses ? JSON.parse(JSON.stringify(session.guesses)) : []
                const guessCount = Array.isArray(guesses) ? guesses.length : 0
                
                return (
                  <div
                    key={session.id}
                    className="bg-gradient-to-r from-green-50 to-white hover:from-green-100 hover:to-green-50 rounded-xl p-3 sm:p-4 transition-all duration-200 border border-green-200 w-full"
                  >
                    <div className="flex items-start justify-between mb-3 gap-2">
                      <div className="flex-1 min-w-0 overflow-hidden">
                        <h3 className="font-bold text-gray-800 text-sm mb-1">{session.puzzles?.title || 'Unknown'}</h3>
                        <p className="text-xs text-gray-600 truncate">{session.puzzles?.solution}</p>
                        <p className="text-xs text-gray-500 font-mono mt-1">ID: {session.ulid.slice(0, 12)}...</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border whitespace-nowrap flex-shrink-0 ${getStatusBadge(session.status)}`}>
                        {session.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs w-full">
                      <div className="truncate">
                        <span className="text-gray-500">Score:</span>
                        <span className="ml-1 font-bold text-gray-800">{session.final_score || 'N/A'}</span>
                      </div>
                      <div className="truncate">
                        <span className="text-gray-500">Time:</span>
                        <span className="ml-1 font-medium text-gray-800">{session.elapsed_seconds ? `${session.elapsed_seconds}s` : 'N/A'}</span>
                      </div>
                      <div className="truncate">
                        <span className="text-gray-500">Guesses:</span>
                        <span className="ml-1 font-medium text-gray-800">{guessCount}</span>
                      </div>
                      <div className="truncate">
                        <span className="text-gray-500">Started:</span>
                        <span className="ml-1 text-gray-700">{new Date(session.started_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Table View - shown on medium screens and up */}
      <div className="hidden md:block w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 overflow-hidden shadow-lg shadow-green-800/20">
        <div className="overflow-x-auto w-full">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-green-100 to-green-200 border-b border-green-700">
              <tr>
                <th className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Session ID
                </th>
                <th className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Puzzle
                </th>
                <th className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Guesses
                </th>
                <th className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Started At
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-200">
              {paginatedSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 md:px-6 lg:px-8 py-16 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-4xl">🎮</span>
                      <p>No game sessions found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedSessions.map((session) => {
                  const guesses = session.guesses ? JSON.parse(JSON.stringify(session.guesses)) : []
                  const guessCount = Array.isArray(guesses) ? guesses.length : 0
                  
                  return (
                    <tr key={session.id} className="hover:bg-gradient-to-r hover:from-green-50 hover:to-white transition-all duration-200 group">
                      <td className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-xs md:text-sm text-gray-700 font-mono group-hover:text-gray-800 transition-colors">
                        {session.ulid.slice(0, 12)}...
                      </td>
                      <td className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 text-xs md:text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        <div className="font-medium">{session.puzzles?.title || 'Unknown'}</div>
                        <div className="text-xs text-gray-500 group-hover:text-gray-600 transition-colors">{session.puzzles?.solution}</div>
                      </td>
                      <td className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap">
                        <span className={`px-2 md:px-3 py-1 text-xs rounded-full font-medium border ${getStatusBadge(session.status)}`}>
                          {session.status}
                        </span>
                      </td>
                      <td className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-xs md:text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        <span className="font-bold">{session.final_score || 'N/A'}</span>
                      </td>
                      <td className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-xs md:text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        {session.elapsed_seconds ? `${session.elapsed_seconds}s` : 'N/A'}
                      </td>
                      <td className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-xs md:text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        {guessCount} guess{guessCount !== 1 ? 'es' : ''}
                      </td>
                      <td className="px-4 md:px-6 lg:px-8 py-4 lg:py-5 whitespace-nowrap text-xs md:text-sm text-gray-500 group-hover:text-gray-600 transition-colors">
                        {new Date(session.started_at).toLocaleString()}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination - works for both mobile and desktop views */}
      {sessions.length > 0 && (
        <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-green-700 overflow-hidden shadow-lg shadow-green-800/10">
          <Pagination
            totalItems={totalItems}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        </div>
      )}
    </div>
  )
}

