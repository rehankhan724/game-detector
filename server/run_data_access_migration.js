/**
 * Migration Script: Add data_access_requests table and role column
 *
 * Run this script with: node server/run_data_access_migration.js
 *
 * This will:
 * 1. Add the 'role' column to the users table if it doesn't exist
 * 2. Migrate existing admin users to have the 'admin' role
 * 3. Create the data_access_requests table for privacy consent
 */

require("dotenv").config();
const pool = require("./config/db");
const fs = require("fs");
const path = require("path");

const runMigration = async () => {
  const client = await pool.connect();

  try {
    console.log("🚀 Starting data access migration...");

    // Read the SQL migration file
    const migrationPath = path.join(
      __dirname,
      "../database/create_data_access_requests_table.sql",
    );
    const migrationSQL = fs.readFileSync(migrationPath, "utf8");

    // Execute the migration
    await client.query(migrationSQL);

    console.log("✅ Migration completed successfully!");
    console.log("");
    console.log("📋 Summary:");
    console.log("   - Added 'role' column to users table (default: 'user')");
    console.log(
      "   - Migrated existing admins to 'admin' role based on is_admin flag",
    );
    console.log("   - Created 'data_access_requests' table");
    console.log("   - Added indexes for performance");
    console.log("   - Added trigger for auto-updating updated_at");
    console.log("");
    console.log("🔧 Next steps:");
    console.log(
      "   1. Manually set superadmin role: UPDATE users SET role = 'superadmin' WHERE email = 'your-email@example.com'",
    );
    console.log("   2. Restart your server to apply changes");
  } catch (error) {
    console.error("❌ Migration failed:", error.message);
    throw error;
  } finally {
    client.release();
    pool.end();
  }
};

runMigration()
  .then(() => {
    console.log("🎉 Done!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Error:", error);
    process.exit(1);
  });
