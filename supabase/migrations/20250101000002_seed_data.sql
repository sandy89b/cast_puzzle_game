-- Insert default scoring profiles

-- Free tier scoring profile
INSERT INTO scoring_profiles (name, slug, base_points, hint_costs, speed_bonus, streak_bonus, is_default, metadata) VALUES (
  'Free Tier',
  'free-tier',
  100,
  '{"1": 15, "2": 20, "3": 25}'::JSONB,
  '{"under_30": {"window_seconds": 30, "bonus_points": 25}, "under_60": {"window_seconds": 60, "bonus_points": 15}}'::JSONB,
  NULL,
  TRUE,
  NULL
);

-- Plus tier scoring profile
INSERT INTO scoring_profiles (name, slug, base_points, hint_costs, speed_bonus, streak_bonus, is_default, metadata) VALUES (
  'Plus Tier',
  'plus-tier',
  100,
  '{"1": 10, "2": 15, "3": 20}'::JSONB,
  '{"under_30": {"window_seconds": 30, "bonus_points": 30}, "under_60": {"window_seconds": 60, "bonus_points": 20}}'::JSONB,
  '{"daily_increment": 1, "cap": 50}'::JSONB,
  FALSE,
  '{"description": "Enhanced scoring for Plus subscribers with streak bonuses"}'::JSONB
);

-- Insert sample puzzles
INSERT INTO puzzles (title, solution, puzzle_type, difficulty, starting_points, hint_allowance, status, released_at, scoring_profile_id) VALUES
  (
    'Classic Mystery Thriller',
    'THE USUAL SUSPECTS',
    'movie',
    'medium',
    100,
    3,
    'live',
    NOW(),
    (SELECT id FROM scoring_profiles WHERE slug = 'free-tier')
  );

-- Insert sample hints for the puzzle
INSERT INTO puzzle_hints (puzzle_id, sequence, label, body, cost) VALUES
  (
    (SELECT id FROM puzzles WHERE title = 'Classic Mystery Thriller'),
    1,
    'Genre Hint',
    'This 1995 neo-noir mystery thriller was directed by Bryan Singer.',
    15
  ),
  (
    (SELECT id FROM puzzles WHERE title = 'Classic Mystery Thriller'),
    2,
    'Cast Hint',
    'Stars Kevin Spacey, Gabriel Byrne, and Benicio del Toro.',
    20
  ),
  (
    (SELECT id FROM puzzles WHERE title = 'Classic Mystery Thriller'),
    3,
    'Plot Hint',
    'The film revolves around a heist gone wrong and the mysterious crime lord Keyser Söze.',
    25
  );

