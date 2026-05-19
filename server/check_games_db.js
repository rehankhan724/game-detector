require('dotenv').config();
const db = require('./config/db');

async function checkGamesForCloudinaryUrls() {
  try {
    console.log('Checking games table for Cloudinary URLs...');
    
    const result = await db.query(`
      SELECT id, title, image_url, created_at 
      FROM games 
      WHERE image_url IS NOT NULL 
      ORDER BY created_at DESC 
      LIMIT 5
    `);
    
    if (result.rows.length === 0) {
      console.log('❌ No games found with Cloudinary URLs');
    } else {
      console.log(`✅ Found ${result.rows.length} games with images:`);
      result.rows.forEach(game => {
        console.log(`- ${game.title}: ${game.image_url}`);
      });
    }
    
    await db.end();
  } catch (error) {
    console.error('❌ Error checking games:', error.message);
  }
}

checkGamesForCloudinaryUrls();
