const pool = require('./config/db');

async function checkGamesCount() {
  try {
    const res = await pool.query('SELECT COUNT(*) FROM games');
    console.log("Number of games:", res.rows[0].count);
  } catch (e) {
    console.error(e);
  } finally {
    pool.end();
  }
}
checkGamesCount();
