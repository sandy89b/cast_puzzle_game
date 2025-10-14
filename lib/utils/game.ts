/**
 * Cast Party Game - Core Game Logic Utilities
 * 
 * This module contains the core game mechanics for the daily movie title puzzle game.
 * 
 * GAME RULES:
 * - Players have 2 attempts to guess the movie title
 * - Starting points: 125 for Plus subscribers, 100 for Free users
 * - Each wrong guess deducts 5 points
 * - Hints cost: Hint 1 = -5, Hint 2 = -10, Hint 3 = -15 points
 * - Bonuses:
 *   - +10 points for correct guess on first attempt
 *   - +10 points for solving in under 30 seconds
 *   - Streak bonuses for Plus subscribers
 * 
 * TITLE MASKING:
 * - All letters (A-Z) are hidden
 * - Spaces, punctuation, and numbers remain visible
 * - Example: "Back to the Future" → "_ _ _ _   _ _   _ _ _   _ _ _ _ _ _"
 * 
 * GUESS EVALUATION:
 * - Guesses are normalized (uppercase, no punctuation)
 * - Each letter is compared position by position
 * - States: correct (exact match), present (letter exists), absent (wrong letter)
 */

import type { BoardSlot, TileState } from '@/types/game'

export function generateULID(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`
}

export function normalizeGuess(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function buildBoardTemplate(solution: string, revealNumbers: boolean = false): BoardSlot[] {
  const source = solution || ''
  return Array.from(source).map((char) => {
    if (char === ' ') {
      return { type: 'space', state: 'space' }
    }

    if (/\d/.test(char)) {
      if (revealNumbers) {
        return { type: 'visible', char, state: 'visible' }
      }
      return { type: 'letter', solution: char.toUpperCase(), raw: char, state: 'empty' }
    }

    if (/[A-Za-z]/.test(char)) {
      return { type: 'letter', solution: char.toUpperCase(), raw: char, state: 'empty' }
    }

    return { type: 'visible', char, state: 'visible' }
  })
}

export function evaluateGuess(guess: string, solution: string): BoardSlot[] {
  const normalized = normalizeGuess(guess)
  const guessChars = Array.from(normalized)
  const boardTemplate = buildBoardTemplate(solution)
  const solutionLetters = boardTemplate
    .filter((slot) => slot.type === 'letter')
    .map((slot) => slot.solution!)

  const letterCounts: Record<string, number> = {}
  solutionLetters.forEach((char) => {
    letterCounts[char] = (letterCounts[char] || 0) + 1
  })

  const result: BoardSlot[] = []
  let guessPointer = 0
  let letterPointer = 0

  boardTemplate.forEach((slot) => {
    if (slot.type === 'space') {
      result.push({ type: 'space', char: '', state: 'space' })
      return
    }

    if (slot.type === 'visible') {
      result.push({ ...slot })
      return
    }

    const guessChar = guessChars[guessPointer] ?? ''
    const solutionChar = solutionLetters[letterPointer] ?? ''
    guessPointer += 1
    letterPointer += 1

    if (!guessChar) {
      result.push({ type: 'letter', char: '', state: 'empty', solution: solutionChar })
      return
    }

    if (guessChar === solutionChar) {
      result.push({ type: 'letter', char: guessChar, state: 'correct', solution: solutionChar })
      if (letterCounts[guessChar] !== undefined) {
        letterCounts[guessChar] -= 1
      }
    } else {
      result.push({ type: 'letter', char: guessChar, state: 'present', solution: solutionChar })
    }
  })

  // Second pass for present/absent
  result.forEach((tile) => {
    if (tile.state !== 'present') return

    const remaining = letterCounts[tile.char!] ?? 0
    if (remaining > 0) {
      tile.state = 'present'
      letterCounts[tile.char!] = remaining - 1
    } else {
      tile.state = 'absent'
    }
  })

  return result
}

export function isGuessCorrect(guess: string, solution: string): boolean {
  return normalizeGuess(guess) === normalizeGuess(solution)
}

