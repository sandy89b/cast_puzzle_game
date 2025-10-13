import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()

    // Get the current live puzzle
    let { data: puzzle, error } = await supabase
      .from('puzzles')
      .select(`
        *,
        hints:puzzle_hints(*),
        scoring_profile:scoring_profiles(*)
      `)
      .eq('status', 'live')
      .order('released_at', { ascending: false })
      .limit(1)
      .single()

    // If no live puzzle, try to get the most recent archived one
    if (error || !puzzle) {
      const { data: archivedPuzzle } = await supabase
        .from('puzzles')
        .select(`
          *,
          hints:puzzle_hints(*),
          scoring_profile:scoring_profiles(*)
        `)
        .in('status', ['live', 'archived'])
        .order('released_at', { ascending: false })
        .limit(1)
        .single()

      puzzle = archivedPuzzle
    }

    if (!puzzle) {
      return NextResponse.json({ data: null })
    }

    // Sort hints by sequence
    if ((puzzle as any).hints) {
      (puzzle as any).hints.sort((a: any, b: any) => a.sequence - b.sequence)
    }

    return NextResponse.json({ data: puzzle })
  } catch (error) {
    console.error('Error fetching current puzzle:', error)
    return NextResponse.json(
      { error: 'Failed to fetch puzzle' },
      { status: 500 }
    )
  }
}

