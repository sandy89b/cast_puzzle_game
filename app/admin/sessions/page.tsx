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
          <div className="w-16 h-16 border-4 border-[#57bc45]/30 border-t-[#57bc45] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#083c09]">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#083c09] mb-2">Game Sessions</h1>
        <p className="text-[#083c09]/70">Recent gameplay sessions and activity</p>
      </div>

      {error ? (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-xl p-4 text-rose-700">
          Error loading sessions: {error.message}
        </div>
      ) : (
        <SessionTable sessions={sessions || []} />
      )}
    </div>
  )
}

