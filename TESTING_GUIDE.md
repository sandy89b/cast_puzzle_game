# Cast Party Game - Testing Guide

This guide helps you test all the core game logic features to ensure everything works as expected.

---

## 🧪 Pre-Testing Setup

### 1. Database Setup
Ensure your Supabase database is set up with the migrations:

```bash
# If using Supabase CLI
cd supabase
supabase db reset  # This will run all migrations and seed data
```

Or manually run these migrations in order:
1. `20250101000001_initial_schema.sql`
2. `20250101000002_seed_data.sql`
3. `20250101000003_rls_policies.sql`

### 2. Verify Seed Data
Check that you have:
- ✅ 2 scoring profiles (free-tier, plus-tier)
- ✅ 1 live puzzle ("Classic Mystery Thriller")
- ✅ 3 hints for the puzzle

---

## 🎯 Test Scenarios

### Test 1: Daily Puzzle Display
**Objective**: Verify the puzzle loads correctly

**Steps**:
1. Navigate to the home page (`/`)
2. Check that you see:
   - Puzzle title: "Classic Mystery Thriller"
   - Difficulty badge: "medium"
   - Puzzle type badge: "movie"
   - Masked title with empty letter tiles and visible spaces

**Expected Result**: 
- Title shows as: `_ _ _   _ _ _ _ _   _ _ _ _ _ _ _ _` (for "THE USUAL SUSPECTS")
- All UI elements are visible
- No error messages

---

### Test 2: Free User - Game Initialization
**Objective**: Test game start for non-authenticated user

**Steps**:
1. Open the game (not logged in)
2. Check the "Your Progress" card

**Expected Result**:
- Starting Points: **100**
- Points Available: **100**
- Attempt: 1 / 2
- 0/3 hints unlocked

---

### Test 3: Plus User - Game Initialization
**Objective**: Test game start for Plus subscriber

**Steps**:
1. Create a test user account
2. Manually update their profile in Supabase:
   ```sql
   UPDATE player_profiles 
   SET subscription_tier = 'plus' 
   WHERE user_id = 'YOUR_USER_ID';
   ```
3. Reload the page

**Expected Result**:
- Starting Points: **125**
- Points Available: **125**
- "Plus" badge visible in header

---

### Test 4: Wrong Guess Penalty
**Objective**: Verify point deduction on wrong guess

**Steps**:
1. Start fresh game
2. Enter wrong guess: "The Matrix"
3. Click "Submit Guess"

**Expected Result**:
- Points deducted: 100 → **95** (or 125 → **120** for Plus)
- Message: "Not quite. Adjust your guess and try again. (-5 points)"
- Attempt counter: 2 / 2
- Guess row shows color-coded feedback

---

### Test 5: Hint System
**Objective**: Test hint unlocking and point deduction

**Steps**:
1. Start fresh game
2. Click "Unlock" on Hint 1 (cost: 5 points)
3. Check points
4. Click "Unlock" on Hint 2 (cost: 10 points)
5. Check points
6. Click "Unlock" on Hint 3 (cost: 15 points)
7. Check points

**Expected Results**:
- After Hint 1: 100 → **95** (or 125 → **120**)
- After Hint 2: 95 → **85** (or 120 → **110**)
- After Hint 3: 85 → **70** (or 110 → **95**)
- Each hint content is revealed
- "Unlock" button becomes disabled
- Message shows: "Hint X unlocked. (-X points)"

---

### Test 6: Correct Guess - First Try
**Objective**: Test first guess bonus

**Steps**:
1. Start fresh game
2. Enter correct answer: "The Usual Suspects"
3. Submit within 30 seconds

**Expected Result**:
- Game marked as solved
- Message: "You solved it! Keep your streak going tomorrow."
- Score calculation:
  - Base: 100 (or 125)
  - First guess bonus: +10
  - Speed bonus (if < 30s): +10
  - Final: **120** (or **145** for Plus)

---

### Test 7: Correct Guess - Second Try
**Objective**: Test scoring without first guess bonus

**Steps**:
1. Start fresh game
2. Enter wrong guess: "The Matrix" (-5 points)
3. Enter correct guess: "The Usual Suspects"
4. Take more than 30 seconds total

**Expected Result**:
- Score calculation:
  - Base: 100 (or 125)
  - Wrong guess penalty: -5
  - First guess bonus: 0 (not first try)
  - Speed bonus: 0 (took too long)
  - Final: **95** (or **120** for Plus)

---

### Test 8: Game Over - No Guesses Remaining
**Objective**: Test failure state

**Steps**:
1. Start fresh game
2. Enter wrong guess: "The Matrix"
3. Enter another wrong guess: "Inception"

**Expected Result**:
- Message: "Out of guesses. The answer was THE USUAL SUSPECTS."
- Input field disabled
- Submit button disabled
- No score saved (puzzle not solved)

---

### Test 9: Combined: Hints + Wrong Guess + Correct
**Objective**: Test complex scoring scenario

**Steps**:
1. Start fresh game (Free user, 100 points)
2. Unlock Hint 1 (-5 points → 95)
3. Unlock Hint 2 (-10 points → 85)
4. Enter wrong guess: "Seven" (-5 points → 80)
5. Enter correct guess: "The Usual Suspects"
6. Total time: 45 seconds (no speed bonus)

