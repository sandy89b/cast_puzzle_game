# Admin Panel Setup Guide

## Overview
This guide will help you set up the admin panel for Cast Party Game with full access to manage puzzles, users, and analytics.

## Admin Credentials
- **Email**: `admin@puzzle.com`
- **Password**: `123123`

## Setup Instructions

### Step 1: Run Database Migrations
First, ensure all database migrations are applied:

```bash
# Navigate to your Supabase project
# Run the admin role migration
supabase db push
```

Or manually run the migration file: `supabase/migrations/20250119000001_add_admin_role.sql`

### Step 2: Create Admin User in Supabase

#### Option A: Using Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Users**
3. Click **"Add User"**
4. Enter:
   - Email: `admin@puzzle.com`
   - Password: `123123`
   - Auto Confirm User: **Yes**
5. Click **"Create User"**

#### Option B: Using Supabase SQL Editor
Run this SQL in your Supabase SQL Editor:

```sql
-- Create admin user (replace with actual UUID after creation via Supabase Auth)
-- First create the user through Supabase Auth UI, then run this:

-- Insert into admin_users table
INSERT INTO public.admin_users (user_id, email)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'admin@puzzle.com'),
  'admin@puzzle.com'
);
```

#### Option C: Using API (for automated setup)
```bash
curl -X POST 'https://your-project.supabase.co/auth/v1/admin/users' \
  -H "Content-Type: application/json" \
  -H "apikey: YOUR_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -d '{
    "email": "admin@puzzle.com",
    "password": "123123",
    "email_confirm": true,
    "user_metadata": {
      "role": "admin"
    }
  }'
```

### Step 3: Verify Admin Access
1. Navigate to `http://localhost:3000`
2. Click **"Login"**
3. Enter credentials:
   - Email: `admin@puzzle.com`
   - Password: `123123`
4. After login, you should see an **"Admin"** button in the navigation
5. Click **"Admin"** to access the admin panel

## Admin Panel Features

### 1. Dashboard (`/admin`)
- Overview of total puzzles, users, and game sessions
- Recent activity and top players
- Quick action buttons
- Real-time statistics

### 2. Puzzle Management (`/admin/puzzles`)
- **View all puzzles** in a table format
- **Create new puzzles** with hints
- **Edit existing puzzles** (title, solution, difficulty, hints)
- **Delete puzzles** with confirmation
- Filter by status (draft, scheduled, published, archived)
- Fields:
  - Title (e.g., "1990s Movie")
  - Solution (e.g., "Back to the Future")
  - Type (Movie, TV Show, Classic Film)
  - Difficulty (Easy, Standard, Hard, Expert)
  - Status (draft, scheduled, published, archived)
  - Hints (up to 3 actor names with costs: 5, 10, 15 points)
  - Publish date/time

### 3. User Management (`/admin/users`)
- View all registered users
- See subscription status (free/plus)
- View points, streaks, and scores
- Search and filter capabilities
- User statistics:
  - Points balance
  - Current streak
  - Longest streak
  - Monthly score
  - Lifetime score

### 4. Analytics Dashboard (`/admin/analytics`)
- **Puzzle Statistics**: Total, published, drafts
- **User Statistics**: Total users, Plus subscribers, subscription rate
- **Game Performance**: 
  - Total sessions
  - Completion rate
  - Average score
  - Average time
- **Score Distribution**: Breakdown by score ranges
- **Revenue Estimates**: MRR based on subscriptions

### 5. Game Sessions (`/admin/sessions`)
- View all gameplay sessions
- See session status (active, completed, abandoned)
- View scores, times, and guess counts
- Filter and search sessions

## Access Control

The admin panel is protected by:
1. **Authentication**: User must be logged in
2. **Authorization**: User email must be `admin@puzzle.com`
3. **Route Protection**: All `/admin/*` routes check for admin status
4. **API Protection**: All admin APIs verify admin role

## Security Notes

⚠️ **Important Security Recommendations:**

1. **Change Default Password**: After first login, change the password to something more secure
2. **Use Environment Variables**: In production, store admin credentials securely
3. **Enable 2FA**: Consider enabling two-factor authentication for the admin account
4. **Audit Logs**: Monitor admin actions in production
5. **Backup Database**: Always backup before making bulk changes

## Troubleshooting

### Admin Link Not Showing
- Ensure you're logged in with `admin@puzzle.com`
- Clear browser cache and refresh
- Check browser console for errors

### Cannot Access Admin Panel
- Verify user exists in Supabase Auth
- Check `admin_users` table has correct entry
- Ensure migrations have been run
- Verify RLS policies are applied correctly

### Permission Denied Errors
- Check Supabase logs for auth errors
- Verify API routes are checking `isAdmin()` function
- Ensure user session is valid

## Development vs Production

### Development
- Use default credentials for testing
- Run on localhost:3000

### Production
1. Create admin user via Supabase dashboard
2. Use strong, unique password
3. Enable 2FA if available
4. Monitor admin access logs
5. Set up alerts for admin actions

## API Endpoints

All admin APIs are prefixed with `/api/admin/`:

- `POST /api/admin/puzzles` - Create puzzle
- `GET /api/admin/puzzles` - List puzzles
- `PATCH /api/admin/puzzles/[id]` - Update puzzle
- `DELETE /api/admin/puzzles/[id]` - Delete puzzle
- `PUT /api/admin/puzzles/[id]/hints` - Update hints

All endpoints require admin authentication.

## Support

For issues or questions:
1. Check console logs for errors
2. Verify database connection
3. Check Supabase project settings
4. Review migration files

---

**Last Updated**: January 2025
**Version**: 1.0.0

