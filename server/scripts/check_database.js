const db = require('../config/db');

async function checkDatabase() {
  try {
    console.log('Checking database tables...');
    
    // Check if messages table exists
    const tablesResult = await db.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'messages'
    `);
    
    if (tablesResult.rows.length === 0) {
      console.log('❌ Messages table does not exist');
      return;
    }
    
    console.log('✅ Messages table exists');
    
    // Check messages count
    const countResult = await db.query('SELECT COUNT(*) FROM messages');
    console.log(`📊 Total messages: ${countResult.rows[0].count}`);
    
    // Check users table
    const usersResult = await db.query('SELECT COUNT(*) FROM users');
    console.log(`👥 Total users: ${usersResult.rows[0].count}`);
    
    // Show sample messages if any exist
    if (parseInt(countResult.rows[0].count) > 0) {
      const messagesResult = await db.query(`
        SELECT m.id, m.sender_id, m.receiver_id, m.message, m.created_at, 
               u_sender.name as sender_name, u_receiver.name as receiver_name
        FROM messages m
        LEFT JOIN users u_sender ON m.sender_id = u_sender.id
        LEFT JOIN users u_receiver ON m.receiver_id = u_receiver.id
        ORDER BY m.created_at DESC
        LIMIT 5
      `);
      
      console.log('\n📝 Recent messages:');
      messagesResult.rows.forEach(msg => {
        console.log(`  ${msg.sender_name} → ${msg.receiver_name}: "${msg.message}" (${msg.created_at})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Database error:', error);
  } finally {
    process.exit(0);
  }
}

checkDatabase();
