import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { isGuessCorrect, normalizeGuess } from '@/lib/utils/game'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionUlid: string }> }
) {
  try {
    const { sessionUlid } = await params
    const body = await request.json()
    const { guess } = body

    if (!guess || typeof guess !== 'string') {
      return NextResponse.json(
        { error: 'Guess is required' },
        { status: 400 }
      )
    }

    const supabase = await createServerSupabaseClient()

    // Get the session with puzzle
    const { data: session, error: sessionError } = await supabase
      .from('game_sessions')
      .select(`
        *,
        puzzle:puzzles(*)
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

    const guesses = (session as any).guesses || []
    const maxAttempts = 2

    if (guesses.length >= maxAttempts) {
      return NextResponse.json(
        { error: 'Maximum attempts reached' },
        { status: 422 }
      )
    }

    const isCorrect = isGuessCorrect(guess, (session as any).puzzle.solution)
    const attemptNumber = guesses.length + 1

    const newGuess = {
      attempt: attemptNumber,
      guess: guess.trim(),
      correct: isCorrect,
      timestamp: new Date().toISOString(),
    }

    const updatedGuesses = [...guesses, newGuess]
    const isGameOver = !isCorrect && attemptNumber >= maxAttempts

    // Update session with new guess, mark as completed if game is over (lost)
    const sessionUpdate: any = { guesses: updatedGuesses }
    if (isGameOver) {
      sessionUpdate.status = 'completed'
      sessionUpdate.completed_at = new Date().toISOString()
      sessionUpdate.final_score = 0 // Lost game = 0 points
    }

    await (supabase as any)
      .from('game_sessions')
      .update(sessionUpdate)
      .eq('ulid', sessionUlid)

    if (isCorrect) {
      return NextResponse.json({
        correct: true,
        attempt: attemptNumber,
        guesses: updatedGuesses,
      })
    }

    // Calculate penalty for wrong guess
    const { data: profile } = await supabase
      .from('player_profiles')
      .select('subscription_tier')
      .eq('user_id', (session as any).user_id)
      .single()

    const tier = (profile as any)?.subscription_tier || 'free'
    const penalty = tier === 'plus' && attemptNumber === 2 ? 20 : 25

    return NextResponse.json({
      correct: false,
      attempt: attemptNumber,
      attempts_remaining: maxAttempts - attemptNumber,
      penalty,
      guesses: updatedGuesses,
      game_over: isGameOver,
      solution: isGameOver ? (session as any).puzzle.solution : null,
    })
  } catch (error) {
    console.error('Error processing guess:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

