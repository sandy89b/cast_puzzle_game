# Cast Party Game - Quick Feature Reference

## 🎮 Core Game Mechanics

### Player Attempts
- **Maximum Guesses**: 2 per game
- **Guess Validation**: Case-insensitive, punctuation ignored

### Points System

#### Starting Points
| Tier | Starting Points |
|------|----------------|
| Free | 100 |
| Plus | 125 |

#### Deductions
| Action | Points Deducted |
|--------|----------------|
| Wrong Guess | -5 |
| Hint 1 | -5 |
| Hint 2 | -10 |
| Hint 3 | -15 |

#### Bonuses
| Achievement | Points Awarded | Eligibility |
|------------|---------------|-------------|
| Correct on 1st Guess | +10 | All users |
| Solved in ≤30 seconds | +10 | All users |
| Streak Bonus | +1 per day (max 50) | Plus only |

### Example Score Calculations

**Perfect Game (Plus User)**
```
Starting: 125
First Guess: +10
Speed (<30s): +10
Streak (5 days): +5
Final: 150 points
```

**Typical Game (Free User)**
```
Starting: 100
Hint 1: -5
Hint 2: -10
Wrong Guess: -5
Correct on 2nd: 0
Final: 80 points
```

## 🎯 Title Masking Rules

- **Letters (A-Z)**: Hidden as `_`
- **Spaces**: Visible as gaps
- **Punctuation**: Visible (`, - : !`)
- **Numbers**: Visible

**Examples:**
```
"The Matrix" → "_ _ _   _ _ _ _ _ _"
"Ocean's 11" → "_ _ _ _ _'_   11"
```

## 🔗 API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/puzzles/current` | GET | Fetch daily puzzle |
| `/api/game/start` | POST | Initialize game session |
| `/api/game/[id]/guess` | POST | Submit a guess |
| `/api/game/[id]/hint/[hintId]` | POST | Unlock hint |
| `/api/game/[id]/complete` | POST | Finalize score |

## 📊 Database Tables

| Table | Purpose |
|-------|---------|
| `puzzles` | Daily puzzles and solutions |
| `puzzle_hints` | Hints for each puzzle |
| `game_sessions` | Active/completed games |
| `player_profiles` | User stats and tier |
| `scoring_profiles` | Point configurations |

## 🎨 UI Components

| Component | Location | Purpose |
|-----------|----------|---------|
| DailyGame | `app/DailyGame.tsx` | Main game logic |
| GameBoard | `components/GameBoard.tsx` | Title display grid |
| HintList | `components/HintList.tsx` | Hint management |
| ScoreSummary | `components/ScoreSummary.tsx` | Points/streak display |

## 📁 Key Files

| File | Purpose |
|------|---------|
| `lib/utils/game.ts` | Core game utilities |
| `lib/utils/scoring.ts` | Score calculation |
| `GAME_LOGIC.md` | Full documentation |
| `TESTING_GUIDE.md` | Test scenarios |
| `IMPLEMENTATION_SUMMARY.md` | What was built |

## 🚀 Quick Start

1. **Setup Database**:
   ```bash
   cd supabase && supabase db reset
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```

3. **Test Game**:
   - Solution: "THE USUAL SUSPECTS"
   - Try with/without hints
   - Test both tiers

## ✅ Implementation Status

All features **100% complete**:
- ✅ Daily puzzle fetching
- ✅ Game initialization
- ✅ Title masking
- ✅ Guess logic (2 attempts)
- ✅ Hint system (3 hints)
- ✅ Scoring system
- ✅ Database persistence
- ✅ Full UI with animations

---

**For detailed information**, see:
- **GAME_LOGIC.md** - Complete technical docs
- **TESTING_GUIDE.md** - Testing scenarios
- **IMPLEMENTATION_SUMMARY.md** - Build details

