const pool = require("../config/db");
const jwt = require("jsonwebtoken");

const sendFriendRequest = async (req, res) => {
  try {
    const requesterId = req.user.id;
    const { receiverId } = req.body;
    if (!receiverId)
      return res.status(400).json({ error: "Receiver ID is required" });
    if (receiverId === requesterId)
      return res
        .status(400)
        .json({ error: "You cannot send a friend request to yourself" });
    const userCheck = await pool.query("SELECT id FROM users WHERE id = $1", [
      receiverId,
    ]);
    if (userCheck.rowCount === 0)
      return res.status(404).json({ error: "User not found" });
    const existing = await pool.query(
      `SELECT id, status FROM friendships WHERE (requester_id = $1 AND receiver_id = $2) OR (requester_id = $2 AND receiver_id = $1)`,
      [requesterId, receiverId],
    );
    if (existing.rowCount > 0) {
      const status = existing.rows[0].status;
      if (status === "accepted")
        return res
          .status(400)
          .json({ error: "You are already friends with this user" });
      if (status === "pending")
        return res
          .status(400)
          .json({ error: "A friend request is already pending" });
    }
    const result = await pool.query(
      `INSERT INTO friendships (requester_id, receiver_id, status) VALUES ($1, $2, 'pending') RETURNING *`,
      [requesterId, receiverId],
    );
    res.status(201).json({
      success: true,
      message: "Friend request sent",
      friendship: result.rows[0],
    });
  } catch (error) {
    console.error("Error sending friend request:", error);
    res.status(500).json({ error: "Failed to send friend request" });
  }
};

const acceptFriendRequest = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE friendships SET status = 'accepted' WHERE id = $1 AND receiver_id = $2 AND status = 'pending' RETURNING *`,
      [req.params.id, req.user.id],
    );
    if (result.rowCount === 0)
      return res.status(404).json({ error: "Friend request not found" });
    res.json({
      success: true,
      message: "Friend request accepted",
      friendship: result.rows[0],
    });
  } catch (error) {
    console.error("Error accepting friend request:", error);
    res.status(500).json({ error: "Failed to accept friend request" });
  }
};

const declineFriendRequest = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM friendships WHERE id = $1 AND receiver_id = $2 AND status = 'pending' RETURNING id`,
      [req.params.id, req.user.id],
    );
    if (result.rowCount === 0)
      return res.status(404).json({ error: "Friend request not found" });
    res.json({ success: true, message: "Friend request declined" });
  } catch (error) {
    console.error("Error declining friend request:", error);
    res.status(500).json({ error: "Failed to decline friend request" });
  }
};

const getPendingRequests = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT f.id AS friendship_id, f.created_at, u.id, u.name, u.email
       FROM friendships f JOIN users u ON u.id = f.requester_id
       WHERE f.receiver_id = $1 AND f.status = 'pending' ORDER BY f.created_at DESC`,
      [req.user.id],
    );
    res.json({
      success: true,
      requests: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error("Error fetching pending requests:", error);
    res.status(500).json({ error: "Failed to fetch pending requests" });
  }
};

const getFriendsList = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, f.id AS friendship_id
       FROM friendships f
       JOIN users u ON ((f.requester_id = $1 AND u.id = f.receiver_id) OR (f.receiver_id = $1 AND u.id = f.requester_id))
       WHERE f.status = 'accepted' AND (f.requester_id = $1 OR f.receiver_id = $1)
       ORDER BY u.name ASC`,
      [req.user.id],
    );
    res.json({
      success: true,
      friends: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error("Error fetching friends list:", error);
    res.status(500).json({ error: "Failed to fetch friends list" });
  }
};

