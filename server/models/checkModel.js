const pool = require('../config/db');

const createCheck = async (userId, processor, ram, gpu, storage, gameName, result, fps, settings, aiResponse) => {
  const res = await pool.query(
    `INSERT INTO game_checks (user_id, processor, ram, gpu, storage_type, game_name, result, fps, settings, ai_response) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [userId, processor, ram, gpu, storage, gameName, result, fps, settings, aiResponse]
  );
  return res.rows[0];
};

const getRecentChecksByUser = async (userId, limit = 15) => {
  const res = await pool.query(
    'SELECT * FROM game_checks WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
    [userId, limit]
  );
  return res.rows;
};

module.exports = {
  createCheck,
  getRecentChecksByUser
};
