const pool = require('./config/db');

async function fixGamesSchema() {
  try {
    console.log("Fixing games table schema...");
    
    // Rename 'name' to 'title' if it exists and 'title' doesn't exist
    await pool.query(`
      DO $$
      BEGIN
        IF EXISTS(SELECT * FROM information_schema.columns WHERE table_name='games' AND column_name='name') THEN
          ALTER TABLE games RENAME COLUMN name TO title;
        END IF;
      END $$;
    `);

    // Add missing columns
    await pool.query(`
      ALTER TABLE games 
      ADD COLUMN IF NOT EXISTS min_ram INTEGER,
      ADD COLUMN IF NOT EXISTS min_gpu VARCHAR(255),
      ADD COLUMN IF NOT EXISTS image_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS logo_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    `);

    console.log("Schema fixed successfully.");
  } catch (e) {
    console.error("Error fixing schema:", e);
  } finally {
    pool.end();
  }
}

fixGamesSchema();
