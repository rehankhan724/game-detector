const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyAccessToken } = require('../middleware/authMiddleware');

// GET /api/messages/requests - Get message requests (unread messages from new contacts)
router.get('/requests', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;

    // Get unread messages from users, with sender details and latest message
    const result = await db.query(
      `SELECT DISTINCT ON (m.sender_id) 
              m.sender_id,
              u.name as sender_name,
              u.email as sender_email,
              m.message as latest_message,
              m.created_at as latest_message_time,
              COUNT(*) FILTER (WHERE m.is_read = FALSE) as unread_count
       FROM messages m
       LEFT JOIN users u ON m.sender_id = u.id
       WHERE m.receiver_id = $1 AND m.is_read = FALSE
       GROUP BY m.sender_id, u.name, u.email, m.message, m.created_at
       ORDER BY m.sender_id, m.created_at DESC`,
      [currentUserId]
    );

    res.json({
      success: true,
      messageRequests: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching message requests:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch message requests'
    });
  }
});

// GET /api/messages/:userId - Get chat history between current user and specified user
router.get('/:userId', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.userId;

    // Get all messages between the two users
    const result = await db.query(
      `SELECT m.*, 
              u_sender.name as sender_name,
              u_receiver.name as receiver_name
       FROM messages m
       LEFT JOIN users u_sender ON m.sender_id = u_sender.id
       LEFT JOIN users u_receiver ON m.receiver_id = u_receiver.id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2)
          OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.created_at ASC`,
      [currentUserId, otherUserId]
    );

    res.json({
      success: true,
      messages: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages'
    });
  }
});

// PUT /api/messages/read/:userId - Mark messages as read
router.put('/read/:userId', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.userId;

    // Mark all unread messages from the other user as read
    const result = await db.query(
      `UPDATE messages 
       SET is_read = TRUE 
       WHERE sender_id = $1 AND receiver_id = $2 AND is_read = FALSE
       RETURNING *`,
      [otherUserId, currentUserId]
    );

    res.json({
      success: true,
      messagesMarkedAsRead: result.rows.length,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark messages as read'
    });
  }
});

// DELETE /api/messages/:id - Delete a specific message
router.delete('/:id', verifyAccessToken, async (req, res) => {
  try {
    const messageId = req.params.id;
    const currentUserId = req.user.id;

    // Check if message exists and user has permission to delete it
    const messageCheck = await db.query(
      'SELECT * FROM messages WHERE id = $1 AND (sender_id = $2 OR receiver_id = $2)',
      [messageId, currentUserId]
    );

    if (messageCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Message not found or no permission to delete'
      });
    }

    // Delete the message
    await db.query('DELETE FROM messages WHERE id = $1', [messageId]);

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete message'
    });
  }
});

// GET /api/messages/unread - Get unread messages count
router.get('/unread', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;

    const result = await db.query(
      `SELECT sender_id, COUNT(*) as unread_count
       FROM messages 
       WHERE receiver_id = $1 AND is_read = FALSE
       GROUP BY sender_id`,
      [currentUserId]
    );

    const unreadCounts = {};
    result.rows.forEach(row => {
      unreadCounts[row.sender_id] = parseInt(row.unread_count);
    });

    res.json({
      success: true,
      unreadCounts,
      totalUnread: result.rows.reduce((sum, row) => sum + parseInt(row.unread_count), 0)
    });
  } catch (error) {
    console.error('Error fetching unread messages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch unread messages'
    });
  }
});

module.exports = router;
