const pool = require("./config/db");

async function verifyPaymentSetup() {
  try {
    console.log("🔍 Checking payment_info table structure...\n");

    // Check if table exists and show structure
    const tableStructure = await pool.query(`
      SELECT column_name, data_type, column_default, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'payment_info'
      ORDER BY ordinal_position
    `);

    console.log("📋 Payment Info Table Structure:");
    console.table(tableStructure.rows);

    // Check for sample data
    const sampleData = await pool.query(`
      SELECT * FROM payment_info LIMIT 5
    `);

    console.log("\n💾 Recent Payments:");
    if (sampleData.rows.length === 0) {
      console.log("   ⚠️  No payments found yet");
    } else {
      console.table(sampleData.rows);
    }

    // Check users table
    const userCount = await pool.query(`
      SELECT COUNT(*) as total_users FROM users
    `);

    console.log("\n👥 User Statistics:");
    console.log(`   Total users: ${userCount.rows[0].total_users}`);

    const premiumCount = await pool.query(`
      SELECT COUNT(*) as premium_users FROM users WHERE is_premium = true
    `);

    console.log(`   Premium users: ${premiumCount.rows[0].premium_users}`);

    console.log("\n✅ Setup verification complete!\n");
  } catch (error) {
    console.error("❌ Error checking payment setup:", error);
  } finally {
    pool.end();
    process.exit(0);
  }
}

verifyPaymentSetup();
