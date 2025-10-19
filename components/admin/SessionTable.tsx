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
      <div className="bg-gradient-to-br from-amber-950/30 to-amber-950/10 rounded-2xl border-2 border-amber-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-amber-900/30 border-b border-amber-900/40">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Session ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Puzzle
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Guesses
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Started At
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-900/30">
              {paginatedSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-amber-300/60">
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
                    <tr key={session.id} className="hover:bg-amber-900/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-300 font-mono">
                        {session.ulid.slice(0, 12)}...
                      </td>
                      <td className="px-6 py-4 text-sm text-amber-200">
                        <div className="font-medium">{session.puzzles?.title || 'Unknown'}</div>
                        <div className="text-xs text-amber-300/60">{session.puzzles?.solution}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs rounded-full ${
                          session.status === 'completed'
                            ? 'bg-green-600/20 text-green-300'
                            : session.status === 'active'
                            ? 'bg-blue-600/20 text-blue-300'
                            : 'bg-gray-600/20 text-gray-300'
                        }`}>
                          {session.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                        <span className="font-bold">{session.final_score || 'N/A'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                        {session.elapsed_seconds ? `${session.elapsed_seconds}s` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-200">
                        {guessCount} guess{guessCount !== 1 ? 'es' : ''}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-300/60">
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

