-- Create games table for the game-detector application
-- This table stores game information including cover images

CREATE TABLE IF NOT EXISTS games (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    min_ram VARCHAR(50) NOT NULL,
    min_gpu VARCHAR(50) NOT NULL,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add index for faster title searches
CREATE INDEX IF NOT EXISTS idx_games_title ON games(title);

-- Add comment for documentation
COMMENT ON TABLE games IS 'Stores game information including system requirements and cover images';
COMMENT ON COLUMN games.title IS 'Game title';
COMMENT ON COLUMN games.min_ram IS 'Minimum RAM requirement';
COMMENT ON COLUMN games.min_gpu IS 'Minimum GPU requirement';
COMMENT ON COLUMN games.image_url IS 'Cloudinary URL for game cover image';
