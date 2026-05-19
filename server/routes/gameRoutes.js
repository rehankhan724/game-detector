const express = require('express');
const router = express.Router();
const { verifyAccessToken } = require('../middleware/authMiddleware');
const gameUpload = require('../middleware/gameUpload');
const gameController = require('../controllers/gameController');

// GET /api/games - Get all games
router.get('/', gameController.getAllGames);

// GET /api/games/:id - Get single game details
router.get('/:id', gameController.getGameById);

// POST /api/games - Create a new game (with image upload)
router.post('/', verifyAccessToken, gameUpload, gameController.createGame);

// PUT /api/games/:id - Update a game
router.put('/:id', verifyAccessToken, gameUpload, gameController.updateGame);

// DELETE /api/games/:id - Delete a game
router.delete('/:id', verifyAccessToken, gameController.deleteGame);

module.exports = router;
