const pool = require('./config/db');

async function createPaymentInfoTable() {
    try {
        const query = `
        CREATE TABLE IF NOT EXISTS payment_info (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES users(id) ON DELETE CASCADE,
            is_payment BOOLEAN NOT NULL,
            payment_mode VARCHAR(50) NOT NULL,
            plan_name VARCHAR(50) NOT NULL,
            amount INTEGER NOT NULL,
            created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        `;
        console.log('Creating payment_info table...');
        await pool.query(query);
        console.log('✅ Table created successfully!');
    } catch (error) {
        console.error('❌ Table creation failed:', error);
    } finally {
        pool.end();
    }
}

createPaymentInfoTable();
