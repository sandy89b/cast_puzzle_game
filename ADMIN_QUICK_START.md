# Admin Panel - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Create Admin User (One-Time Setup)

Go to your Supabase Dashboard:
1. Open **Authentication** → **Users**
2. Click **"Add User"** button
3. Fill in:
   - **Email**: `admin@puzzle.com`
   - **Password**: `123123`
   - **Auto Confirm**: ✅ Yes
4. Click **"Create User"**

### Step 2: Login as Admin

1. Go to your website
2. Click **"Login"**
3. Enter:
   - Email: `admin@puzzle.com`
   - Password: `123123`
4. Click **"Sign In"**

### Step 3: Access Admin Panel

After login, you'll see an **"Admin"** button in the top navigation.  
Click it to enter the admin panel!

---

## 📋 What Can You Do?

### 🎬 Manage Puzzles
**Location**: `/admin/puzzles`

**Add New Puzzle:**
1. Click **"Add New Puzzle"**
2. Fill in:
   - Title: e.g., "1990s Movie"
   - Solution: e.g., "Back to the Future"
   - Type: Movie/TV Show
   - Difficulty: Easy/Standard/Hard
   - 3 Hints (actor names)
3. Click **"Create Puzzle"**

**Edit Puzzle:**
1. Find puzzle in table
2. Click **"Edit"**
3. Make changes
4. Click **"Update Puzzle"**

**Delete Puzzle:**
1. Find puzzle in table
2. Click **"Delete"**
3. Confirm deletion

---

### 👥 View Users
**Location**: `/admin/users`

- See all registered players
- Check subscription status
- View scores and streaks
- Search by user ID

---

### 📊 View Analytics
**Location**: `/admin/analytics`

See real-time stats:
- Total puzzles, users, sessions
- Completion rates
- Average scores
- Subscription rates
- Revenue estimates

---

### 🎮 Monitor Game Sessions
**Location**: `/admin/sessions`

Track active gameplay:
- Live sessions
- Completion status
- Player scores
- Time taken

---

## 🎯 Common Tasks

### Task: Add a Daily Puzzle

```
1. Click "Admin" → "Puzzles"
2. Click "Add New Puzzle"
3. Enter:
   - Title: "2000s Movie"
   - Solution: "The Dark Knight"
   - Type: Movie
   - Difficulty: Standard
   - Hint 1: "Christian Bale"
   - Hint 2: "Heath Ledger"
   - Hint 3: "Christopher Nolan"
   - Status: Published
   - Publish Date: (select today)
4. Click "Create Puzzle"
```

### Task: Check How Many Players Today

```
1. Click "Admin" → "Dashboard"
2. Look at "Active Now" card
3. View "Recent Game Sessions" panel
```

### Task: See Top Players This Month

```
1. Click "Admin" → "Dashboard"
2. Check "Top Players This Month" panel
```

### Task: View Subscription Revenue

```
1. Click "Admin" → "Analytics"
2. Look at "User Statistics" section
3. See "Est. MRR" card (Monthly Recurring Revenue)
```

---

## 💡 Tips & Tricks

### Puzzle Creation Tips
- Use clear, recognizable actor names for hints
- Start easy, make Hint 3 harder (could be director)
- Check solution spelling carefully!
- Set publish date for future scheduling

### Managing Users
- Use search to find specific users
- Check subscription badges (⭐ = Plus)
- Monitor streaks for engaged players

### Understanding Analytics
- Completion Rate = (Completed ÷ Total Sessions) × 100
- Subscription Rate = (Plus Users ÷ Total Users) × 100
- High completion rate = Good puzzle difficulty
- Low completion rate = Puzzles might be too hard

---

## ⚠️ Important Notes

### Security
- ⚠️ **Change the default password** after first login!
- 🔒 Never share admin credentials
- 📱 Only access from secure devices

### Best Practices
- ✅ Always test new puzzles before publishing
- ✅ Keep a backup of puzzle data
- ✅ Monitor analytics regularly
- ✅ Schedule puzzles in advance
- ✅ Double-check actor names (spelling matters!)

### What NOT to Do
- ❌ Don't delete puzzles that users are playing
- ❌ Don't change solutions after publishing
- ❌ Don't create duplicate puzzles
- ❌ Don't forget to set publish dates

---

## 🆘 Troubleshooting

### Can't See Admin Button
**Solution**: 
- Make sure you're logged in as `admin@puzzle.com`
- Refresh the page
- Clear browser cache

### Can't Create Puzzle
**Check**:
- All required fields filled?
- Solution spelled correctly?
- At least one hint provided?
- Valid publish date?

### Changes Not Showing
**Try**:
- Refresh the page
- Check if puzzle status is "Published"
- Verify publish date is not in future

---

## 📱 Mobile Access

The admin panel works on mobile devices!
- Tables scroll horizontally
- Forms stack vertically
- All buttons are touch-friendly

---

## 🎓 Learn More

For detailed information:
- **Full Documentation**: See `ADMIN_SETUP.md`
- **Technical Details**: See `ADMIN_PANEL_SUMMARY.md`

---

## 🎉 You're Ready!

You now have everything you need to manage Cast Party Game!

**Next Steps:**
1. ✅ Create your first puzzle
2. ✅ Explore the analytics
3. ✅ Monitor user activity
4. ✅ Keep the game fresh with new puzzles!

---

**Questions?** Review the documentation or check the troubleshooting section above.

**Happy Managing! 🎬**

