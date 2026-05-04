const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyAccessToken } = require('../middleware/authMiddleware');

// GET /api/messages/:userId - Get chat history between current user and specified user
router.get('/:userId', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = parseInt(req.params.userId);

    // Validate user ID
    if (!otherUserId || isNaN(otherUserId)) {
      return res.status(400).json({ error: 'Valid user ID is required' });
    }

    // Check if other user exists
    const userCheck = await db.query('SELECT id, name FROM users WHERE id = $1', [otherUserId]);
    if (userCheck.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get chat history between the two users
    const messagesQuery = `
      SELECT 
        m.id,
        m.sender_id,
        m.receiver_id,
        m.message,
        m.created_at,
        u_sender.name as sender_name,
        u_receiver.name as receiver_name
      FROM messages m
      JOIN users u_sender ON m.sender_id = u_sender.id
      JOIN users u_receiver ON m.receiver_id = u_receiver.id
      WHERE (m.sender_id = $1 AND m.receiver_id = $2) 
         OR (m.sender_id = $2 AND m.receiver_id = $1)
      ORDER BY m.created_at ASC
      LIMIT 100
    `;

    const result = await db.query(messagesQuery, [currentUserId, otherUserId]);
    
    // Get other user's online status (this would come from Socket.io, but we'll provide basic info)
    const otherUser = userCheck.rows[0];

    res.json({
      messages: result.rows,
      otherUser: {
        id: otherUser.id,
        name: otherUser.name,
        online: false // This would be updated by Socket.io in real implementation
      }
    });

  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// GET /api/messages/recent - Get recent conversations for current user
router.get('/recent', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;

    // Get most recent message from each conversation
    const recentQuery = `
      SELECT DISTINCT ON (
        CASE 
          WHEN m.sender_id = $1 THEN m.receiver_id 
          ELSE m.sender_id 
        END
      )
        m.id,
        m.sender_id,
        m.receiver_id,
        m.message,
        m.created_at,
        u_sender.name as sender_name,
        u_receiver.name as receiver_name,
        CASE 
          WHEN m.sender_id = $1 THEN u_receiver.name 
          ELSE u_sender.name 
        END as other_user_name,
        CASE 
          WHEN m.sender_id = $1 THEN m.receiver_id 
          ELSE m.sender_id 
        END as other_user_id
      FROM messages m
      JOIN users u_sender ON m.sender_id = u_sender.id
      JOIN users u_receiver ON m.receiver_id = u_receiver.id
      WHERE m.sender_id = $1 OR m.receiver_id = $1
      ORDER BY 
        CASE 
          WHEN m.sender_id = $1 THEN m.receiver_id 
          ELSE m.sender_id 
        END,
        m.created_at DESC
      LIMIT 10
    `;

    const result = await db.query(recentQuery, [currentUserId]);

    res.json({
      conversations: result.rows.map(row => ({
        id: row.id,
        otherUser: {
          id: row.other_user_id,
          name: row.other_user_name
        },
        lastMessage: {
          sender_id: row.sender_id,
          receiver_id: row.receiver_id,
          message: row.message,
          created_at: row.created_at
        }
      }))
    });

  } catch (error) {
    console.error('Error fetching recent conversations:', error);
    res.status(500).json({ error: 'Failed to fetch recent conversations' });
  }
});

// DELETE /api/messages/:messageId - Delete a message
router.delete('/:messageId', verifyAccessToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const messageId = parseInt(req.params.messageId);

    if (!messageId || isNaN(messageId)) {
      return res.status(400).json({ error: 'Valid message ID is required' });
    }

    // Check if user is the sender of the message
    const messageCheck = await db.query(
      'SELECT id, sender_id FROM messages WHERE id = $1',
      [messageId]
    );

    if (messageCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (messageCheck.rows[0].sender_id !== currentUserId) {
      return res.status(403).json({ error: 'You can only delete your own messages' });
    }

    // Delete the message
    await db.query('DELETE FROM messages WHERE id = $1', [messageId]);

    res.json({ message: 'Message deleted successfully' });

  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

module.exports = router;
