-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE subscription_tier AS ENUM ('free', 'plus');
CREATE TYPE puzzle_status AS ENUM ('draft', 'scheduled', 'live', 'archived');
CREATE TYPE session_status AS ENUM ('active', 'completed', 'abandoned');

-- Create scoring_profiles table
CREATE TABLE scoring_profiles (
  id BIGSERIAL PRIMARY KEY,
  ulid TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::TEXT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  base_points SMALLINT NOT NULL DEFAULT 100,
  hint_costs JSONB,
  speed_bonus JSONB,
  streak_bonus JSONB,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scoring_profiles_is_default ON scoring_profiles(is_default);
CREATE INDEX idx_scoring_profiles_slug ON scoring_profiles(slug);

-- Create puzzles table
CREATE TABLE puzzles (
  id BIGSERIAL PRIMARY KEY,
  ulid TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::TEXT,
  reference TEXT UNIQUE,
  title TEXT NOT NULL,
  solution TEXT NOT NULL,
  puzzle_type TEXT NOT NULL DEFAULT 'movie',
  difficulty TEXT,
  starting_points SMALLINT NOT NULL DEFAULT 100,
  hint_allowance SMALLINT NOT NULL DEFAULT 3,
  metadata JSONB,
  status puzzle_status NOT NULL DEFAULT 'draft',
  publish_at TIMESTAMPTZ,
  released_at TIMESTAMPTZ,
  archive_available_at TIMESTAMPTZ,
  scoring_profile_id BIGINT REFERENCES scoring_profiles(id) ON DELETE SET NULL ON UPDATE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_puzzles_status ON puzzles(status);
CREATE INDEX idx_puzzles_publish_at ON puzzles(publish_at);
CREATE INDEX idx_puzzles_released_at ON puzzles(released_at);

-- Create puzzle_hints table
CREATE TABLE puzzle_hints (
  id BIGSERIAL PRIMARY KEY,
  puzzle_id BIGINT NOT NULL REFERENCES puzzles(id) ON DELETE CASCADE,
  sequence INT NOT NULL,
  label TEXT,
  body TEXT NOT NULL,
  cost INT NOT NULL DEFAULT 0,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_puzzle_hints_puzzle_id ON puzzle_hints(puzzle_id);
CREATE INDEX idx_puzzle_hints_sequence ON puzzle_hints(puzzle_id, sequence);

-- Create player_profiles table
CREATE TABLE player_profiles (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  points_balance INTEGER NOT NULL DEFAULT 0,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  monthly_score INTEGER NOT NULL DEFAULT 0,
  lifetime_score BIGINT NOT NULL DEFAULT 0,
  subscription_tier subscription_tier NOT NULL DEFAULT 'free',
  last_puzzle_completed_date DATE,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_player_profiles_user_id ON player_profiles(user_id);
CREATE INDEX idx_player_profiles_monthly_score ON player_profiles(monthly_score DESC);
CREATE INDEX idx_player_profiles_subscription_tier ON player_profiles(subscription_tier);

-- Create game_sessions table
CREATE TABLE game_sessions (
  id BIGSERIAL PRIMARY KEY,
  ulid TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::TEXT,
  puzzle_id BIGINT NOT NULL REFERENCES puzzles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_token TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  elapsed_seconds INTEGER,
  hints_unlocked JSONB DEFAULT '[]'::JSONB,
  guesses JSONB DEFAULT '[]'::JSONB,
  score_breakdown JSONB,
  final_score INTEGER,
  status session_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(puzzle_id, user_id)
);

CREATE INDEX idx_game_sessions_ulid ON game_sessions(ulid);
CREATE INDEX idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_session_token ON game_sessions(session_token);
CREATE INDEX idx_game_sessions_status ON game_sessions(status);
CREATE INDEX idx_game_sessions_started_at ON game_sessions(started_at);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_scoring_profiles_updated_at
  BEFORE UPDATE ON scoring_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_puzzles_updated_at
  BEFORE UPDATE ON puzzles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_puzzle_hints_updated_at
  BEFORE UPDATE ON puzzle_hints
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_player_profiles_updated_at
  BEFORE UPDATE ON player_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_game_sessions_updated_at
  BEFORE UPDATE ON game_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

