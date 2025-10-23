import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()

    // Get user profile
    const { data: { user } } = await supabase.auth.getUser()
    
    let subscriptionTier = 'free'
    if (user) {
      const { data: profile } = await (supabase as any)
        .from('player_profiles')
        .select('subscription_tier')
        .eq('user_id', user.id)
        .single()
      
      subscriptionTier = profile?.subscription_tier || 'free'
    }

    // Get the puzzle
    const { data: puzzle, error } = await supabase
      .from('puzzles')
      .select('*, hints:puzzle_hints(*), scoring_profile:scoring_profiles(*)')
      .eq('id', id)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    // Check access permissions
    const puzzleAccessTier = (puzzle as any).archive_access_tier || 'free'
    if (puzzleAccessTier === 'plus' && subscriptionTier !== 'plus') {
      return NextResponse.json(
        { error: 'This puzzle requires a Plus subscription' },
        { status: 403 }
      )
    }

    return NextResponse.json({ puzzle })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch puzzle' }, { status: 500 })
  }
}
