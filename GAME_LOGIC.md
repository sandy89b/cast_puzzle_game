# Cast Party Game - Core Game Logic Documentation

## Overview
Cast Party is a daily movie title guessing game where players have 2 attempts to identify the movie title with the help of hints. The game features a point-based scoring system with bonuses and penalties.

---

## 🎮 Game Features

### 1. Daily Puzzle Fetching
- **Endpoint**: `/api/puzzles/current`
- **Behavior**: Fetches one puzzle per day from the Supabase `puzzles` table
- **Status**: Only puzzles with status `'live'` are shown
- **Fallback**: If no live puzzle exists, shows "No puzzle available today" message
- **Puzzle Fields**:
  ```typescript
  {
    id: number
    title: string          // Display title
    solution: string       // Actual answer for validation
    puzzle_type: string    // e.g., "movie"
    difficulty: string     // e.g., "medium"
    starting_points: number
    hint_allowance: number // Number of hints available (typically 3)
    hints: PuzzleHint[]
  }
  ```

### 2. Game Initialization
- **Endpoint**: `/api/game/start` (POST)
- **Player State**:
  ```typescript
  {
    puzzleId: string
    points: number          // 100 (free) or 125 (plus)
    guesses: string[]       // Array of guesses made
    solved: boolean         // Whether puzzle is solved
    hintsUsed: number       // Count of hints unlocked
    startTime: Date         // For calculating time bonuses
  }
  ```
- **Session Management**:
  - Creates or restores game session
  - Prevents duplicate sessions for the same puzzle
  - Returns 422 if puzzle already completed
  - Supports both authenticated and anonymous users

### 3. Title Masking
- **Implementation**: `buildBoardTemplate()` in `lib/utils/game.ts`
- **Rules**:
  - Hide all letters (A-Z) → displayed as empty tiles
  - Keep spaces visible → shown as gaps
  - Keep punctuation visible → e.g., apostrophes, hyphens
  - Keep numbers visible (configurable)
- **Example**:
  ```
  Input:  "Back to the Future"
  Output: "_ _ _ _   _ _   _ _ _   _ _ _ _ _ _"
  
  Input:  "The Matrix"
  Output: "_ _ _   _ _ _ _ _ _"
  ```

### 4. Guess Logic
- **Endpoint**: `/api/game/[sessionUlid]/guess` (POST)
- **Maximum Attempts**: 2 guesses per game
- **Validation Process**:
  1. Normalize both guess and solution (uppercase, remove punctuation)
  2. Compare normalized strings
  3. If match → mark as solved, trigger completion
  4. If no match → deduct 5 points, record guess
  5. After 2 wrong guesses → game over, reveal solution

- **Normalization**: `normalizeGuess()` function
  ```typescript
  // Input: "back to the FUTURE!"
  // Output: "BACKTOTHEFUTURE"
  ```

- **Evaluation**: `evaluateGuess()` function
  - Creates visual feedback for each letter
  - States:
    - `correct`: Letter is in correct position (green)
    - `present`: Letter exists but wrong position (yellow)
    - `absent`: Letter not in solution (gray)
    - `visible`: Punctuation/spaces (always shown)

### 5. Hint System
- **Endpoint**: `/api/game/[sessionUlid]/hint/[hintId]` (POST)
- **Hint Structure**:
  ```typescript
  {
    id: number
    sequence: number        // 1, 2, or 3
    label: string          // e.g., "Genre Hint"
    body: string           // The actual hint text
    cost: number           // Points required to unlock
  }
  ```

- **Cost Structure**:
  - Hint 1: 5 points
  - Hint 2: 10 points
  - Hint 3: 15 points

- **Unlocking Logic**:
  - Check if user has enough points
  - Prevent re-unlocking same hint
  - Deduct points from current balance
  - Reveal hint content
  - Update session with unlocked hint IDs

### 6. Scoring System
- **Implementation**: `ScoreCalculator` class in `lib/utils/scoring.ts`

#### Starting Points
- **Free Tier**: 100 points
- **Plus Tier**: 125 points

#### Deductions
- **Wrong Guess**: -5 points per wrong guess
- **Hints**:
  - Hint 1: -5 points
  - Hint 2: -10 points
  - Hint 3: -15 points

#### Bonuses
- **First Guess Correct**: +10 points
- **Speed Bonus**: +10 points if solved in ≤30 seconds
- **Streak Bonus** (Plus members only): +1 point per day of streak (capped at 50)

#### Final Score Formula
```typescript
finalScore = basePoints 
           - (wrongGuesses × 5)
           - hintsUsed
           + firstGuessBonus
           + speedBonus
           + streakBonus
```

