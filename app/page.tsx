import { createServerSupabaseClient } from '@/lib/supabase/server'
import GameWithAds from './GameWithAds'

export const dynamic = 'force-dynamic'

async function getPuzzleData() {
  const supabase = await createServerSupabaseClient()

  // Get current puzzle
  const { data: puzzle } = await supabase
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

  // Get user
  const { data: { user } } = await supabase.auth.getUser()

  // Get player profile
  let profile = null
  if (user) {
    const { data: playerProfile } = await supabase
      .from('player_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()

    profile = playerProfile

    // Create profile if it doesn't exist
    if (!playerProfile) {
      const { data: newProfile } = await (supabase as any)
        .from('player_profiles')
        .insert({
          user_id: user.id,
          points_balance: 0,
          current_streak: 0,
          longest_streak: 0,
          monthly_score: 0,
          lifetime_score: 0,
          subscription_tier: 'free',
        })
        .select()
        .single()

      profile = newProfile
    }
  }

  // Get leaderboard
  const { data: leaderboard } = await supabase
    .from('player_profiles')
    .select('id, monthly_score, current_streak, user_id')
    .order('monthly_score', { ascending: false })
    .order('id', { ascending: true })
    .limit(10)

  // Get user names for leaderboard (simplified version)
  const leaderboardWithNames = (leaderboard || []).map((entry: any, index: number) => ({
    id: entry.id.toString(),
    name: `Player ${entry.id}`,
    score: entry.monthly_score,
    streak: entry.current_streak,
    position: index + 1,
  }))

  return {
    puzzle,
    profile,
    leaderboard: leaderboardWithNames,
    user,
  }
}

export default async function HomePage() {
  const { puzzle, profile, leaderboard, user } = await getPuzzleData()

  return (
    <GameWithAds
      puzzle={puzzle}
      profile={profile}
      leaderboard={leaderboard}
      isAuthenticated={!!user}
    />
  )
}
