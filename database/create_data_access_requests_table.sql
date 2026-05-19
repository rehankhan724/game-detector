-- Migration: Add role column to users table and create data_access_requests table
-- Run this to update your database schema

-- Step 1: Add role column to users table (if not exists)
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'user';

-- Step 2: Update existing admin users to have 'admin' role based on is_admin flag
UPDATE users SET role = 'admin' WHERE is_admin = true AND role = 'user';

-- Step 3: Create data_access_requests table for privacy consent system
-- Uses exact column names as specified: id, superadmin_id, target_user_id, status, created_at
CREATE TABLE IF NOT EXISTS data_access_requests (
    id SERIAL PRIMARY KEY,
    superadmin_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure a superadmin can only have one active request per target user
    UNIQUE(superadmin_id, target_user_id)
);

-- Step 4: Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_data_access_requests_target_user 
ON data_access_requests(target_user_id, status);

CREATE INDEX IF NOT EXISTS idx_data_access_requests_superadmin 
ON data_access_requests(superadmin_id, status);

-- Step 5: Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Step 6: Create trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_data_access_requests_updated_at ON data_access_requests;
CREATE TRIGGER update_data_access_requests_updated_at
    BEFORE UPDATE ON data_access_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Step 7: Add comment to table for documentation
COMMENT ON TABLE data_access_requests IS 'Tracks data access requests where superadmins request permission to view user personal data';
COMMENT ON COLUMN data_access_requests.superadmin_id IS 'The superadmin requesting access to user data';
COMMENT ON COLUMN data_access_requests.target_user_id IS 'The user whose data is being requested';
COMMENT ON COLUMN data_access_requests.status IS 'Status of the request: pending, accepted, or rejected';