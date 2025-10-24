import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { generateULID } from '@/lib/utils/game'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    
    // Get session token from request for anonymous users
    const body = await request.json().catch(() => ({}))
    const sessionToken = user ? null : (body.session_token || generateULID())

    // Get the current live puzzle
    const { data: puzzle, error: puzzleError } = await supabase
      .from('puzzles')
      .select('id')
      .eq('status', 'live')
      .order('released_at', { ascending: false })
      .limit(1)
      .single()

    if (puzzleError || !puzzle) {
      return NextResponse.json(
        { error: 'No active puzzle available' },
        { status: 404 }
      )
    }

    // Check for existing active session
    let query = supabase
      .from('game_sessions')
      .select('*')
      .eq('puzzle_id', (puzzle as any).id)
      .eq('status', 'active')

    if (user) {
      query = query.eq('user_id', user.id)
    } else if (body.session_token) {
      query = query.eq('session_token', body.session_token)
    }

    const { data: existingSession } = await query.single()

    if (existingSession) {
      return NextResponse.json({
        session: {
          ulid: (existingSession as any).ulid,
          puzzle_id: (existingSession as any).puzzle_id,
          started_at: (existingSession as any).started_at,
          hints_unlocked: (existingSession as any).hints_unlocked || [],
          guesses: (existingSession as any).guesses || [],
          status: (existingSession as any).status,
        },
        session_token: (existingSession as any).session_token,
      })
    }

    // Check if puzzle already completed
    let completedQuery = supabase
      .from('game_sessions')
      .select(`
        *,
        puzzle:puzzles(
          *,
          hints:puzzle_hints(*)
        )
      `)
      .eq('puzzle_id', (puzzle as any).id)
      .eq('status', 'completed')

    if (user) {
      completedQuery = completedQuery.eq('user_id', user.id)
    } else if (body.session_token) {
      completedQuery = completedQuery.eq('session_token', body.session_token)
    }

    const { data: completedSession } = await completedQuery.single()

    if (completedSession) {
      // Return completed session data so user can see their results
      const allHintIds = ((completedSession as any).puzzle?.hints || []).map((h: any) => h.id)
      return NextResponse.json({
        session: {
          ulid: (completedSession as any).ulid,
          puzzle_id: (completedSession as any).puzzle_id,
          started_at: (completedSession as any).started_at,
          completed_at: (completedSession as any).completed_at,
          hints_unlocked: allHintIds, // Show all hints for completed puzzles
          guesses: (completedSession as any).guesses || [],
          status: 'completed',
          final_score: (completedSession as any).final_score,
          elapsed_seconds: (completedSession as any).elapsed_seconds,
        },
        session_token: (completedSession as any).session_token,
        is_completed: true,
      })
    }

    // Create new session
    const { data: newSession, error: sessionError } = await (supabase as any)
      .from('game_sessions')
      .insert({
        ulid: generateULID(),
        puzzle_id: (puzzle as any).id,
        user_id: user?.id || null,
        session_token: sessionToken,
        started_at: new Date().toISOString(),
        hints_unlocked: [],
        guesses: [],
        status: 'active',
      })
      .select()
      .single()

    if (sessionError) {
      console.error('Error creating session:', sessionError)
      return NextResponse.json(
        { error: 'Failed to create session' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        session: {
          ulid: newSession.ulid,
          puzzle_id: newSession.puzzle_id,
          started_at: newSession.started_at,
          hints_unlocked: [],
          guesses: [],
          status: 'active',
        },
        session_token: sessionToken,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error starting game:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

