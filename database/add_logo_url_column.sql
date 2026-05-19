-- Migration: Add logo_url column to games table
-- This allows storing transparent game logos separately from cover images

ALTER TABLE games ADD COLUMN logo_url VARCHAR(255);

-- Verify the column was added
\d games
