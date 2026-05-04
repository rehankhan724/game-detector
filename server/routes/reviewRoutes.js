const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyAccessToken } = require('../middleware/authMiddleware');

// POST /api/reviews - Create a review
router.post('/', verifyAccessToken, async (req, res) => {
  try {
    const { game_id, rating, review_text } = req.body;
    const user_id = req.user.id;

    // Validation
    if (!game_id || !rating) {
      return res.status(400).json({ error: 'Game ID and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if game exists
    const gameCheck = await db.query('SELECT id FROM games WHERE id = $1', [game_id]);
    if (gameCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Check if user already reviewed this game
    const existingReview = await db.query(
      'SELECT id FROM reviews WHERE user_id = $1 AND game_id = $2',
      [user_id, game_id]
    );

    if (existingReview.rows.length > 0) {
      return res.status(400).json({ error: 'You have already reviewed this game' });
    }

    // Create the review
    const result = await db.query(
      'INSERT INTO reviews (user_id, game_id, rating, review_text) VALUES ($1, $2, $3, $4) RETURNING *',
      [user_id, game_id, rating, review_text || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
});

// GET /api/reviews/average/:gameId - Get average rating and total reviews
router.get('/average/:gameId', async (req, res) => {
  try {
    const { gameId } = req.params;

    // Check if game exists
    const gameCheck = await db.query('SELECT id FROM games WHERE id = $1', [gameId]);
    if (gameCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Get average rating and total reviews
    const result = await db.query(`
      SELECT 
        AVG(rating) as average_rating,
        COUNT(*) as total_reviews
      FROM reviews
      WHERE game_id = $1
    `, [gameId]);

    const averageRating = parseFloat(result.rows[0].average_rating) || 0;
    const totalReviews = parseInt(result.rows[0].total_reviews) || 0;

    res.json({
      average_rating: averageRating.toFixed(1),
      total_reviews: totalReviews
    });
  } catch (error) {
    console.error('Error fetching average rating:', error);
    res.status(500).json({ error: 'Failed to fetch average rating' });
  }
});

// GET /api/reviews/:gameId - Get all reviews for a game
router.get('/:gameId', async (req, res) => {
  try {
    const { gameId } = req.params;

    // Get reviews with user names
    const result = await db.query(`
      SELECT 
        r.id,
        r.rating,
        r.review_text,
        r.created_at,
        u.name as user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.game_id = $1
      ORDER BY r.created_at DESC
    `, [gameId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

module.exports = router;
