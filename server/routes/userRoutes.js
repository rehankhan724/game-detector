const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyAccessToken } = require('../middleware/authMiddleware');

// GET /api/users/search - Search for registered users by name or email
router.get('/search', verifyAccessToken, async (req, res) => {
  try {
    const { q } = req.query;
    const currentUserId = req.user.id;

    // Validate search query
    if (!q || q.trim().length < 2) {
      return res.json({ users: [] });
    }

    const searchTerm = q.trim();
    const searchPattern = `%${searchTerm.toLowerCase()}%`;

    // Search users in database (excluding current user)
    const searchQuery = `
      SELECT id, name, email
      FROM users
      WHERE 
        (LOWER(name) LIKE LOWER($1) OR LOWER(email) LIKE LOWER($1))
        AND id != $2
      ORDER BY 
        CASE 
          WHEN LOWER(name) LIKE LOWER($1) THEN 1
          ELSE 2
        END,
        name ASC
      LIMIT 10
    `;

    const result = await db.query(searchQuery, [searchPattern, currentUserId]);

    // Return found users
    res.json({
      users: result.rows,
      total: result.rows.length
    });

  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// GET /api/users - Get all users (for admin/debug purposes)
router.get('/', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    
    // Get all users except current user
    const result = await db.query(
      'SELECT id, name, email FROM users WHERE id != $1 ORDER BY name ASC LIMIT 50',
      [currentUserId]
    );

    res.json({
      users: result.rows,
      total: result.rows.length
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/users/:id - Get specific user details
router.get('/:id', verifyAccessToken, async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const currentUserId = req.user.id;

    // Validate user ID
    if (!userId || isNaN(userId)) {
      return res.status(400).json({ error: 'Valid user ID is required' });
    }

    // Get user details (excluding sensitive info)
    const result = await db.query(
      'SELECT id, name, email FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    // Check if user is online (this would come from Socket.io in real implementation)
    const isOnline = false; // This would be updated by Socket.io

    res.json({
      user: {
        ...user,
        online: isOnline
      }
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
