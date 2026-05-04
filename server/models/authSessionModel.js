const pool = require('../config/db');

const createSession = async (userId, refreshToken, userAgent, ipAddress, expiresAt) => {
  const result = await pool.query(
    'INSERT INTO auth_sessions (user_id, refresh_token, user_agent, ip_address, expires_at) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [userId, refreshToken, userAgent, ipAddress, expiresAt]
  );
  return result.rows[0];
};

const getSessionByToken = async (refreshToken) => {
  const result = await pool.query(
    'SELECT * FROM auth_sessions WHERE refresh_token = $1',
    [refreshToken]
  );
  return result.rows[0];
};

const invalidateSession = async (refreshToken) => {
  const result = await pool.query(
    'UPDATE auth_sessions SET is_valid = false WHERE refresh_token = $1 RETURNING *',
    [refreshToken]
  );
  return result.rows[0];
};

module.exports = {
  createSession,
  getSessionByToken,
  invalidateSession
};
