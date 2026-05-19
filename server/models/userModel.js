const pool = require("../config/db");

const createUser = async (name, email, hashedPassword) => {
  const result = await pool.query(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *",
    [name, email, hashedPassword],
  );
  return result.rows[0];
};

const getUserByEmail = async (email) => {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
};

const getUserById = async (id) => {
  const result = await pool.query(
    "SELECT id, name, email, created_at, is_premium, is_admin, role FROM users WHERE id = $1",
    [id],
  );
  return result.rows[0];
};

const getAllUsers = async () => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.created_at, u.is_premium, u.role,
       COALESCE(
         (SELECT plan_name 
          FROM payment_info p 
          WHERE p.user_id = u.id AND p.is_payment = true AND p.expiry_date > CURRENT_TIMESTAMP 
          ORDER BY p.expiry_date DESC, p.created_date DESC LIMIT 1), 
         CASE WHEN u.is_premium = true THEN 'Premium Access (Manual Override)' ELSE 'Free Tier' END
       ) AS active_plan 
     FROM users u 
     ORDER BY u.created_at DESC`
  );
  return result.rows;
};

const updateUserRole = async (userId, newRole) => {
  const validRoles = [
    "user",
    "manager",
    "hr",
    "team_leader",
    "best_employee",
    "tester",
    "qa",
    "admin",
    "superadmin",
  ];
  if (!validRoles.includes(newRole)) {
    throw new Error(`Invalid role: ${newRole}`);
  }
  const result = await pool.query(
    "UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role",
    [newRole, userId],
  );
  return result.rows[0];
};

const requestDataAccess = async (superadminId, targetUserId) => {
  // Check if there's already a pending or accepted request
  const existing = await pool.query(
    "SELECT * FROM data_access_requests WHERE superadmin_id = $1 AND target_user_id = $2 AND status IN ($3, $4)",
    [superadminId, targetUserId, "pending", "accepted"],
  );
  if (existing.rowCount > 0) {
    return existing.rows[0];
  }
  const result = await pool.query(
    `INSERT INTO data_access_requests (superadmin_id, target_user_id, status) 
     VALUES ($1, $2, 'pending') RETURNING *`,
    [superadminId, targetUserId],
  );
  return result.rows[0];
};

const getDataAccessStatus = async (superadminId, targetUserId) => {
  const result = await pool.query(
    `SELECT status, created_at FROM data_access_requests 
     WHERE superadmin_id = $1 AND target_user_id = $2 
     ORDER BY created_at DESC LIMIT 1`,
    [superadminId, targetUserId],
  );
  return result.rows[0] || null;
};

const getSensitiveUserData = async (userId) => {
  const result = await pool.query(
    `SELECT id, name, email, created_at, is_premium, role, 
            (SELECT COUNT(*) FROM game_checks WHERE user_id = $1) as total_checks
     FROM users WHERE id = $1`,
    [userId],
  );
  return result.rows[0];
};

const updateUserPassword = async (id, hashedPassword) => {
  const result = await pool.query(
    "UPDATE users SET password = $1 WHERE id = $2 RETURNING id, name, email",
    [hashedPassword, id],
  );
  return result.rows[0];
};

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  getAllUsers,
  updateUserRole,
  requestDataAccess,
  getDataAccessStatus,
  getSensitiveUserData,
  updateUserPassword,
};
