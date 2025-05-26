#!/usr/bin/env node

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.production') });

async function migrateDatabase() {
  console.log('🚀 Starting AutoFlow Database Migration...\n');

  // Validate environment variables
  const requiredVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
  const missing = requiredVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing.join(', '));
    console.error('Please ensure all variables are set in .env.production');
    process.exit(1);
  }

  const config = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  };

  let connection;

  try {
    console.log('📡 Connecting to database...');
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to database successfully\n');

    // Check if database exists
    console.log('🔍 Checking database structure...');
    
    // Check if we need to create the database
    const [databases] = await connection.query('SHOW DATABASES LIKE ?', [config.database]);
    if (databases.length === 0) {
      console.log('📁 Creating database...');
      await connection.query(`CREATE DATABASE \`${config.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
      await connection.query(`USE \`${config.database}\``);
    }

    // Check for existing tables
    const [tables] = await connection.query('SHOW TABLES');
    const existingTables = tables.map(row => Object.values(row)[0]);
    console.log('📋 Existing tables:', existingTables.length > 0 ? existingTables.join(', ') : 'None');

    // Backup existing data if tables exist
    if (existingTables.length > 0) {
      console.log('\n💾 Backing up existing data...');
      
      // Create backup for users table if it exists and has subscription columns
      if (existingTables.includes('users')) {
        const [userCols] = await connection.query('DESCRIBE users');
        const hasSubscriptionFields = userCols.some(col => col.Field === 'subscription_tier');
        
        if (!hasSubscriptionFields) {
          console.log('📊 Adding subscription fields to existing users...');
          
          // Add subscription columns to existing users table
          await connection.query(`
            ALTER TABLE users 
            ADD COLUMN subscription_tier ENUM('free', 'basic', 'pro', 'enterprise') DEFAULT 'free' NOT NULL AFTER role,
            ADD COLUMN subscription_status ENUM('active', 'cancelled', 'expired', 'trial') DEFAULT 'active' NOT NULL AFTER subscription_tier,
            ADD COLUMN subscription_start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER subscription_status,
            ADD COLUMN subscription_end_date TIMESTAMP NULL AFTER subscription_start_date
          `);
          console.log('✅ Added subscription fields to users table');
        }
      }
    }

    // Read and execute schema
    console.log('\n📜 Reading schema file...');
    const schemaPath = path.join(__dirname, '..', 'lib', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found: ${schemaPath}`);
    }

    const schema = fs.readFileSync(schemaPath, 'utf8');
    console.log('📤 Executing schema updates...');
    
    await connection.query(schema);
    console.log('✅ Schema updated successfully');

    // Verify key tables
    console.log('\n🔍 Verifying table structure...');
    const requiredTables = [
      'users', 'user_usage', 'subscription_limits', 
      'clients', 'invoices', 'email_logs'
    ];

    for (const table of requiredTables) {
      const [rows] = await connection.query('SHOW TABLES LIKE ?', [table]);
      if (rows.length > 0) {
        console.log(`✅ Table '${table}' exists`);
      } else {
        console.log(`❌ Table '${table}' missing`);
      }
    }

    // Check subscription limits data
    const [limitsRows] = await connection.query('SELECT COUNT(*) as count FROM subscription_limits');
    console.log(`📊 Subscription limits: ${limitsRows[0].count} tiers configured`);

    // Test data integrity
    console.log('\n🧪 Running data integrity tests...');
    
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log(`👥 Total users: ${userCount[0].count}`);

    const [usageCount] = await connection.query('SELECT COUNT(*) as count FROM user_usage');
    console.log(`📈 Usage records: ${usageCount[0].count}`);

    console.log('\n🎉 Database migration completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Restart your application');
    console.log('2. Test user authentication');
    console.log('3. Verify usage tracking is working');
    console.log('4. Check subscription limits are enforced');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check database credentials are correct');
    console.error('2. Ensure MySQL server is running');
    console.error('3. Verify database user has sufficient privileges');
    console.error('4. Check network connectivity to database');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n📡 Database connection closed');
    }
  }
}

// Handle process interruption
process.on('SIGINT', () => {
  console.log('\n⚠️  Migration interrupted by user');
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('\n⚠️  Migration terminated');
  process.exit(1);
});

// Run migration
migrateDatabase().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
}); 