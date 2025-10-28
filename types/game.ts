export interface Puzzle {
  id: number
  ulid: string
  reference: string | null
  title: string
  solution: string
  puzzle_type: string
  puzzle_year: string
  difficulty: string | null
  starting_points: number
  hint_allowance: number
  metadata: Record<string, any> | null
  status: string
  publish_at: string | null
  released_at: string | null
  archive_available_at: string | null
  archive_type: 'daily' | 'subscriber' | 'bonus'
  puzzle_number: number | null
  is_scored: boolean
  archive_access_tier: string
  scoring_profile?: ScoringProfile
  hints?: PuzzleHint[]
}

export interface PuzzleHint {
  id: number
  puzzle_id: number
  sequence: number
  label: string | null
  body: string
  cost: number
  metadata: Record<string, any> | null
}

export interface ScoringProfile {
  id: number
  ulid: string
  name: string
  slug: string
  base_points: number
  hint_costs: Record<string, number> | null
  speed_bonus: SpeedBonusConfig | null
  streak_bonus: StreakBonusConfig | null
  is_default: boolean
}

export interface SpeedBonusConfig {
  under_30?: { window_seconds: number; bonus_points: number }
  under_60?: { window_seconds: number; bonus_points: number }
}

export interface StreakBonusConfig {
  daily_increment: number
  cap: number | null
}

export interface PlayerProfile {
  id: number
  user_id: string
  points_balance: number
  current_streak: number
  longest_streak: number
  monthly_score: number
  lifetime_score: number
  subscription_tier: string
  last_puzzle_completed_date: string | null
  metadata: Record<string, any> | null
}

export interface GameSession {
  id: number
  ulid: string
  puzzle_id: number
  user_id: string | null
  session_token: string | null
  started_at: string
  completed_at: string | null
  elapsed_seconds: number | null
  hints_unlocked: number[]
  guesses: Guess[]
  score_breakdown: ScoreBreakdown | null
  final_score: number | null
  status: 'active' | 'completed' | 'abandoned'
}

export interface Guess {
  attempt: number
  guess: string
  correct: boolean
  timestamp: string
}

export interface ScoreBreakdown {
  base: number
  hint_penalty: number
  wrong_guess_penalty: number
  speed_bonus: number
  streak_bonus: number
  total: number
}

export type TileState = 'empty' | 'correct' | 'present' | 'present-other-word' | 'absent' | 'space' | 'visible'

export interface BoardSlot {
  type: 'letter' | 'space' | 'visible'
  char?: string
  solution?: string
  raw?: string
  state: TileState
}

export interface LeaderboardEntry {
  id: string
  name: string
  score: number
  streak: number
  position: number
}

