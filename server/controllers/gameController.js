const db = require('../config/db');

// Create a new game
const createGame = async (req, res) => {
  try {
    const { title, min_ram, min_gpu } = req.body;
    const imageUrl = req.files && req.files['coverImage'] ? req.files['coverImage'][0].path : null;
    const logoUrl = req.files && req.files['logoImage'] ? req.files['logoImage'][0].path : null;

    // Validate required fields
    if (!title || !min_ram || !min_gpu) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Title, minimum RAM, and minimum GPU are required'
      });
    }

    // Validate image was uploaded
    if (!imageUrl) {
      return res.status(400).json({
        error: 'No image uploaded',
        message: 'A cover image is required'
      });
    }

    // Insert game into database
    const query = `
      INSERT INTO games (title, min_ram, min_gpu, image_url, logo_url, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING id, title, min_ram, min_gpu, image_url, logo_url, created_at, updated_at
    `;

    const values = [title, min_ram, min_gpu, imageUrl, logoUrl];
    const result = await db.query(query, values);

    // Return the newly created game
    res.status(201).json({
      success: true,
      message: 'Game created successfully',
      game: result.rows[0]
    });

  } catch (error) {
    console.error('Error creating game:', error);
    res.status(500).json({
      error: 'Failed to create game',
      message: error.message
    });
  }
};

// Get all games
const getAllGames = async (req, res) => {
  try {
    const query = `
      SELECT id, title, min_ram, min_gpu, image_url, logo_url, created_at, updated_at
      FROM games
      ORDER BY created_at DESC
    `;
    
    const result = await db.query(query);
    
    res.status(200).json({
      success: true,
      games: result.rows
    });

  } catch (error) {
    console.error('Error fetching games:', error);
    res.status(500).json({
      error: 'Failed to fetch games',
      message: error.message
    });
  }
};

// Get a single game by ID
const getGameById = async (req, res) => {
  try {
    const gameId = req.params.id;
    
    if (!gameId) {
      return res.status(400).json({
        error: 'Invalid game ID',
        message: 'Game ID must be a valid number'
      });
    }

    const query = `
      SELECT id, title, min_ram, min_gpu, image_url, logo_url, created_at, updated_at
      FROM games
      WHERE id = $1
    `;
    
    const result = await db.query(query, gameId);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Game not found',
        message: 'No game found with the given ID'
      });
    }
    
    res.status(200).json({
      success: true,
      game: result.rows[0]
    });

  } catch (error) {
    console.error('Error fetching game:', error);
    res.status(500).json({
      error: 'Failed to fetch game',
      message: error.message
    });
  }
};

// Update a game
const updateGame = async (req, res) => {
  try {
    const gameId = req.params.id;
    const { title, min_ram, min_gpu } = req.body;
    const imageUrl = req.files && req.files['coverImage'] ? req.files['coverImage'][0].path : null;
    const logoUrl = req.files && req.files['logoImage'] ? req.files['logoImage'][0].path : null;

    if (!gameId) {
      return res.status(400).json({
        error: 'Invalid game ID',
        message: 'Game ID must be a valid number'
      });
    }

    // Check if game exists
    const checkQuery = 'SELECT id FROM games WHERE id = $1';
    const checkResult = await db.query(checkQuery, gameId);
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Game not found',
        message: 'No game found with the given ID'
      });
    }

    // Build update query dynamically
    let updateFields = [];
    let values = [];
    let paramCount = 1;

    if (title) {
      updateFields.push(`title = $${paramCount++}`);
      values.push(title);
    }
    if (min_ram) {
      updateFields.push(`min_ram = $${paramCount++}`);
      values.push(min_ram);
    }
    if (min_gpu) {
      updateFields.push(`min_gpu = $${paramCount++}`);
      values.push(min_gpu);
    }
    if (imageUrl) {
      updateFields.push(`image_url = $${paramCount++}`);
      values.push(imageUrl);
    }
    if (logoUrl) {
      updateFields.push(`logo_url = $${paramCount++}`);
      values.push(logoUrl);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        error: 'No fields to update',
        message: 'At least one field must be provided for update'
      });
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(gameId);

    const query = `
      UPDATE games
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, title, min_ram, min_gpu, image_url, logo_url, created_at, updated_at
    `;

    const result = await db.query(query, values);

    res.status(200).json({
      success: true,
      message: 'Game updated successfully',
      game: result.rows[0]
    });

  } catch (error) {
    console.error('Error updating game:', error);
    res.status(500).json({
      error: 'Failed to update game',
      message: error.message
    });
  }
};

// Delete a game
const deleteGame = async (req, res) => {
  try {
    const gameId = req.params.id;
    
    if (!gameId) {
      return res.status(400).json({
        error: 'Invalid game ID',
        message: 'Game ID must be a valid number'
      });
    }

    // Check if game exists
    const checkQuery = 'SELECT id FROM games WHERE id = $1';
    const checkResult = await db.query(checkQuery, gameId);
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Game not found',
        message: 'No game found with the given ID'
      });
    }

    // Delete game
    const deleteQuery = 'DELETE FROM games WHERE id = $1 RETURNING id';
    await db.query(deleteQuery, gameId);

    res.status(200).json({
      success: true,
      message: 'Game deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting game:', error);
    res.status(500).json({
      error: 'Failed to delete game',
      message: error.message
    });
  }
};

module.exports = {
  createGame,
  getAllGames,
  getGameById,
  updateGame,
  deleteGame
};
