const pool = require("../config/db");
const userModel = require("../models/userModel");
const { generateTokens } = require("./authController");

// Get all users with their current roles
const getAllUsers = async (req, res) => {
  try {
    const users = await userModel.getAllUsers();

    // Get data access status for each user (for the requesting superadmin)
    const usersWithAccess = await Promise.all(
      users.map(async (user) => {
        const accessStatus = await userModel.getDataAccessStatus(
          req.user.id,
          user.id,
        );
        return {
          ...user,
          dataAccessStatus: accessStatus ? accessStatus.status : "none",
        };
      }),
    );

    res.json({
      success: true,
      users: usersWithAccess,
      total: usersWithAccess.length,
    });
  } catch (error) {
    console.error("Error fetching all users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

// Assign a role to a user (ONLY accessible if req.user.role === 'superadmin')
const assignRole = async (req, res) => {
  try {
    // Verify the requesting user is a superadmin
    if (req.user.role !== "superadmin") {
      return res
        .status(403)
        .json({ error: "Only superadmins can assign roles" });
    }

    const { userId, newRole } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    if (!newRole) {
      return res.status(400).json({ error: "New role is required" });
    }

    // Validate the new role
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
      return res.status(400).json({
        error: `Invalid role. Must be one of: ${validRoles.join(", ")}`,
      });
    }

    // Prevent superadmin from demoting themselves
    if (parseInt(userId) === req.user.id && newRole !== "superadmin") {
      return res
        .status(403)
        .json({ error: "Cannot change your own superadmin status" });
    }

    const updatedUser = await userModel.updateUserRole(userId, newRole);

    res.json({
      success: true,
      message: `User role updated to ${newRole}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error assigning role:", error);
    if (error.message.includes("Invalid role")) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: "Failed to assign role" });
  }
};

// Request access to a user's data by searching for them by email or name (partial match with ILIKE)
const requestAccess = async (req, res) => {
  try {
    const { searchTerm } = req.body;

    if (!searchTerm || searchTerm.trim().length === 0) {
      return res.status(400).json({ error: "Search term is required" });
    }

    const trimmedSearch = searchTerm.trim();

    // Search for user by email or name using ILIKE for partial matches
    const result = await pool.query(
      `SELECT id, name, email, role FROM users 
       WHERE email ILIKE $1 OR name ILIKE $1`,
      [`%${trimmedSearch}%`],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "No users found matching that search term",
      });
    }

    // If exact match found, use that; otherwise return error for ambiguity
    const exactMatch = result.rows.find(
      (row) =>
        row.email.toLowerCase() === trimmedSearch.toLowerCase() ||
        row.name.toLowerCase() === trimmedSearch.toLowerCase(),
    );

    if (!exactMatch) {
      return res.status(400).json({
        error:
          "Multiple users found. Please provide a more specific search term (exact email or name)",
        matches: result.rows
          .slice(0, 5)
          .map((r) => ({ name: r.name, email: r.email })),
      });
    }

    const targetUser = exactMatch;

    // Cannot request access to own data
    if (parseInt(targetUser.id) === req.user.id) {
      return res.status(400).json({
        error: "Cannot request access to your own data",
      });
    }

    // Check if there's already a pending or accepted request
    const existingRequest = await pool.query(
      `SELECT * FROM data_access_requests 
       WHERE superadmin_id = $1 AND target_user_id = $2 AND status IN ($3, $4)`,
      [req.user.id, targetUser.id, "pending", "accepted"],
    );

    if (existingRequest.rowCount > 0) {
      const status = existingRequest.rows[0].status;
      return res.status(400).json({
        error: `A data access request already exists with status: ${status}`,
        existingRequest: existingRequest.rows[0],
      });
    }

    // Insert new data access request
    const insertResult = await pool.query(
      `INSERT INTO data_access_requests (superadmin_id, target_user_id, status) 
       VALUES ($1, $2, 'pending') RETURNING *`,
      [req.user.id, targetUser.id],
    );

    res.json({
      success: true,
      message: "Data access request sent successfully",
      request: insertResult.rows[0],
      targetUser: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      },
    });
  } catch (error) {
    console.error("Error requesting access:", error);
    if (error.code === "23505") {
      // Unique violation
      return res.status(400).json({
        error: "A pending request already exists for this user",
      });
    }
    res.status(500).json({ error: "Failed to process request" });
  }
};

// Update user data (name/email) - requires accepted data access request
const updateUserData = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // CRITICAL: Verify that a row exists in data_access_requests where
    // target_user_id = userId AND status = 'accepted' AND superadmin_id = req.user.id
    const accessCheck = await pool.query(
      `SELECT id, status FROM data_access_requests 
       WHERE superadmin_id = $1 AND target_user_id = $2 AND status = 'accepted'
       ORDER BY updated_at DESC LIMIT 1`,
      [req.user.id, userId],
    );

    if (accessCheck.rowCount === 0) {
      return res.status(403).json({
        error:
          "Access denied. You must have an accepted data access request to modify this user's data.",
      });
    }

    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      paramIndex++;
      updates.push(`name = $${paramIndex}`);
      values.push(name.trim());
    }

    if (email !== undefined) {
      paramIndex++;
      updates.push(`email = $${paramIndex}`);
      values.push(email.trim().toLowerCase());
    }

    if (updates.length === 0) {
      return res
        .status(400)
        .json({ error: "At least one field (name or email) must be provided" });
    }

    // Add user ID as the last parameter
    paramIndex++;
    values.push(userId);

    const updateQuery = `UPDATE users SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING id, name, email, role`;

    const result = await pool.query(updateQuery, values);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      success: true,
      message: "User data updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating user data:", error);
    if (error.code === "23505") {
      return res
        .status(400)
        .json({ error: "Email already in use by another user" });
    }
    res.status(500).json({ error: "Failed to update user data" });
  }
};

// Delete a user - direct hard delete
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // Prevent superadmin from deleting themselves
    if (parseInt(userId) === req.user.id) {
      return res.status(403).json({ error: "Cannot delete your own account" });
    }

    // Delete the user directly (hard delete)
    const result = await pool.query(
      `DELETE FROM users WHERE id = $1 RETURNING id, name, email`,
      [userId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      success: true,
      message: "User deleted successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ error: "Failed to delete user" });
  }
};

// Update user details (name/email/role/is_premium) - DIRECT CRUD (NO CONSENT REQD)
const updateUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, role, is_premium } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // Prevent superadmin from changing their own role or demoting themselves
    if (parseInt(userId) === req.user.id && role && role !== "superadmin") {
      return res.status(403).json({ error: "Cannot change your own superadmin status" });
    }

    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];
    let paramIndex = 0;

    if (name !== undefined) {
      paramIndex++;
      updates.push(`name = $${paramIndex}`);
      values.push(name.trim());
    }

    if (email !== undefined) {
      paramIndex++;
      updates.push(`email = $${paramIndex}`);
      values.push(email.trim().toLowerCase());
    }

    if (role !== undefined) {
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
      if (!validRoles.includes(role)) {
        return res.status(400).json({
          error: `Invalid role. Must be one of: ${validRoles.join(", ")}`,
        });
      }
      paramIndex++;
      updates.push(`role = $${paramIndex}`);
      values.push(role);
    }

    if (is_premium !== undefined) {
      paramIndex++;
      updates.push(`is_premium = $${paramIndex}`);
      values.push(is_premium === true);
    }

    if (updates.length === 0) {
      return res
        .status(400)
        .json({ error: "At least one field (name, email, role, or is_premium) must be provided" });
    }

    // Add user ID as the last parameter
    paramIndex++;
    values.push(userId);

    const updateQuery = `UPDATE users SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING id, name, email, role, is_premium`;

    const result = await pool.query(updateQuery, values);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    // Handle payment_info updates if is_premium was modified
    if (is_premium !== undefined) {
      if (is_premium === true) {
        // Grant: Insert a manual override subscription in payment_info with a standard 1 Month expiry date
        const now = new Date();
        const expiryDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 1 Month duration
        await pool.query(
          `INSERT INTO payment_info (user_id, is_payment, payment_mode, plan_name, amount, expiry_date)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [userId, true, "Manual Override", "Premium (Admin Granted)", 0, expiryDate]
        );
      } else {
        // Revoke: Update all active subscriptions in payment_info for this user, setting expiry_date = CURRENT_TIMESTAMP
        await pool.query(
          `UPDATE payment_info
           SET expiry_date = CURRENT_TIMESTAMP
           WHERE user_id = $1 AND expiry_date > CURRENT_TIMESTAMP`,
          [userId]
        );
      }
    }

    res.json({
      success: true,
      message: "User details updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating user details:", error);
    if (error.code === "23505") {
      return res
        .status(400)
        .json({ error: "Email already in use by another user" });
    }
    res.status(500).json({ error: "Failed to update user details" });
  }
};

// Search for a user by email or username and request data access
const searchAndRequestAccess = async (req, res) => {
  try {
    const { searchTerm } = req.body;

    if (!searchTerm || searchTerm.trim().length === 0) {
      return res.status(400).json({ error: "Search term is required" });
    }

    const trimmedSearch = searchTerm.trim();

    // Search for user by exact email or username (name column)
    const result = await pool.query(
      `SELECT id, name, email, role FROM users 
       WHERE email = $1 OR name = $1`,
      [trimmedSearch],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "User not found. Try searching by exact email or username.",
      });
    }

    const targetUser = result.rows[0];

    // Cannot request access to own data
    if (parseInt(targetUser.id) === req.user.id) {
      return res.status(400).json({
        error: "Cannot request access to your own data",
      });
    }

    // Check if there's already a pending or accepted request
    const existingRequest = await pool.query(
      `SELECT * FROM data_access_requests 
       WHERE superadmin_id = $1 AND target_user_id = $2 AND status IN ($3, $4)`,
      [req.user.id, targetUser.id, "pending", "accepted"],
    );

    if (existingRequest.rowCount > 0) {
      const status = existingRequest.rows[0].status;
      return res.status(400).json({
        error: `A data access request already exists with status: ${status}`,
        existingRequest: existingRequest.rows[0],
      });
    }

    // Insert new data access request
    const insertResult = await pool.query(
      `INSERT INTO data_access_requests (superadmin_id, target_user_id, status) 
       VALUES ($1, $2, 'pending') RETURNING *`,
      [req.user.id, targetUser.id],
    );

    res.json({
      success: true,
      message: "Data access request sent successfully",
      request: insertResult.rows[0],
      targetUser: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      },
    });
  } catch (error) {
    console.error("Error searching and requesting data access:", error);
    if (error.code === "23505") {
      // Unique violation
      return res.status(400).json({
        error: "A pending request already exists for this user",
      });
    }
    res.status(500).json({ error: "Failed to process request" });
  }
};