const getFriendshipStatus = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, requester_id, receiver_id, status FROM friendships
       WHERE (requester_id = $1 AND receiver_id = $2) OR (requester_id = $2 AND receiver_id = $1)
       ORDER BY created_at DESC LIMIT 1`,
      [req.user.id, req.params.userId],
    );
    if (result.rowCount === 0)
      return res.json({ success: true, status: "none" });
    const row = result.rows[0];
    let status = row.status;
    if (status === "pending")
      status =
        row.requester_id === req.user.id ? "pending_sent" : "pending_received";
    res.json({ success: true, status, friendship: row });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch friendship status" });
  }
};

const getPendingDataRequests = async (req, res) => {
  try {
    const query = `
      SELECT 
        dar.id, 
        dar.status, 
        dar.created_at, 
        u.id AS superadmin_id,
        u.name AS requester_name, 
        u.email AS requester_email, 
        u.role AS requester_role
      FROM data_access_requests dar
      JOIN users u ON dar.superadmin_id = u.id 
      WHERE dar.target_user_id = $1 AND dar.status = 'pending'
      ORDER BY dar.created_at DESC
    `;

    const result = await pool.query(query, [req.user.id]);
    res.json({
      success: true,
      requests: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error("Error fetching pending data requests:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const handleAccessRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Status must be 'accepted' or 'rejected'",
      });
    }

    // Since updated_at doesn't exist natively, we removed it from the SET clause
    const result = await pool.query(
      `UPDATE data_access_requests 
       SET status = $1
       WHERE id = $2 AND target_user_id = $3 AND status = 'pending'
       RETURNING *`,
      [status, requestId, req.user.id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: "Data access request not found or already responded to",
      });
    }

    res.json({
      success: true,
      message: `Data access request ${status}`,
      request: result.rows[0],
    });
  } catch (error) {
    console.error("Error responding to data request:", error);
    res.status(500).json({
      success: false,
      error: "Failed to respond to data request",
    });
  }
};

const respondToDataRequest = handleAccessRequest;

const checkActiveSuperadminAccess = async (req, res) => {
  try {
    // FIX: Changed dar.updated_at to dar.created_at here!
    const result = await pool.query(
      `SELECT dar.id, dar.superadmin_id, u.name AS superadmin_name, u.email AS superadmin_email
       FROM data_access_requests dar
       JOIN users u ON dar.superadmin_id = u.id
       WHERE dar.target_user_id = $1 
         AND dar.status = 'accepted'
         AND u.role = 'superadmin'
       ORDER BY dar.created_at DESC
       LIMIT 1`,
      [req.user.id],
    );

    const isBeingAccessed = result.rowCount > 0;

    res.json({
      success: true,
      isBeingAccessed,
      ...(isBeingAccessed && {
        accessDetails: {
          superadminId: result.rows[0].superadmin_id,
          superadminName: result.rows[0].superadmin_name,
          superadminEmail: result.rows[0].superadmin_email,
        },
      }),
    });
  } catch (error) {
    console.error("Error checking superadmin access:", error);
    res.status(500).json({
      success: false,
      error: "Failed to check access status",
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const emailCheck = await pool.query(
      "SELECT id FROM users WHERE email = $1 AND id != $2",
      [email, userId]
    );

    if (emailCheck.rowCount > 0) {
      return res.status(400).json({ error: "Email is already taken by another account" });
    }

    const result = await pool.query(
      "UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email, role, is_premium, is_admin",
      [name, email, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    const updatedUser = result.rows[0];

    let hasNewToken = false;
    let newAccessToken = null;

    let accessToken = req.cookies?.accessToken;
    if (req.headers.authorization?.startsWith("Bearer ")) {
      accessToken = req.headers.authorization.split(" ")[1];
    }

    if (accessToken) {
      try {
        const decoded = jwt.decode(accessToken);
        if (decoded && decoded.name && decoded.email) {
          newAccessToken = jwt.sign(
            {
              id: updatedUser.id,
              name: updatedUser.name,
              email: updatedUser.email,
              role: updatedUser.role
            },
            process.env.JWT_ACCESS_SECRET || "secret_access",
            { expiresIn: "15m" }
          );

          res.cookie("accessToken", newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
          });
          hasNewToken = true;
        }
      } catch (err) {
        console.error("Error decoding token in updateProfile:", err);
      }
    }

    const responseUser = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      is_premium: updatedUser.is_premium === true,
      is_admin: updatedUser.is_admin === true,
      role: updatedUser.role || (updatedUser.is_admin === true ? "admin" : "user")
    };

    if (hasNewToken) {
      return res.json({
        success: true,
        message: "Profile updated successfully",
        user: responseUser,
        token: newAccessToken
      });
    } else {
      return res.json({
        success: true,
        message: "Profile updated successfully",
        user: responseUser
      });
    }
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
};

const getMyCurrentPlan = async (req, res) => {
  try {
    const userId = req.user.id;

    const userResult = await pool.query(
      "SELECT is_premium FROM users WHERE id = $1",
      [userId]
    );

    if (userResult.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const isPremium = userResult.rows[0].is_premium;

    const latestPaymentResult = await pool.query(
      `SELECT plan_name, amount, expiry_date, is_payment
       FROM payment_info
       WHERE user_id = $1
       ORDER BY expiry_date DESC, created_date DESC
       LIMIT 1`,
      [userId]
    );

    let currentPlan = { plan_name: "Free Tier", is_active: false };

    if (latestPaymentResult.rowCount > 0) {
      const latestPayment = latestPaymentResult.rows[0];
      const now = new Date();
      const expiry = new Date(latestPayment.expiry_date);

      if (expiry > now && latestPayment.is_payment === true) {
        currentPlan = {
          plan_name: latestPayment.plan_name,
          amount: latestPayment.amount,
          expiry_date: latestPayment.expiry_date,
          is_active: true
        };
      }
    }

    if (isPremium && currentPlan.plan_name === "Free Tier") {
      currentPlan = {
        plan_name: "Premium Access (Manual Override)",
        is_active: true,
        expiry_date: null
      };
    }

    res.json({
      success: true,
      myPlan: currentPlan
    });
  } catch (error) {
    console.error("Error fetching current subscription plan:", error);
    res.status(500).json({ error: "Failed to fetch current plan details" });
  }
};

module.exports = {
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getPendingRequests,
  getFriendsList,
  getFriendshipStatus,
  getPendingDataRequests,
  handleAccessRequest,
  respondToDataRequest,
  checkActiveSuperadminAccess,
  updateProfile,
  getMyCurrentPlan,
};