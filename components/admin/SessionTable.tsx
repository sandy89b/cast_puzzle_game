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
      <div className="bg-white rounded-2xl border-2 border-[#57bc45]/30 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#57bc45]/20 border-b-2 border-[#57bc45]">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                  Session ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                  Puzzle
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                  Guesses
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[#083c09] uppercase tracking-wider">
                  Started At
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#57bc45]/20">
              {paginatedSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#083c09]/60">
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
                    <tr key={session.id} className="hover:bg-[#57bc45]/10 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09] font-mono">
                        {session.ulid.slice(0, 12)}...
                      </td>
                      <td className="px-6 py-4 text-sm text-[#083c09]">
                        <div className="font-medium">{session.puzzles?.title || 'Unknown'}</div>
                        <div className="text-xs text-[#083c09]/60">{session.puzzles?.solution}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs rounded-full font-medium border ${
                          session.status === 'completed'
                            ? 'bg-green-100 text-green-700 border-green-300'
                            : session.status === 'active'
                            ? 'bg-blue-100 text-blue-700 border-blue-300'
                            : 'bg-gray-100 text-gray-700 border-gray-300'
                        }`}>
                          {session.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]">
                        <span className="font-bold">{session.final_score || 'N/A'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]">
                        {session.elapsed_seconds ? `${session.elapsed_seconds}s` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]">
                        {guessCount} guess{guessCount !== 1 ? 'es' : ''}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#083c09]/60">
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

