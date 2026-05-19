const db = require('./config/db');

async function checkSchema() {
  try {
    const result = await db.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'game_checks' 
      ORDER BY ordinal_position
    `);
    
    console.log('game_checks table schema:');
    result.rows.forEach(row => {
      console.log(`${row.column_name}: ${row.data_type}`);
    });
    
    await db.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkSchema();
