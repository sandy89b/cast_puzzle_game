-- Add puzzle_year column to puzzles table
-- This tracks the year the puzzle was released/created

ALTER TABLE puzzles
ADD COLUMN puzzle_year INTEGER;

-- Add a comment to explain the column
COMMENT ON COLUMN puzzles.puzzle_year IS 'The year the puzzle was released (e.g., 2024, 2025)';

-- Update existing puzzles to have the current year (2025)
UPDATE puzzles
SET puzzle_year = 2025
WHERE puzzle_year IS NULL;

-- Make it NOT NULL after setting defaults
ALTER TABLE puzzles
ALTER COLUMN puzzle_year SET NOT NULL;

-- Add a check constraint to ensure reasonable years (1900-2100)
ALTER TABLE puzzles
ADD CONSTRAINT puzzles_year_check CHECK (puzzle_year >= 1900 AND puzzle_year <= 2100);