#### Score Calculation Example
```
Free User Example:
- Starting points: 100
- Used Hint 1: -5
- Wrong guess 1: -5
- Correct on guess 2: 0 (no first guess bonus)
- Time: 45 seconds: 0 (no speed bonus)
Final Score: 100 - 5 - 5 = 90 points

Plus User Example:
- Starting points: 125
- No hints used: 0
- Correct on first guess: +10
- Time: 25 seconds: +10
- Streak (5 days): +5
Final Score: 125 + 10 + 10 + 5 = 150 points
```

### 7. Saving Results to Supabase
- **Endpoint**: `/api/game/[sessionUlid]/complete` (POST)
- **Triggered**: When puzzle is solved (not on failure)
- **Data Saved** in `game_sessions` table:
  ```typescript
  {
    ulid: string
    puzzle_id: number
    user_id: string | null
    completed_at: timestamp
    elapsed_seconds: number
    hints_unlocked: number[]
    guesses: Guess[]
    score_breakdown: {
      base: number
      hint_penalty: number
      wrong_guess_penalty: number
      speed_bonus: number
      streak_bonus: number
      total: number
    }
    final_score: number
    status: 'completed'
  }
  ```

- **Profile Updates** (authenticated users only):
  - Add final score to `monthly_score` and `lifetime_score`
  - Update `points_balance`
  - Increment `current_streak` (Plus members)
  - Update `longest_streak` if applicable
  - Set `last_puzzle_completed_date`

### 8. Game UI Components

#### DailyGame.tsx (Main Component)
- Manages all game state
- Handles user interactions
- Coordinates API calls
- Real-time points tracking

#### GameBoard.tsx
- Displays masked title as tiles
- Shows guess feedback with color coding
- Animations for tile reveals

#### HintList.tsx
- Shows available hints
- Lock/unlock states
- Cost display
- Point balance checking

#### ScoreSummary.tsx
- Current points display
- Starting points reference
- Streak tracking
- Real-time updates

---

## 🎯 Game Flow

```
1. Player loads page
   ↓
2. Fetch daily puzzle from Supabase
   ↓
3. Initialize game session
   ↓
4. Display masked title
   ↓
5. Player interactions:
   - Enter guess OR
   - Unlock hint (deduct points)
   ↓
6. Submit guess
   ↓
7. Evaluate guess
   ↓
8. If correct:
   - Calculate final score
   - Apply bonuses
   - Save to database
   - Update profile
   ↓
9. If incorrect:
   - Deduct 5 points
   - Show feedback
   - Allow retry (if attempts remain)
   ↓
10. Game Over (solved or failed)
```

---

## 🔧 Technical Implementation

### API Routes
- `GET /api/puzzles/current` - Fetch current daily puzzle
- `POST /api/game/start` - Initialize game session
- `POST /api/game/[sessionUlid]/guess` - Submit a guess
- `POST /api/game/[sessionUlid]/hint/[hintId]` - Unlock a hint
- `POST /api/game/[sessionUlid]/complete` - Complete and score the game

### Database Tables
- `puzzles` - Daily puzzles with solutions
- `puzzle_hints` - Hints for each puzzle
- `scoring_profiles` - Point configurations by tier
- `game_sessions` - Active and completed game sessions
- `player_profiles` - User stats and subscription info

### State Management
- React state for real-time UI updates
- Session persistence in database
- Point tracking synchronized between client and server

---

## 🎨 UI Features
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Animations**: Smooth tile reveals with Framer Motion
- **Visual Feedback**: 
  - Color-coded tiles (correct, present, absent)
  - Point deduction notifications
  - Success/error messages
- **Accessibility**: Clear labels, keyboard navigation support

---

## 🚀 Future Enhancements
- Archive mode for past puzzles
- Multiplayer/competitive mode
- Custom puzzle creation
- Social sharing
- Achievement system
- Power-ups and special items

---

## 📊 Scoring Profiles (from seed data)

### Free Tier Profile
```json
{
  "base_points": 100,
  "hint_costs": { "1": 5, "2": 10, "3": 15 },
  "speed_bonus": {
    "under_30": { "window_seconds": 30, "bonus_points": 10 }
  },
  "streak_bonus": null
}
```

### Plus Tier Profile
```json
{
  "base_points": 125,
  "hint_costs": { "1": 5, "2": 10, "3": 15 },
  "speed_bonus": {
    "under_30": { "window_seconds": 30, "bonus_points": 10 }
  },
  "streak_bonus": {
    "daily_increment": 1,
    "cap": 50
  }
}
```

---

## ✅ Implementation Checklist

- [x] Daily puzzle fetching from Supabase
- [x] Game session initialization and persistence
- [x] Title masking (hide letters, show punctuation/spaces)
- [x] Guess validation and normalization
- [x] 2-guess limit enforcement
- [x] Hint system with progressive costs
- [x] Real-time point deductions
- [x] Scoring system with all bonuses and penalties
- [x] Database persistence of results
- [x] Profile updates (scores, streaks)
- [x] Responsive UI with animations
- [x] Error handling and edge cases
- [x] Anonymous and authenticated user support

