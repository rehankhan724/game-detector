const db = require('./config/db');
const fs = require('fs');

async function runMigration() {
  try {
    console.log('🔄 Running messages status migration...');
    
    // Step 1: Add the new status column
    console.log('Adding status column...');
    await db.query('ALTER TABLE messages ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT \'sent\'');
    
    // Step 2: Migrate existing data
    console.log('Migrating existing data...');
    await db.query(`
      UPDATE messages 
      SET status = CASE 
        WHEN is_read = TRUE THEN 'read'
        ELSE 'sent'
      END
      WHERE status IS NULL
    `);
    
    // Step 3: Add constraint
    console.log('Adding status constraint...');
    try {
      await db.query('ALTER TABLE messages ADD CONSTRAINT IF NOT EXISTS check_message_status CHECK (status IN (\'sent\', \'delivered\', \'read\'))');
    } catch (error) {
      console.log('Constraint may already exist:', error.message);
    }
    
    // Step 4: Create index
    console.log('Creating status index...');
    await db.query('CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status)');
    
    console.log('✅ Migration completed successfully!');
    
    // Verify the changes
    const result = await db.query('SELECT status, COUNT(*) as count FROM messages GROUP BY status');
    console.log('📊 Message status distribution:');
    result.rows.forEach(row => {
      console.log(`- ${row.status}: ${row.count}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
