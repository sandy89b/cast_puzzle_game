import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionUlid: string; hintId: string }> }
) {
  try {
    const { sessionUlid, hintId } = await params
    const supabase = await createServerSupabaseClient()

    // Get the session with puzzle and hints
    const { data: session, error: sessionError } = await supabase
      .from('game_sessions')
      .select(`
        *,
        puzzle:puzzles(
          *,
          hints:puzzle_hints(*)
        )
      `)
      .eq('ulid', sessionUlid)
      .eq('status', 'active')
      .single()

    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    // Find the hint
    const hint = (session as any).puzzle.hints?.find((h: any) => h.id === parseInt(hintId))

    if (!hint) {
      return NextResponse.json(
        { error: 'Hint not found' },
        { status: 404 }
      )
    }

    const hintsUnlocked = (session as any).hints_unlocked || []

    if (hintsUnlocked.includes(parseInt(hintId))) {
      return NextResponse.json(
        { error: 'Hint already unlocked' },
        { status: 422 }
      )
    }

    // Update session with unlocked hint
    const updatedHints = [...hintsUnlocked, parseInt(hintId)]

    await (supabase as any)
      .from('game_sessions')
      .update({ hints_unlocked: updatedHints })
      .eq('ulid', sessionUlid)

    return NextResponse.json({
      hint: {
        id: hint.id,
        sequence: hint.sequence,
        label: hint.label,
        body: hint.body,
        cost: hint.cost,
      },
      hints_unlocked: updatedHints,
    })
  } catch (error) {
    console.error('Error unlocking hint:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

