# Cast Party Setup Guide

This guide will walk you through setting up the Cast Party application from scratch.

## Step 1: Supabase Project Setup

### 1.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - Project Name: `cast-party`
   - Database Password: (save this securely)
   - Region: Choose closest to your users
4. Wait for the project to be created (~2 minutes)

### 1.2 Get API Credentials

1. In your Supabase dashboard, go to **Project Settings** → **API**
2. Copy these values:
   - **Project URL** → This is your `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → This is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → This is your `SUPABASE_SERVICE_ROLE_KEY`

### 1.3 Run Database Migrations

#### Option A: Using SQL Editor (Recommended for beginners)

1. Go to **SQL Editor** in your Supabase dashboard
2. Open `supabase/migrations/20250101000001_initial_schema.sql` from this project
3. Copy and paste the entire content
4. Click "Run" or press Cmd/Ctrl + Enter
5. Repeat for:
   - `20250101000002_seed_data.sql`
   - `20250101000003_rls_policies.sql`

#### Option B: Using Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

### 1.4 Enable Email Authentication

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. (Optional) Disable "Confirm email" for development
4. (Optional) Configure email templates

### 1.5 Configure Row Level Security

The migrations should have already set up RLS policies. Verify by going to:
1. **Authentication** → **Policies**
2. You should see policies for all tables

## Step 2: Local Development Setup

### 2.1 Install Dependencies

```bash
cd cast-party
npm install
```

### 2.2 Configure Environment Variables

1. Copy the example env file:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

### 2.3 Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 3: Verify Setup

### 3.1 Check Database

1. Go to **Table Editor** in Supabase
2. Verify these tables exist:
   - `scoring_profiles` (should have 2 rows)
   - `puzzles` (should have 1 sample puzzle)
   - `puzzle_hints` (should have 3 hints)
   - `player_profiles`
   - `game_sessions`

### 3.2 Test Authentication

1. Click "Sign up" in the app
2. Create a test account
3. Verify you're logged in
4. Check that a `player_profiles` record was created in Supabase

### 3.3 Test Game Flow

1. Click "Submit" without entering anything (should show error)
2. Enter a wrong guess (should show attempt feedback)
3. Try unlocking a hint
4. Enter the correct answer: `THE USUAL SUSPECTS`
5. Verify the score is calculated and saved

### 3.4 Check Leaderboard

1. Create a second account
2. Complete the puzzle
3. Verify both users appear on the leaderboard

## Step 4: Production Deployment

### 4.1 Deploy to Vercel

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (your Vercel URL)
6. Click "Deploy"

### 4.2 Update Supabase Settings

1. In Supabase, go to **Authentication** → **URL Configuration**
2. Add your Vercel domain to **Site URL**
3. Add to **Redirect URLs**:
   - `https://your-domain.vercel.app/auth/callback`

## Step 5: Adding Content

### 5.1 Add New Puzzles

Use the SQL Editor to add puzzles:

```sql
-- Add a new puzzle
INSERT INTO puzzles (
  ulid,
  title,
  solution,
  puzzle_type,
  difficulty,
  starting_points,
  hint_allowance,
  status,
  released_at,
  scoring_profile_id
) VALUES (
  gen_random_uuid()::TEXT,
  'Christopher Nolan Masterpiece',
  'INCEPTION',
  'movie',
  'medium',
  100,
  3,
  'live',
  NOW(),
  (SELECT id FROM scoring_profiles WHERE slug = 'free-tier')
);

-- Add hints for the puzzle
INSERT INTO puzzle_hints (puzzle_id, sequence, label, body, cost)
VALUES
  (
    (SELECT id FROM puzzles WHERE title = 'Christopher Nolan Masterpiece'),
    1,
    'Genre',
    'A 2010 science fiction action film',
    15
  ),
  (
    (SELECT id FROM puzzles WHERE title = 'Christopher Nolan Masterpiece'),
    2,
    'Star',
    'Leonardo DiCaprio stars in this mind-bending thriller',
    20
  ),
  (
    (SELECT id FROM puzzles WHERE title = 'Christopher Nolan Masterpiece'),
    3,
    'Plot',
    'The film involves entering dreams within dreams',
    25
  );
```

### 5.2 Schedule Future Puzzles

Set `status` to `'scheduled'` and set `publish_at`:

```sql
INSERT INTO puzzles (...)
VALUES (
  ...,
  'scheduled',  -- status
  '2025-01-20 00:00:00',  -- publish_at
  ...
);
```

You'll need to create a cron job or scheduled function to update the status to `'live'` when `publish_at` is reached.

## Troubleshooting

### Issue: "No active puzzle available"
- Check that a puzzle with `status = 'live'` exists
- Run the seed data migration again
- Manually set a puzzle to `'live'` status

### Issue: "Not authenticated" errors
- Check that Supabase credentials are correct
- Verify middleware is running
- Check browser console for auth errors

### Issue: RLS policy errors
- Verify all RLS policies were created
- Check that tables have RLS enabled
- Review policy definitions in migration file

### Issue: Can't create account
- Check email provider is enabled in Supabase
- Verify email confirmation is disabled for development
- Check Supabase logs for errors

## Optional: Stripe Integration

To enable subscriptions, you'll need:

1. A Stripe account
2. Add to `.env.local`:
   ```env
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
3. Install Stripe dependencies:
   ```bash
   npm install stripe @stripe/stripe-js
   ```
4. Implement Stripe checkout flows (not included in base conversion)

## Next Steps

- Add more puzzles
- Customize styling
- Add admin dashboard
- Implement puzzle scheduling system
- Add social sharing features
- Implement Stripe subscriptions
- Add analytics

## Support

- Next.js Docs: [nextjs.org/docs](https://nextjs.org/docs)
- Supabase Docs: [supabase.com/docs](https://supabase.com/docs)
- Tailwind CSS: [tailwindcss.com/docs](https://tailwindcss.com/docs)

Enjoy your Cast Party game! 🎬🎉

