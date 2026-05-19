const pool = require('./config/db');

const addPremiumColumn = async () => {
  const query = `
    ALTER TABLE users ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT false;
  `;

  try {
    await pool.query(query);
    console.log('✅ Column is_premium added to users table');
  } catch (error) {
    console.error('❌ Error updating users table:', error);
  } finally {
    pool.end();
  }
};

addPremiumColumn();
