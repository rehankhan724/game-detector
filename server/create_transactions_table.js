const pool = require('./config/db');

const createTransactionsTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS transactions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      razorpay_order_id VARCHAR(255) UNIQUE,
      razorpay_payment_id VARCHAR(255),
      razorpay_signature VARCHAR(255),
      amount INTEGER NOT NULL,
      currency VARCHAR(10) DEFAULT 'INR',
      status VARCHAR(50) DEFAULT 'created',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    await pool.query(query);
    console.log('✅ Transactions table created successfully');
  } catch (error) {
    console.error('❌ Error creating transactions table:', error);
  } finally {
    pool.end();
  }
};

createTransactionsTable();
