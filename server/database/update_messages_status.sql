-- Migration: Update messages table to use status column instead of is_read boolean
-- This provides better tracking for WhatsApp-style read receipts

-- Step 1: Add the new status column
ALTER TABLE messages ADD COLUMN status VARCHAR(20) DEFAULT 'sent';

-- Step 2: Migrate existing data
-- Convert existing is_read = FALSE to status = 'sent'
-- Convert existing is_read = TRUE to status = 'read'
UPDATE messages 
SET status = CASE 
    WHEN is_read = TRUE THEN 'read'
    ELSE 'sent'
END
WHERE status IS NULL;

-- Step 3: Add constraint to ensure valid status values
ALTER TABLE messages ADD CONSTRAINT check_message_status 
    CHECK (status IN ('sent', 'delivered', 'read'));

-- Step 4: Drop the old is_read column (optional - keep for backward compatibility during transition)
-- ALTER TABLE messages DROP COLUMN is_read;

-- Step 5: Create index for status queries
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);

-- Status meanings:
-- 'sent' = Message saved to database (1 tick - gray)
-- 'delivered' = Message received by recipient's socket (2 ticks - gray)  
-- 'read' = Message opened by recipient (2 ticks - blue)
