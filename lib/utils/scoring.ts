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
    subscriptionTier: string
  ): ScoreCalculation {
    const base = scoringProfile.base_points
    const hintPenalty = this.calculateHintPenalty(scoringProfile.hint_costs, hintsUsed)
    const wrongGuessPenalty = this.calculateWrongGuessPenalty(subscriptionTier, wrongGuesses)
    const speedBonus = this.calculateSpeedBonus(scoringProfile.speed_bonus, elapsedSeconds)
    const streakBonus = subscriptionTier === 'plus' 
      ? this.calculateStreakBonus(scoringProfile.streak_bonus, streakDays)
      : 0

    const total = Math.max(0, base - hintPenalty - wrongGuessPenalty + speedBonus + streakBonus)

    return {
      base,
      hint_penalty: hintPenalty,
      wrong_guess_penalty: wrongGuessPenalty,
      speed_bonus: speedBonus,
      streak_bonus: streakBonus,
      total,
    }
  }

  private calculateHintPenalty(
    hintCosts: Record<string, number> | null,
    hintsUsed: number
  ): number {
    if (!hintCosts) return 0
    
    let penalty = 0
    for (let i = 1; i <= hintsUsed; i++) {
      penalty += hintCosts[i.toString()] || 0
    }
    return penalty
  }

  private calculateWrongGuessPenalty(tier: string, wrongGuessCount: number): number {
    if (wrongGuessCount === 0) return 0

    if (tier === 'plus') {
      let penalty = 25
      if (wrongGuessCount > 1) {
        penalty += 20
      }
      return penalty
    }

    return wrongGuessCount * 25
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

