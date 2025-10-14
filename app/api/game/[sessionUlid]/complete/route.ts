import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { ScoreCalculator } from '@/lib/utils/scoring'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionUlid: string }> }
) {
  try {
    const { sessionUlid } = await params
    const body = await request.json()
    const { elapsed_seconds, correct_on_first_guess } = body

    if (typeof elapsed_seconds !== 'number' || elapsed_seconds < 0) {
      return NextResponse.json(
        { error: 'Valid elapsed_seconds is required' },
        { status: 400 }
      )
    }

    const correctOnFirstGuess = correct_on_first_guess === true

    const supabase = await createServerSupabaseClient()

    // Get the session with puzzle and scoring profile
    const { data: session, error: sessionError } = await supabase
      .from('game_sessions')
      .select(`
        *,
        puzzle:puzzles(
          *,
          scoring_profile:scoring_profiles(*)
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

    const guesses = (session as any).guesses || []
    const isWin = guesses.some((g: any) => g.correct)

    if (!isWin) {
      return NextResponse.json(
        { error: 'Puzzle not solved' },
        { status: 422 }
      )
    }

    // Get player profile if user is authenticated
    let profile = null
    let subscriptionTier = 'free'
    let streakDays = 0

    if ((session as any).user_id) {
      const { data: playerProfile } = await supabase
        .from('player_profiles')
        .select('*')
        .eq('user_id', (session as any).user_id)
        .single()

      profile = playerProfile
      subscriptionTier = (playerProfile as any)?.subscription_tier || 'free'
      streakDays = (playerProfile as any)?.current_streak || 0
    }

    // Get scoring profile
    const scoringProfile = (session as any).puzzle.scoring_profile || await getScoringProfile(supabase, subscriptionTier)

    // Calculate score
    const calculator = new ScoreCalculator()
    const hintsUsedCount = ((session as any).hints_unlocked || []).length
    const wrongGuessCount = guesses.filter((g: any) => !g.correct).length

    const scoreBreakdown = calculator.calculateScore(
      scoringProfile,
      elapsed_seconds,
      hintsUsedCount,
      wrongGuessCount,
      streakDays,
      subscriptionTier,
      correctOnFirstGuess
    )

    // Update session
    await (supabase as any)
      .from('game_sessions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        elapsed_seconds,
        final_score: scoreBreakdown.total,
        score_breakdown: scoreBreakdown,
      })
      .eq('ulid', sessionUlid)

    // Update player profile if authenticated
    if (profile && (session as any).user_id) {
      await updatePlayerProfile(supabase, profile, scoreBreakdown.total, streakDays, subscriptionTier)
    }

    return NextResponse.json({
      score_breakdown: scoreBreakdown,
      session: {
        ulid: (session as any).ulid,
        status: 'completed',
        completed_at: new Date().toISOString(),
        elapsed_seconds,
        final_score: scoreBreakdown.total,
      },
    })
  } catch (error) {
    console.error('Error completing game:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function getScoringProfile(supabase: any, tier: string) {
  const slug = tier === 'plus' ? 'plus-tier' : 'free-tier'
  
  const { data } = await supabase
    .from('scoring_profiles')
    .select('*')
    .eq('slug', slug)
    .single()

  if (data) return data

  // Fallback to default
  const { data: defaultProfile } = await supabase
    .from('scoring_profiles')
    .select('*')
    .eq('is_default', true)
    .single()

  return defaultProfile
}

async function updatePlayerProfile(
  supabase: any,
  profile: any,
  score: number,
  currentStreak: number,
  subscriptionTier: string
) {
  const today = new Date().toISOString().split('T')[0]
  const lastCompleted = profile.last_puzzle_completed_date

  let newStreak = currentStreak
  let newLongestStreak = profile.longest_streak || 0

  if (subscriptionTier === 'plus') {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]

    if (lastCompleted === yesterdayStr) {
      newStreak = currentStreak + 1
      newLongestStreak = Math.max(newLongestStreak, newStreak)
    } else if (lastCompleted !== today) {
      newStreak = 1
      newLongestStreak = Math.max(newLongestStreak, 1)
    }
  }

  await supabase
    .from('player_profiles')
    .update({
      monthly_score: (profile.monthly_score || 0) + score,
      lifetime_score: (profile.lifetime_score || 0) + score,
      points_balance: (profile.points_balance || 0) + score,
      current_streak: newStreak,
      longest_streak: newLongestStreak,
      last_puzzle_completed_date: today,
    })
    .eq('id', profile.id)
}

