const pool = require('./config/db');

async function checkGamesTable() {
  try {
    const res = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'games';
    `);
    console.log("Columns in games table:", res.rows);
  } catch (e) {
    console.error(e);
  } finally {
    pool.end();
  }
}
checkGamesTable();
