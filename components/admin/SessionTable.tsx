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

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-green-700 overflow-hidden shadow-lg shadow-green-800/20">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-green-100 to-green-200 border-b border-green-700">
              <tr>
                <th className="px-8 py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Session ID
                </th>
                <th className="px-8 py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Puzzle
                </th>
                <th className="px-8 py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-8 py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-8 py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-8 py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Guesses
                </th>
                <th className="px-8 py-5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Started At
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-200">
              {paginatedSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-16 text-center text-gray-500">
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
                    <tr key={session.id} className="hover:bg-gradient-to-r hover:from-green-100 hover:to-green-150 transition-all duration-200 group">
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-700 font-mono group-hover:text-gray-800 transition-colors">
                        {session.ulid.slice(0, 12)}...
                      </td>
                      <td className="px-8 py-5 text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        <div className="font-medium">{session.puzzles?.title || 'Unknown'}</div>
                        <div className="text-xs text-gray-500 group-hover:text-gray-600 transition-colors">{session.puzzles?.solution}</div>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs rounded-full font-medium border ${
                          session.status === 'completed'
                            ? 'bg-gradient-to-r from-green-200 to-green-300 text-green-800 border-green-400'
                            : session.status === 'active'
                            ? 'bg-gradient-to-r from-blue-200 to-blue-300 text-blue-800 border-blue-400'
                            : 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 border-gray-400'
                        }`}>
                          {session.status}
                        </span>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        <span className="font-bold">{session.final_score || 'N/A'}</span>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        {session.elapsed_seconds ? `${session.elapsed_seconds}s` : 'N/A'}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-700 group-hover:text-gray-800 transition-colors">
                        {guessCount} guess{guessCount !== 1 ? 'es' : ''}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-500 group-hover:text-gray-600 transition-colors">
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

      {/* Pagination */}
      {sessions.length > 0 && (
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

