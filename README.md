# Cast Party - Daily Movie Title Puzzle Game

A Next.js + TypeScript + Tailwind CSS + Supabase application where players guess daily movie titles, similar to Wordle but for cinema fans.

## 🎮 Features 

- **Daily Movie Puzzles**: Guess movie titles with limited attempts
- **Hint System**: Unlock hints using points
- **Scoring & Streaks**: Track your performance with sophisticated scoring
- **Leaderboards**: Compete with other players monthly
- **User Profiles**: Save progress and track statistics
- **Subscription Tiers**: Free and Plus tiers with different benefits
- **Authentication**: Secure auth with Supabase
- **Responsive Design**: Beautiful UI with Tailwind CSS and Framer Motion

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account ([supabase.com](https://supabase.com))

### Installation

1. **Clone the repository**
   ```bash
   cd cast-party
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Project Settings → API to get your credentials
   - Run the migrations in `supabase/migrations/` in order (see `supabase/README.md`)

4. **Configure environment variables**
   
   Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```

   Update the following variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
cast-party/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── game/         # Game session endpoints
│   │   ├── puzzles/      # Puzzle endpoints
│   │   ├── leaderboard/  # Leaderboard endpoint
│   │   └── profile/      # Profile endpoint
│   ├── auth/             # Authentication pages
│   ├── profile/          # User profile page
│   ├── billing/          # Subscription page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── DailyGame.tsx     # Main game component
├── components/            # React components
│   ├── GameBoard.tsx     # Game board display
│   ├── HintList.tsx      # Hint management
│   ├── LeaderboardCard.tsx
│   ├── ScoreSummary.tsx
│   ├── SubscriptionPrompt.tsx
│   └── Navigation.tsx
├── lib/                   # Utility libraries
│   ├── supabase/         # Supabase clients
│   └── utils/            # Game logic utilities
├── types/                 # TypeScript types
│   ├── database.ts       # Database types
│   └── game.ts           # Game types
├── supabase/             # Database migrations
│   └── migrations/       # SQL migration files
└── middleware.ts         # Auth middleware
```

## 🎯 Game Rules

1. **Objective**: Guess the daily movie title within 2 attempts
2. **Hints**: Unlock hints using points (costs vary)
3. **Scoring**:
   - Base points: 100
   - Hint penalties: -10 to -25 points per hint
   - Wrong guess penalty: -25 points (or -20 for Plus members on 2nd guess)
   - Speed bonus: +15 to +25 points for fast solves
   - Streak bonus: Plus members get bonus points for consecutive days
4. **Tiles**:
   - 🟩 Green: Correct letter in correct position
   - 🟨 Yellow: Correct letter in wrong position
   - ⬜ Gray: Letter not in the title

## 🔐 Authentication

The app uses Supabase Authentication with email/password. Users can:
- Sign up for a free account
- Log in with existing credentials
- Play as a guest (limited features)
- Update profile information
- Delete their account

## 💾 Database Schema

Main tables:
- **puzzles**: Daily movie title puzzles
- **puzzle_hints**: Hints for each puzzle
- **scoring_profiles**: Scoring rules for different tiers
- **player_profiles**: User statistics and progress
- **game_sessions**: Individual game attempts

See `supabase/migrations/` for full schema details.

## 🎨 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Deployment**: Vercel (recommended)

## 📝 API Routes

- `GET /api/puzzles/current` - Get current puzzle
- `POST /api/game/start` - Start a new game session
- `POST /api/game/[sessionUlid]/guess` - Submit a guess
- `POST /api/game/[sessionUlid]/hint/[hintId]` - Unlock a hint
- `POST /api/game/[sessionUlid]/complete` - Complete the game
- `GET /api/leaderboard` - Get monthly leaderboard
- `GET /api/profile` - Get user profile

## 🔧 Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Database Setup

Make sure to run all migrations in your Supabase project:
1. Go to Supabase Dashboard → SQL Editor
2. Run each migration file in `supabase/migrations/` in order
3. Verify tables are created correctly

## 🎁 Adding Puzzles

To add new daily puzzles, insert records into the `puzzles` table:

```sql
INSERT INTO puzzles (title, solution, puzzle_type, difficulty, status, released_at, scoring_profile_id)
VALUES (
  'Your Puzzle Title',
  'THE MOVIE TITLE',
  'movie',
  'medium',
  'live',
  NOW(),
  (SELECT id FROM scoring_profiles WHERE slug = 'free-tier')
);

-- Add hints
INSERT INTO puzzle_hints (puzzle_id, sequence, label, body, cost)
VALUES
  ((SELECT id FROM puzzles WHERE title = 'Your Puzzle Title'), 1, 'Genre Hint', 'This is a 2020 sci-fi film', 15),
  ((SELECT id FROM puzzles WHERE title = 'Your Puzzle Title'), 2, 'Cast Hint', 'Stars John David Washington', 20),
  ((SELECT id FROM puzzles WHERE title = 'Your Puzzle Title'), 3, 'Plot Hint', 'Time inversion is a key concept', 25);
```

## 📄 License

This project is a conversion of a Laravel application to Next.js.

## 🤝 Contributing

This is a converted project. Feel free to improve upon it!

## 📧 Support

For issues or questions, please check the Supabase docs or Next.js documentation.

## 🎉 Acknowledgments

- Original Laravel/Vue.js application converted to Next.js
- Built with modern React best practices
- Styled with Tailwind CSS
- Powered by Supabase
