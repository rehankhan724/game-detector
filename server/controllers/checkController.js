const checkModel = require('../models/checkModel');
const { evaluateGameCompatibility } = require('../utils/gemini');

// Helper function to parse RAM/GPU strings to integers
const parseRamToInteger = (ramString) => {
  if (!ramString) return 0;
  // Extract number from strings like "16 GB", "16GB", "16GB DDR4", etc.
  const cleanRam = String(ramString).replace(/\D/g, '');
  const parsedRam = parseInt(cleanRam, 10);
  return isNaN(parsedRam) ? 0 : parsedRam;
};

const checkGame = async (req, res) => {
  try {
    const userId = req.user.id;
    const { processor, ram, gpu, storage, game_name } = req.body;

    if (!processor || !ram || !gpu || !storage || !game_name) {
      return res.status(400).json({ error: 'Please provide all specifications and game name' });
    }

    if (game_name.trim().length < 3) {
      return res.status(400).json({ error: 'Invalid game name, please enter a real game' });
    }

    // Parse RAM to integer for database storage
    const parsedRam = parseRamToInteger(ram);
    if (parsedRam === 0) {
      return res.status(400).json({ error: 'Invalid RAM format. Please use format like "16 GB" or "16GB"' });
    }

    // Call Gemini API
    const aiResponse = await evaluateGameCompatibility({
      processor,
      ram,
      gpu,
      storage,
      game_name
    });

    const { result, fps, settings, reason } = aiResponse;

    // Save to PostgreSQL
    const savedCheck = await checkModel.createCheck(
      userId,
      processor,
      parsedRam, // Use parsed integer instead of string
      gpu,
      storage,
      game_name,
      result,
      fps || 'N/A',
      settings || 'N/A',
      reason
    );

    res.json({
      result: savedCheck.result,
      fps: savedCheck.fps,
      settings: savedCheck.settings,
      reason: savedCheck.ai_response,
      check: savedCheck
    });

  } catch (error) {
    console.error('Check game error:', error);
    res.status(500).json({ error: 'Failed to evaluate game compatibility' });
  }
};

const getHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await checkModel.getRecentChecksByUser(userId);
    res.json(history);
  } catch (error) {
    console.error('History fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
};

module.exports = {
  checkGame,
  getHistory
};
