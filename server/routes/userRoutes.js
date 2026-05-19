const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyAccessToken, isAdmin } = require("../middleware/authMiddleware");
const userController = require("../controllers/userController");

router.get("/search", verifyAccessToken, async (req, res) => {
  try {
    const { q } = req.query;
    const currentUserId = req.user.id;
    if (!q || q.trim().length < 2) return res.json({ users: [] });
    const searchPattern = `%${q.trim().toLowerCase()}%`;
    const result = await db.query(
      `SELECT id, name, email FROM users
       WHERE (LOWER(name) LIKE LOWER($1) OR LOWER(email) LIKE LOWER($1)) AND id != $2
       ORDER BY name ASC LIMIT 10`,
      [searchPattern, currentUserId],
    );
    res.json({ users: result.rows, total: result.rows.length });
  } catch (error) {
    console.error("Error searching users:", error);
    res.status(500).json({ error: "Failed to search users" });
  }
});

router.post(
  "/friends/request",
  verifyAccessToken,
  userController.sendFriendRequest,
);
router.get(
  "/friends/pending",
  verifyAccessToken,
  userController.getPendingRequests,
);
router.get("/friends", verifyAccessToken, userController.getFriendsList);
router.put(
  "/friends/accept/:id",
  verifyAccessToken,
  userController.acceptFriendRequest,
);
router.put(
  "/friends/decline/:id",
  verifyAccessToken,
  userController.declineFriendRequest,
);
router.get(
  "/friends/status/:userId",
  verifyAccessToken,
  userController.getFriendshipStatus,
);

// Data access request endpoints for privacy consent
router.get(
  "/data-requests/pending",
  verifyAccessToken,
  userController.getPendingDataRequests,
);
router.put(
  "/data-requests/:requestId/respond",
  verifyAccessToken,
  userController.respondToDataRequest,
);
router.put(
  "/data-requests/:requestId/handle",
  verifyAccessToken,
  userController.handleAccessRequest,
);

// Check if current user is being accessed by a superadmin (for warning banner)
router.get(
  "/check-superadmin-access",
  verifyAccessToken,
  userController.checkActiveSuperadminAccess,
);

// Profile update route
router.put(
  "/profile",
  verifyAccessToken,
  userController.updateProfile,
);

// Get current user plan
router.get(
  "/my-plan",
  verifyAccessToken,
  userController.getMyCurrentPlan,
);

router.get("/", verifyAccessToken, isAdmin, async (req, res) => {
  try {
    const result = await db.query(
      "SELECT id, name AS username, email, created_at FROM users ORDER BY created_at DESC",
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.get("/:id", verifyAccessToken, async (req, res) => {
  try {
    const userId = req.params.id;
    const result = await db.query(
      "SELECT id, name, email FROM users WHERE id = $1",
      [userId],
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "User not found" });
    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

module.exports = router;
