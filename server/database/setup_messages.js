const db = require('../config/db');

async function setupMessagesTable() {
  try {
    console.log('Creating messages table...');
    
    // Create messages table
    await db.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create indexes for better performance
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_messages_sender_receiver ON messages(sender_id, receiver_id)
    `);
    
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at)
    `);
    
    // Create function to update updated_at timestamp
    await db.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql'
    `);
    
    // Create trigger to automatically update updated_at
    await db.query(`
      DROP TRIGGER IF EXISTS update_messages_updated_at ON messages
    `);
    
    await db.query(`
      CREATE TRIGGER update_messages_updated_at 
        BEFORE UPDATE ON messages 
        FOR EACH ROW 
        EXECUTE FUNCTION update_updated_at_column()
    `);
    
    console.log('Messages table created successfully!');
    
    // Verify the table was created
    const result = await db.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'messages' 
      ORDER BY ordinal_position
    `);
    
    console.log('Table structure:');
    console.table(result.rows);
    
  } catch (error) {
    console.error('Error setting up messages table:', error);
  } finally {
    process.exit(0);
  }
}

setupMessagesTable();