**Expected Result**:
- Score calculation:
  - Base: 100
  - Hint penalties: -15
  - Wrong guess penalty: -5
  - First guess bonus: 0
  - Speed bonus: 0
  - Final: **80**

---

### Test 10: Speed Bonus (Under 30 Seconds)
**Objective**: Test speed bonus award

**Steps**:
1. Start fresh game
2. Immediately enter correct answer: "The Usual Suspects"
3. Submit within 30 seconds

**Expected Result**:
- Timer shows elapsed time < 30s
- Score includes +10 speed bonus
- First guess bonus also applies: +10
- Total bonuses: +20

---

### Test 11: Plus Member Streak Bonus
**Objective**: Test streak calculation for Plus users

**Steps**:
1. Create Plus user account
2. Update profile streak:
   ```sql
   UPDATE player_profiles 
   SET current_streak = 5, 
       subscription_tier = 'plus',
       last_puzzle_completed_date = CURRENT_DATE - INTERVAL '1 day'
   WHERE user_id = 'YOUR_USER_ID';
   ```
3. Complete the puzzle correctly
4. Check final score

**Expected Result**:
- Streak bonus: +5 (5 days × 1 point/day)
- Total score includes streak bonus
- Streak increments to 6 after completion

---

### Test 12: Session Persistence
**Objective**: Verify game state is saved

**Steps**:
1. Start game
2. Make 1 wrong guess
3. Unlock 1 hint
4. Refresh the page

**Expected Result**:
- Previous guess is still visible in row 1
- Hint remains unlocked
- Points reflect previous deductions
- Attempt counter shows 2/2 (one guess used)
- Can continue playing

---

### Test 13: Duplicate Session Prevention
**Objective**: Prevent playing same puzzle twice

**Steps**:
1. Complete puzzle successfully
2. Refresh page
3. Try to start game again

**Expected Result**:
- Message: "You have already completed this puzzle!"
- Cannot make new guesses
- Shows completion state

---

### Test 14: Title Masking Edge Cases
**Objective**: Test special characters in titles

**Expected Behavior**:
- Letters: Hidden as `_`
- Spaces: Visible gaps
- Punctuation: Visible (e.g., `'`, `-`, `:`)
- Numbers: Configurable (currently visible)

**Test Cases**:
```
"2001: A Space Odyssey" → "2001: _   _ _ _ _ _   _ _ _ _ _ _ _"
"Ocean's Eleven" → "_ _ _ _ _'_   _ _ _ _ _ _"
"Spider-Man" → "_ _ _ _ _ _-_ _ _"
```

---

### Test 15: Anonymous User Flow
**Objective**: Test game without authentication

**Steps**:
1. Play game without logging in
2. Make guesses and unlock hints
3. Complete puzzle

**Expected Result**:
- Game works fully
- Session tracked via cookie/local storage
- Score calculated correctly
- BUT profile not updated (no user account)
- Cannot see on leaderboard

---

## 🐛 Common Issues & Solutions

### Issue: Puzzle not showing
**Solution**: Check that puzzle status is 'live' in database

### Issue: Points not deducting
**Solution**: Check browser console for API errors

### Issue: Hints not unlocking
**Solution**: Verify hint costs in database match implementation

### Issue: Score calculation incorrect
**Solution**: Check scoring_profiles in database have correct values:
- Free tier: base_points = 100
- Plus tier: base_points = 125
- Hint costs: {"1": 5, "2": 10, "3": 15}

---

## ✅ Final Verification Checklist

Run through this checklist to confirm everything works:

- [ ] Daily puzzle loads from Supabase
- [ ] Title is properly masked
- [ ] Free users start with 100 points
- [ ] Plus users start with 125 points
- [ ] Wrong guess deducts 5 points
- [ ] Hint 1 costs 5 points
- [ ] Hint 2 costs 10 points  
- [ ] Hint 3 costs 15 points
- [ ] First guess correct gives +10 bonus
- [ ] Under 30 seconds gives +10 bonus
- [ ] Plus members get streak bonuses
- [ ] Maximum 2 guesses enforced
- [ ] Game over reveals solution
- [ ] Scores saved to database
- [ ] Profile updated on completion
- [ ] Session persists across refreshes
- [ ] Cannot replay completed puzzle
- [ ] Leaderboard shows top players

---

## 📊 Test Data Reference

### Sample Puzzle (from seed data)
- **Title**: Classic Mystery Thriller
- **Solution**: THE USUAL SUSPECTS
- **Type**: movie
- **Difficulty**: medium
- **Starting Points**: 100
- **Hint Allowance**: 3

### Hints
1. **Hint 1** (5 pts): "This 1995 neo-noir mystery thriller was directed by Bryan Singer."
2. **Hint 2** (10 pts): "Stars Kevin Spacey, Gabriel Byrne, and Benicio del Toro."
3. **Hint 3** (15 pts): "The film revolves around a heist gone wrong and the mysterious crime lord Keyser Söze."

---

## 🎓 Testing Tips

1. **Clear Session**: Use incognito/private browsing to test fresh sessions
2. **Database Reset**: Reset database between major tests to ensure clean state
3. **Console Logs**: Keep browser console open to catch errors
4. **Network Tab**: Monitor API calls to verify correct data flow
5. **Multiple Browsers**: Test on different browsers for compatibility

---

Happy Testing! 🎬🎮

