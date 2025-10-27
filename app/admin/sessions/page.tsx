'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import SessionTable from '@/components/admin/SessionTable'

export default function AdminSessionsPage() {
  const [loading, setLoading] = useState(true)
  const [sessions, setSessions] = useState<any[]>([])
  const [error, setError] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchSessions = async () => {
      const { data, error: fetchError } = await supabase
        .from('game_sessions')
        .select('*, puzzles(title, solution)')
        .order('created_at', { ascending: false })

      setSessions(data || [])
      setError(fetchError)
      setLoading(false)
    }

    fetchSessions()
  }, [supabase])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16  rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen text-gray-800 relative overflow-hidden from-gray-50 via-white to-gray-100">
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-full overflow-x-hidden">
        <div className="flex items-center justify-between">
          <div className="w-full">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Game Sessions</h1>
            <p className="text-sm sm:text-base text-gray-600">Recent gameplay sessions and activity</p>
          </div>
        </div>

        {error ? (
          <div className="w-full bg-rose-50 rounded-2xl p-4 text-rose-700 flex items-center gap-3 border border-rose-300">
            <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="break-words">Error loading sessions: {error.message}</span>
          </div>
        ) : (
          <SessionTable sessions={sessions || []} />
        )}
      </div>
    </div>
  )
}

