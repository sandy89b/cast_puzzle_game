-- Enable Row Level Security on all tables
ALTER TABLE scoring_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE puzzles ENABLE ROW LEVEL SECURITY;
ALTER TABLE puzzle_hints ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;

-- Scoring Profiles Policies (Public Read)
CREATE POLICY "Scoring profiles are viewable by everyone"
  ON scoring_profiles FOR SELECT
  USING (true);

CREATE POLICY "Only authenticated users can update scoring profiles"
  ON scoring_profiles FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Puzzles Policies (Public Read for live/archived)
CREATE POLICY "Live and archived puzzles are viewable by everyone"
  ON puzzles FOR SELECT
  USING (status IN ('live', 'archived'));

CREATE POLICY "Authenticated users can view all puzzles"
  ON puzzles FOR SELECT
  USING (auth.role() = 'authenticated');

-- Puzzle Hints Policies (Public Read through puzzle)
CREATE POLICY "Hints for live puzzles are viewable by everyone"
  ON puzzle_hints FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM puzzles
      WHERE puzzles.id = puzzle_hints.puzzle_id
      AND puzzles.status IN ('live', 'archived')
    )
  );

-- Player Profiles Policies
CREATE POLICY "Users can view their own profile"
  ON player_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON player_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON player_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Top monthly scores are viewable by everyone"
  ON player_profiles FOR SELECT
  USING (true);

-- Game Sessions Policies
CREATE POLICY "Users can view their own sessions"
  ON game_sessions FOR SELECT
  USING (auth.uid() = user_id OR session_token IS NOT NULL);

CREATE POLICY "Users can insert their own sessions"
  ON game_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their own sessions"
  ON game_sessions FOR UPDATE
  USING (auth.uid() = user_id OR (user_id IS NULL AND session_token IS NOT NULL));

CREATE POLICY "Anonymous users can view their session by token"
  ON game_sessions FOR SELECT
  USING (user_id IS NULL AND session_token IS NOT NULL);

