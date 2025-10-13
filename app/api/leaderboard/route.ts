import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()

    const { data: profiles, error } = await supabase
      .from('player_profiles')
      .select(`
        id,
        monthly_score,
        current_streak,
        user_id
      `)
      .order('monthly_score', { ascending: false })
      .order('id', { ascending: true })
      .limit(10)

    if (error) {
      console.error('Error fetching leaderboard:', error)
      return NextResponse.json(
        { error: 'Failed to fetch leaderboard' },
        { status: 500 }
      )
    }

    // Get user names from auth.users
    const leaderboard = await Promise.all(
      (profiles || []).map(async (profile: any, index: number) => {
        const { data: { user } } = await supabase.auth.admin.getUserById(profile.user_id)
        
        return {
          id: profile.id.toString(),
          name: user?.user_metadata?.name || user?.email?.split('@')[0] || `Player ${profile.id}`,
          score: profile.monthly_score,
          streak: profile.current_streak,
          position: index + 1,
        }
      })
    )

    return NextResponse.json({ data: leaderboard })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

