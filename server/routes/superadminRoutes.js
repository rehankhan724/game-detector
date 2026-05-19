const express = require("express");
const router = express.Router();
const {
  verifyAccessToken,
  requireRole,
} = require("../middleware/authMiddleware");
const superadminController = require("../controllers/superadminController");

// All routes are protected by verifyAccessToken and requireRole('superadmin')
router.use(verifyAccessToken, requireRole("superadmin"));

// Get all users with their roles and data access status
router.get("/users", superadminController.getAllUsers);

// Assign a role to a user (replaces updateRole)
router.put("/users/role", superadminController.assignRole);

// Request access to a user's data by searching for them by email or name (partial match with ILIKE)
router.post("/users/request-access", superadminController.requestAccess);

// Search for a user by email/username and request data access (legacy - exact match)
router.post(
  "/users/search-request-access",
  superadminController.searchAndRequestAccess,
);

// Request data access to a user's personal information (legacy - by user ID)
router.post(
  "/users/:userId/request-access",
  superadminController.requestDataAccess,
);

// Get accepted user data (only if access is granted via consent)
router.get(
  "/users/:userId/accepted-data",
  superadminController.getAcceptedUserData,
);

// Get sensitive user data (alias for backward compatibility)
router.get(
  "/users/:userId/sensitive-data",
  superadminController.getSensitiveUserData,
);

// Update user data (name/email) - requires accepted data access request
router.put("/users/:userId/data", superadminController.updateUserData);

// Update user details (name/email/role) - DIRECT CRUD (NO CONSENT REQD)
router.put("/users/:userId/details", superadminController.updateUserDetails);

// Delete a user - direct hard delete (NO CONSENT REQD)
router.delete("/users/:userId", superadminController.deleteUser);

// Impersonate a user - generates JWT token for the target user (requires accepted data access request)
router.get("/users/:userId/impersonate", superadminController.impersonateUser);

module.exports = router;
