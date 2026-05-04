const fs = require('fs');
const path = require('path');
const db = require('./config/db');

async function setupDatabase() {
  try {
    console.log('Setting up review system database...');
    
    // Read and execute schema
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('Creating tables...');
    await db.query(schema);
    console.log('Tables created successfully!');
    
    // Read and execute seed data
    const seedPath = path.join(__dirname, 'database', 'seed.sql');
    const seed = fs.readFileSync(seedPath, 'utf8');
    
    console.log('Seeding games data...');
    await db.query(seed);
    console.log('Games seeded successfully!');
    
    // Verify the setup
    const result = await db.query('SELECT COUNT(*) as count FROM games');
    console.log(`Total games in database: ${result.rows[0].count}`);
    
    const games = await db.query('SELECT id, name FROM games ORDER BY id');
    console.log('Games:');
    games.rows.forEach(game => {
      console.log(`  ${game.id}: ${game.name}`);
    });
    
    console.log('Database setup completed successfully!');
    
  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  } finally {
    await db.end();
  }
}

setupDatabase();
