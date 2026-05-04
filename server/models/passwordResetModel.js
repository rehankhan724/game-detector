const pool = require('../config/db');

// Save OTP
const saveOTP = async (userId, email, otp, expiresAt) => {
  const result = await pool.query(
    `INSERT INTO password_resets (user_id, email, otp, expires_at) 
     VALUES ($1, $2, $3, $4) 
     RETURNING *`,
    [userId, email, otp, expiresAt]
  );
  return result.rows[0];
};

// Get latest valid OTP
const getLatestValidOTP = async (email) => {
  const result = await pool.query(
    `SELECT * FROM password_resets 
     WHERE email = $1 
     AND is_used = FALSE 
     AND expires_at > NOW()
     ORDER BY created_at DESC 
     LIMIT 1`,
    [email]
  );
  return result.rows[0];
};

// Count recent OTPs (for rate limiting)
const countRecentOTPs = async (email, timeLimitMinutes = 10) => {
  const result = await pool.query(
    `SELECT COUNT(*) 
     FROM password_resets 
     WHERE email = $1 
     AND created_at > NOW() - ($2 * INTERVAL '1 minute')`,
    [email, timeLimitMinutes]
  );
  return parseInt(result.rows[0].count, 10);
};

// Mark OTP as used
const markOTPAsUsed = async (id) => {
  const result = await pool.query(
    `UPDATE password_resets 
     SET is_used = TRUE 
     WHERE id = $1 
     RETURNING *`,
    [id]
  );
  return result.rows[0];
};

module.exports = {
  saveOTP,
  getLatestValidOTP,
  countRecentOTPs,
  markOTPAsUsed,
};