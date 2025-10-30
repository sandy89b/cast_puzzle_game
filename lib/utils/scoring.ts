import type { ScoringProfile, SpeedBonusConfig, StreakBonusConfig } from '@/types/game'

export interface ScoreCalculation {
  base: number
  hint_penalty: number
  wrong_guess_penalty: number
  speed_bonus: number
  streak_bonus: number
  total: number
}

export class ScoreCalculator {
  calculateScore(
    scoringProfile: ScoringProfile,
    elapsedSeconds: number,
    hintsUsed: number,
    wrongGuesses: number,
    streakDays: number,
    subscriptionTier: string,
    correctOnFirstGuess: boolean = false
  ): ScoreCalculation {
    const base = scoringProfile.base_points
    const hintPenalty = this.calculateHintPenalty(scoringProfile.hint_costs, hintsUsed)
    const wrongGuessPenalty = this.calculateWrongGuessPenalty(subscriptionTier, wrongGuesses)
    
    // Speed bonus: +10 if solved in under 30 seconds
    const speedBonus = elapsedSeconds <= 30 ? 10 : 0
    
    // First guess bonus: +10 if correct on first guess
    const firstGuessBonus = correctOnFirstGuess ? 10 : 0
    
    // Streak bonus (Plus members only)
    const streakBonus = subscriptionTier === 'plus' 
      ? this.calculateStreakBonus(scoringProfile.streak_bonus, streakDays)
      : 0

    const total = Math.max(0, base - hintPenalty - wrongGuessPenalty + speedBonus + firstGuessBonus + streakBonus)

    return {
      base,
      hint_penalty: hintPenalty,
      wrong_guess_penalty: wrongGuessPenalty,
      speed_bonus: speedBonus + firstGuessBonus, // Combine both bonuses in speed_bonus field
      streak_bonus: streakBonus,
      total,
    }
  }

  private calculateHintPenalty(
    hintCosts: Record<string, number> | null,
    hintsUsed: number
  ): number {
    // Use fixed hint costs: Hint 1 = -5, Hint 2 = -10, Hint 3 = -15
    let penalty = 0
    for (let i = 1; i <= hintsUsed; i++) {
      if (i === 1) penalty += 5
      else if (i === 2) penalty += 10
      else if (i === 3) penalty += 15
    }
    return penalty
  }

  private calculateWrongGuessPenalty(tier: string, wrongGuessCount: number): number {
    // First wrong guess: -5 points
    // Second wrong guess: -15 points
    if (wrongGuessCount === 0) return 0
    if (wrongGuessCount === 1) return 5
    if (wrongGuessCount >= 2) return 5 + 15 // Total: 20 points for 2 wrong guesses
    return 0
  }

  private calculateSpeedBonus(
    speedBonusConfig: SpeedBonusConfig | null,
    seconds: number
  ): number {
    if (!speedBonusConfig) return 0

    if (speedBonusConfig.under_30 && seconds <= speedBonusConfig.under_30.window_seconds) {
      return speedBonusConfig.under_30.bonus_points
    }

    if (speedBonusConfig.under_60 && seconds <= speedBonusConfig.under_60.window_seconds) {
      return speedBonusConfig.under_60.bonus_points
    }

    return 0
  }

  private calculateStreakBonus(
    streakBonusConfig: StreakBonusConfig | null,
    streakDays: number
  ): number {
    if (!streakBonusConfig || streakDays <= 1) return 0

    const increment = streakBonusConfig.daily_increment
    const bonus = increment * (streakDays - 1)

    if (streakBonusConfig.cap !== null) {
      return Math.min(bonus, streakBonusConfig.cap)
    }

    return bonus
  }
}

