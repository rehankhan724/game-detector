const fs = require('fs');
const path = require('path');
const pool = require('./config/db');

async function runMigration() {
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'database', 'migrate_to_uuid.sql'), 'utf8');
        console.log('Running migration to UUIDs...');
        await pool.query(sql);
        console.log('✅ Migration successful!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        pool.end();
    }
}

runMigration();
