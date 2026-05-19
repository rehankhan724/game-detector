-- Fix game_checks table schema to handle RAM and GPU as text instead of integers
-- This migration fixes the "invalid input syntax for type integer" error

-- First, alter the ram column from integer to varchar to handle values like "4 GB"
ALTER TABLE game_checks 
ALTER COLUMN ram TYPE VARCHAR(50) USING ram::VARCHAR(50);

-- Note: gpu column is already VARCHAR, so no change needed there
-- If you want to also ensure gpu column can handle longer names, you can run:
-- ALTER TABLE game_checks ALTER COLUMN gpu TYPE VARCHAR(100) USING gpu::VARCHAR(100);

-- Add comments for clarity
COMMENT ON COLUMN game_checks.ram IS 'Minimum RAM requirement (e.g., 8 GB DDR4)';
COMMENT ON COLUMN game_checks.gpu IS 'Minimum GPU requirement (e.g., NVIDIA GTX 1050)';

-- Verify the changes
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'game_checks' 
ORDER BY ordinal_position;