// Request data access to a user's personal information (legacy endpoint)
const requestDataAccess = async (req, res) => {
  try {
    const { targetUserId } = req.body;

    if (!targetUserId) {
      return res.status(400).json({ error: "Target user ID is required" });
    }

    // Cannot request access to own data
    if (parseInt(targetUserId) === req.user.id) {
      return res
        .status(400)
        .json({ error: "Cannot request access to your own data" });
    }

    const result = await userModel.requestDataAccess(req.user.id, targetUserId);

    res.json({
      success: true,
      message: "Data access request sent",
      request: result,
    });
  } catch (error) {
    console.error("Error requesting data access:", error);
    res.status(500).json({ error: "Failed to request data access" });
  }
};

// Get accepted user data (only if access is granted via data_access_requests)
// CRITICAL: Uses JOIN on data_access_requests to enforce zero-trust verification
const getAcceptedUserData = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // CRITICAL SQL LOGIC: JOIN data_access_requests and enforce accepted status
    // This ensures the superadmin can ONLY access data if the target user has explicitly accepted
    const accessCheck = await pool.query(
      `SELECT dar.id, dar.status, dar.created_at, dar.updated_at
       FROM data_access_requests dar
       WHERE dar.superadmin_id = $1 
         AND dar.target_user_id = $2 
         AND dar.status = 'accepted'
       ORDER BY dar.updated_at DESC 
       LIMIT 1`,
      [req.user.id, userId],
    );

    if (accessCheck.rowCount === 0) {
      // Check if there's a pending request
      const pendingCheck = await pool.query(
        `SELECT status FROM data_access_requests 
         WHERE superadmin_id = $1 AND target_user_id = $2 
         ORDER BY created_at DESC LIMIT 1`,
        [req.user.id, userId],
      );

      if (pendingCheck.rowCount > 0) {
        return res.status(403).json({
          error: "Access request is pending user approval",
          requiresConsent: true,
          currentStatus: pendingCheck.rows[0].status,
        });
      }

      return res.status(403).json({
        error:
          "Privacy Error: Access to this user's data has not been granted. Please request access first.",
        requiresConsent: true,
        currentStatus: "none",
      });
    }

    // Get the user's detailed data
    const userDataResult = await pool.query(
      `SELECT id, name, email, created_at, is_premium, role,
              (SELECT COUNT(*) FROM game_checks WHERE user_id = $1) as total_checks
       FROM users WHERE id = $1`,
      [userId],
    );

    if (userDataResult.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = userDataResult.rows[0];

    // Fetch user's latest payment subscription from payment_info
    const latestPaymentResult = await pool.query(
      `SELECT plan_name, expiry_date, is_payment
       FROM payment_info
       WHERE user_id = $1
       ORDER BY expiry_date DESC, created_date DESC
       LIMIT 1`,
      [userId]
    );

    let active_plan = { plan_name: "Free Tier" };
    if (latestPaymentResult.rowCount > 0) {
      const latestPayment = latestPaymentResult.rows[0];
      const now = new Date();
      const expiry = new Date(latestPayment.expiry_date);
      if (expiry > now && latestPayment.is_payment === true) {
        active_plan = {
          plan_name: latestPayment.plan_name,
          expiry_date: latestPayment.expiry_date,
        };
      }
    }

    // Fallback: if user is flagged premium in users table but active plan fell back to Free Tier
    if (userData.is_premium && active_plan.plan_name === "Free Tier") {
      active_plan = {
        plan_name: "Premium Access (Manual Override)",
        expiry_date: null,
      };
    }

    // Get user's game check history
    const gameChecks = await pool.query(
      `SELECT * FROM game_checks WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [userId],
    );

    res.json({
      success: true,
      userData: {
        ...userData,
        active_plan,
        gameChecks: gameChecks.rows,
      },
      accessGranted: {
        grantedAt: accessCheck.rows[0].created_at,
        lastUpdated: accessCheck.rows[0].updated_at,
      },
    });
  } catch (error) {
    console.error("Error fetching accepted user data:", error);
    res.status(500).json({ error: "Failed to fetch user data" });
  }
};

// Get sensitive user data (alias for backward compatibility)
const getSensitiveUserData = getAcceptedUserData;

// Impersonate a user - generates a JWT token for the target user
// CRITICAL: Only works if superadmin has an accepted data access request
const impersonateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // Verify the requesting user is a superadmin
    if (req.user.role !== "superadmin") {
      return res
        .status(403)
        .json({ error: "Only superadmins can impersonate users" });
    }

    // CRITICAL: Check data_access_requests for accepted status
    const accessCheck = await pool.query(
      `SELECT id, status, created_at, updated_at 
       FROM data_access_requests 
       WHERE superadmin_id = $1 
         AND target_user_id = $2 
         AND status = 'accepted'
       ORDER BY updated_at DESC 
       LIMIT 1`,
      [req.user.id, userId],
    );

    if (accessCheck.rowCount === 0) {
      return res.status(403).json({
        error:
          "Access denied. You must have an accepted data access request to impersonate this user.",
      });
    }

    // Get the target user's data
    const targetUser = await userModel.getUserById(userId);

    if (!targetUser) {
      return res.status(404).json({ error: "Target user not found" });
    }

    // Generate JWT tokens FOR THE TARGET USER
    const { accessToken, refreshToken } = generateTokens(targetUser);

    res.json({
      success: true,
      message: "Impersonation token generated successfully",
      token: accessToken,
      user: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role || "user",
        is_premium: targetUser.is_premium === true,
      },
      impersonationGrantedAt: accessCheck.rows[0].created_at,
    });
  } catch (error) {
    console.error("Error impersonating user:", error);
    res.status(500).json({ error: "Failed to impersonate user" });
  }
};

module.exports = {
  getAllUsers,
  assignRole,
  requestAccess,
  updateUserData,
  deleteUser,
  updateUserDetails,
  searchAndRequestAccess,
  requestDataAccess,
  getAcceptedUserData,
  getSensitiveUserData,
  impersonateUser,
};
