# Supabase Setup

## Database Migrations

The migrations in the `migrations` folder should be run in order:

1. `20250101000001_initial_schema.sql` - Creates all tables and indexes
2. `20250101000002_seed_data.sql` - Seeds initial data (scoring profiles, sample puzzle)
3. `20250101000003_rls_policies.sql` - Sets up Row Level Security policies

## Running Migrations

### Option 1: Using Supabase CLI (Recommended)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Push migrations to Supabase
supabase db push
```

### Option 2: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste each migration file in order
4. Execute each migration

## Environment Variables

After setting up your Supabase project, update the `.env.local` file with:

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (for server-side operations)

You can find these in: Supabase Dashboard → Project Settings → API

## Authentication Setup

The project uses Supabase Auth. To enable authentication:

1. Go to Authentication → Providers in your Supabase dashboard
2. Enable Email provider
3. Configure email templates (optional)
4. Enable any social providers you want (Google, GitHub, etc.)

## Tables Overview

- **scoring_profiles** - Different scoring rules for free/plus tiers
- **puzzles** - Daily movie title puzzles
- **puzzle_hints** - Hints for each puzzle
- **player_profiles** - User game statistics and progress
- **game_sessions** - Individual game attempts and scores

## Row Level Security (RLS)

All tables have RLS enabled with appropriate policies:
- Public read access for live puzzles and hints
- Users can only modify their own profiles and sessions
- Anonymous users can play using session tokens

