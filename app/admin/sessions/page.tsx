import { createServerSupabaseClient } from '@/lib/supabase/server'
import SessionTable from '@/components/admin/SessionTable'

export default async function AdminSessionsPage() {
  const supabase = await createServerSupabaseClient()

  const { data: sessions, error } = await supabase
    .from('game_sessions')
    .select('*, puzzles(title, solution)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-amber-100 mb-2">Game Sessions</h1>
        <p className="text-amber-300/70">Recent gameplay sessions and activity</p>
      </div>

      {error ? (
        <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 text-red-200">
          Error loading sessions: {error.message}
        </div>
      ) : (
        <SessionTable sessions={sessions || []} />
      )}
    </div>
  )
}

