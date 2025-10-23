# 🧪 Archive Feature - Testing Guide

## 🎯 How to Test the Archive Feature

### **Prerequisites**
```bash
# Start the development server
npm run dev

# Navigate to: http://localhost:3000
```

---

## 🔐 **Test Scenario 1: Free User Access**

### **Expected Behavior**:
Free users should see an upgrade prompt, NOT the archive grid.

### **Steps**:
1. ✅ Log in as a free user (or create new account)
2. ✅ Click "Archive" in navigation
3. ✅ Should see:
   - 🔒 "Archive Access" heading
   - Upgrade prompt with benefits
   - "Upgrade Now" button
   - Advertisement (1 ad)
4. ✅ Should NOT see:
   - Puzzle grid
   - Search/filter options
   - Individual puzzles

### **SQL to Create Free User**:
```sql
-- Check if user exists in Supabase
SELECT * FROM player_profiles WHERE user_id = 'your-user-id';

-- Make sure subscription_tier is 'free'
UPDATE player_profiles 
SET subscription_tier = 'free' 
WHERE user_id = 'your-user-id';
```

---

## ⭐ **Test Scenario 2: Plus Subscriber Access**

### **Expected Behavior**:
Plus subscribers should see the full archive grid with all puzzles.

### **Steps**:
1. ✅ Log in as a Plus subscriber
2. ✅ Click "Archive" in navigation
3. ✅ Should see:
   - "Puzzle Archive" heading
   - Search bar
   - Filter buttons (All, Daily, Archive, Bonus)
   - Grid of puzzle cards
   - NO advertisements
4. ✅ Click on any puzzle card
5. ✅ Should open `/archive/[id]` page
6. ✅ Can play puzzle in practice mode

### **SQL to Create Plus User**:
```sql
-- Update user to Plus subscriber
UPDATE player_profiles 
SET subscription_tier = 'plus',
    subscription_status = 'active'
WHERE user_id = 'your-user-id';
```

---

## 🎮 **Test Scenario 3: Playing Archived Puzzles**

### **For Plus Subscribers Only**:

1. ✅ Navigate to `/archive`
2. ✅ Click on a puzzle card
3. ✅ Opens `/archive/{puzzle-id}`
4. ✅ Can make guesses
5. ✅ Can unlock hints
6. ✅ Can reveal solution
7. ✅ Points are NOT saved (practice mode)
8. ✅ Leaderboard is NOT affected

### **For Free Users**:

1. ✅ Try to access `/archive/{puzzle-id}` directly
2. ✅ Should redirect to `/archive` (upgrade prompt)
3. ✅ Cannot access subscriber-only puzzles

---

## 🔍 **Test Scenario 4: Search & Filters**

### **For Plus Subscribers**:

1. ✅ Go to `/archive`
2. ✅ Type in search bar (e.g., "Star Wars")
3. ✅ Results should filter in real-time
4. ✅ Click filter buttons:
   - **All**: Shows all puzzle types
   - **Daily**: Shows only daily puzzles
   - **Archive**: Shows subscriber-exclusive
   - **Bonus**: Shows bonus puzzles
5. ✅ Filters work with search simultaneously

---

## 📊 **Test Scenario 5: Empty States**

### **No Puzzles Found**:
1. ✅ Search for non-existent term
2. ✅ Should show: "No puzzles found matching your criteria."

### **No Archived Puzzles**:
1. ✅ If database has no archived puzzles
2. ✅ Should show appropriate empty state

---

## 🎨 **Visual Quality Checks**

### **Desktop (1920x1080)**:
- ✅ 3-column grid layout
- ✅ Cards have hover effects
- ✅ Typography is consistent
- ✅ Colors match design system
- ✅ Spacing is generous

### **Tablet (768x1024)**:
- ✅ 2-column grid layout
- ✅ Filters stack appropriately
- ✅ Cards remain readable

### **Mobile (375x667)**:
- ✅ Single column layout
- ✅ Touch targets are large enough
- ✅ Search bar is full-width
- ✅ Filters wrap or scroll

---

## 🔐 **Security Checks**

### **API Access Control**:
```bash
# Test API endpoints

# Free user trying to access archive
curl http://localhost:3000/api/archive
# Should return only 'daily' type puzzles

# Free user trying subscriber puzzle
curl http://localhost:3000/api/archive/subscriber-puzzle-id
# Should return 403 error

# Plus user accessing archive
curl http://localhost:3000/api/archive
# Should return ALL puzzle types
```

---

## 🐛 **Common Issues & Solutions**

### **Issue**: Archive link not showing
**Solution**: Make sure user is authenticated

### **Issue**: Free user sees full archive
**Solution**: Check `subscription_tier` in database is set to 'free'

### **Issue**: Plus user sees upgrade prompt
**Solution**: Check `subscription_tier` in database is set to 'plus'

### **Issue**: Puzzles not loading
**Solution**: Check Supabase puzzles table has `status = 'archived'`

---

## 📝 **Test Data Setup**

### **Create Archived Puzzles in Supabase**:

```sql
-- Archive some puzzles for testing
UPDATE puzzles 
SET status = 'archived',
    archive_type = 'daily'
WHERE id IN (1, 2, 3);

UPDATE puzzles 
SET status = 'archived',
    archive_type = 'subscriber'
WHERE id IN (4, 5);

UPDATE puzzles 
SET status = 'archived',
    archive_type = 'bonus'
WHERE id = 6;
```

---

## ✅ **Testing Checklist**

- [ ] Free user sees upgrade prompt
- [ ] Free user sees 1 ad on archive page
- [ ] Plus subscriber sees puzzle grid
- [ ] Plus subscriber sees NO ads
- [ ] Search functionality works
- [ ] Filters work correctly
- [ ] Puzzle cards are clickable
- [ ] Individual puzzle page loads
- [ ] Practice mode doesn't affect scoring
- [ ] Navigation link is present
- [ ] Mobile responsive
- [ ] Tablet responsive
- [ ] Desktop layout perfect
- [ ] Loading states appear
- [ ] Empty states work
- [ ] Error handling functional

---

## 🎉 **Expected Results**

After all tests pass:
- ✅ Free users encouraged to subscribe
- ✅ Plus users have full archive access
- ✅ All UI is responsive and beautiful
- ✅ Practice mode works perfectly
- ✅ Ad placement is strategic
- ✅ No bugs or errors

**Your Archive feature is production-ready!** 🚀


