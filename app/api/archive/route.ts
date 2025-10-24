import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    // Get user's subscription tier
    let subscriptionTier = 'free'
    if (user) {
      const { data: profile } = await (supabase as any)
        .from('player_profiles')
        .select('subscription_tier')
        .eq('user_id', user.id)
        .single()
      
      subscriptionTier = (profile as any)?.subscription_tier || 'free'
    }

    // Build query based on subscription tier
    let query = supabase
      .from('puzzles')
      .select(`
        *,
        hints:puzzle_hints(*)
      `)
      .eq('status', 'archived')
      .order('puzzle_number', { ascending: true })

    if (subscriptionTier === 'free') {
      // Free users can only see daily puzzles
      query = query.eq('archive_type', 'daily')
    }
    // Plus users can see all archive types

    const { data: puzzles, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch archive' }, { status: 500 })
    }

    return NextResponse.json({ puzzles })
  } catch (error) {
    console.error('Archive API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
