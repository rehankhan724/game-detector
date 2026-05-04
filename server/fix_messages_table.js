const db = require('./config/db');

async function fixMessagesTable() {
  try {
    console.log('🔧 Fixing messages table...');
    
    // Check if is_read column exists
    const columnCheck = await db.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'messages' AND column_name = 'is_read'
    `);
    
    if (columnCheck.rows.length === 0) {
      console.log('➕ Adding is_read column to messages table...');
      
      // Add is_read column
      await db.query(`
        ALTER TABLE messages 
        ADD COLUMN is_read BOOLEAN DEFAULT FALSE
      `);
      
      console.log('✅ is_read column added successfully');
    } else {
      console.log('✅ is_read column already exists');
    }
    
    // Verify the table structure
    const tableInfo = await db.query(`
      SELECT column_name, data_type, column_default 
      FROM information_schema.columns 
      WHERE table_name = 'messages'
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Messages table structure:');
    tableInfo.rows.forEach(col => {
      console.log(`  ${col.column_name}: ${col.data_type} ${col.column_default ? `(default: ${col.column_default})` : ''}`);
    });
    
  } catch (error) {
    console.error('❌ Error fixing messages table:', error);
  } finally {
    process.exit(0);
  }
}

fixMessagesTable();
