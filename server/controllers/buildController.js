const pool = require("../config/db");

// Save a new build for the user
const saveBuild = async (req, res) => {
  try {
    const { cpu, ram, gpu } = req.body;
    const userId = req.user.id; // populated by verifyAccessToken middleware

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: User ID not found" });
    }

    const query = `
      INSERT INTO user_builds (user_id, cpu, ram, gpu)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const result = await pool.query(query, [
      userId,
      cpu || null,
      ram || null,
      gpu || null,
    ]);

    return res.status(201).json({
      success: true,
      message: "Build saved successfully!",
      build: result.rows[0],
    });
  } catch (error) {
    console.error("Error saving build:", error);
    return res.status(500).json({ error: "Failed to save build" });
  }
};

// Retrieve build history for the authenticated user
const getUserBuilds = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: User ID not found" });
    }

    const query = `
      SELECT id, cpu, ram, gpu, created_at
      FROM user_builds
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [userId]);

    return res.status(200).json({
      success: true,
      builds: result.rows,
    });
  } catch (error) {
    console.error("Error fetching builds:", error);
    return res.status(500).json({ error: "Failed to fetch build history" });
  }
};

module.exports = {
  saveBuild,
  getUserBuilds,
};
