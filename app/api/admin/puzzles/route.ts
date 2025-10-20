import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/utils/admin'

export async function POST(request: NextRequest) {
  try {
    // Check if user is admin
    const isAdminUser = await isAdmin()
    if (!isAdminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Use service role client to bypass RLS policies for admin operations
    const supabase = createServiceRoleClient()
    const body = await request.json()

    // Create the puzzle
    const { data: puzzle, error: puzzleError } = await (supabase as any)
      .from('puzzles')
      .insert({
        title: body.title,
        solution: body.solution,
        puzzle_type: body.puzzle_type,
        difficulty: body.difficulty,
        starting_points: body.starting_points,
        hint_allowance: body.hint_allowance,
        status: body.status,
        publish_at: body.publish_at || null,
      })
      .select()
      .single()

    if (puzzleError) {
      return NextResponse.json({ error: puzzleError.message }, { status: 500 })
    }

    // Create hints if provided
    const hints = []
    if (body.hint1) hints.push({ sequence: 1, body: body.hint1, cost: 5 })
    if (body.hint2) hints.push({ sequence: 2, body: body.hint2, cost: 10 })
    if (body.hint3) hints.push({ sequence: 3, body: body.hint3, cost: 15 })

    if (hints.length > 0) {
      const hintsToInsert = hints.map(hint => ({
        puzzle_id: puzzle.id,
        ...hint,
      }))

      const { error: hintsError } = await (supabase as any)
        .from('puzzle_hints')
        .insert(hintsToInsert)

      if (hintsError) {
        console.error('Error creating hints:', hintsError)
      }
    }

    return NextResponse.json({ success: true, puzzle })
  } catch (error) {
    console.error('Error creating puzzle:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

