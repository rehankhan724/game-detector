const db = require('./config/db');

async function testUsers() {
  try {
    console.log('Testing user search functionality...\n');
    
    // Check if users exist in database
    const allUsers = await db.query('SELECT id, name, email FROM users ORDER BY id');
    console.log('All users in database:');
    console.log(allUsers.rows);
    console.log('\n');
    
    // Test search for 'rehuu'
    const rehuuSearch = await db.query('SELECT id, name, email FROM users WHERE name ILIKE $1', ['%rehuu%']);
    console.log('Search for "rehuu":');
    console.log(rehuuSearch.rows);
    console.log('\n');
    
    // Test search for 'rehu'
    const rehuSearch = await db.query('SELECT id, name, email FROM users WHERE name ILIKE $1', ['%rehu%']);
    console.log('Search for "rehu":');
    console.log(rehuSearch.rows);
    console.log('\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Database error:', error);
    process.exit(1);
  }
}

testUsers();
