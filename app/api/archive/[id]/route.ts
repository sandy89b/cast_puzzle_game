import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's subscription tier
    const { data: profile } = await supabase
      .from('player_profiles')
      .select('subscription_tier')
      .eq('user_id', user.id)
      .single()
    
    const subscriptionTier = (profile as any)?.subscription_tier || 'free'

    // Get the puzzle
    const { data: puzzle, error } = await supabase
      .from('puzzles')
      .select(`
        *,
        hints:puzzle_hints(*)
      `)
      .eq('id', id)
      .eq('status', 'archived')
      .single()

    if (error || !puzzle) {
      return NextResponse.json({ error: 'Puzzle not found' }, { status: 404 })
    }

    // Check access permissions
    if ((puzzle as any).archive_type !== 'daily' && subscriptionTier !== 'plus') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    return NextResponse.json({ puzzle })
  } catch (error) {
    console.error('Archive puzzle API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
