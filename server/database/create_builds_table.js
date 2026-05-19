const pool = require('../config/db');

const createTableQuery = `
  CREATE TABLE IF NOT EXISTS user_builds (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    cpu VARCHAR(255) DEFAULT NULL,
    ram VARCHAR(255) DEFAULT NULL,
    gpu VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

async function migrate() {
  try {
    await pool.query(createTableQuery);
    console.log("✅ user_builds table created successfully or already exists");
    process.exit(0);
  } catch (err) {
    console.error("❌ Migration failed:", err);
    process.exit(1);
  }
}

migrate();
