#!/usr/bin/env node

const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.production') });

async function checkDatabaseHealth() {
  console.log('🔍 AutoFlow Database Health Check\n');

  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'autoflow',
    timeout: 5000
  };

  let connection;
  let allTestsPassed = true;

  try {
    // Test 1: Database Connection
    console.log('1️⃣ Testing database connection...');
    connection = await mysql.createConnection(config);
    console.log('✅ Database connection successful');

    // Test 2: Basic Query
    console.log('\n2️⃣ Testing basic query...');
    const [result] = await connection.query('SELECT 1 as test');
    if (result[0].test === 1) {
      console.log('✅ Basic query successful');
    } else {
      console.log('❌ Basic query failed');
      allTestsPassed = false;
    }

    // Test 3: Check Required Tables
    console.log('\n3️⃣ Checking required tables...');
    const requiredTables = [
      'users', 'user_usage', 'subscription_limits', 
      'clients', 'invoices', 'invoice_items',
      'email_templates', 'email_logs', 'payment_transactions'
    ];

    for (const table of requiredTables) {
      const [rows] = await connection.query('SHOW TABLES LIKE ?', [table]);
      if (rows.length > 0) {
        console.log(`  ✅ Table '${table}' exists`);
      } else {
        console.log(`  ❌ Table '${table}' missing`);
        allTestsPassed = false;
      }
    }

    // Test 4: Check Subscription Data
    console.log('\n4️⃣ Checking subscription configuration...');
    const [subLimits] = await connection.query('SELECT COUNT(*) as count FROM subscription_limits');
    if (subLimits[0].count >= 4) {
      console.log(`✅ Subscription limits configured (${subLimits[0].count} tiers)`);
    } else {
      console.log(`❌ Insufficient subscription tiers (${subLimits[0].count}/4)`);
      allTestsPassed = false;
    }

    // Test 5: Check User Table Structure
    console.log('\n5️⃣ Checking user table structure...');
    const [userCols] = await connection.query('DESCRIBE users');
    const requiredColumns = ['subscription_tier', 'subscription_status'];
    
    for (const col of requiredColumns) {
      if (userCols.some(c => c.Field === col)) {
        console.log(`  ✅ Column '${col}' exists`);
      } else {
        console.log(`  ❌ Column '${col}' missing`);
        allTestsPassed = false;
      }
    }

    // Test 6: Test Usage Tracking Functions
    console.log('\n6️⃣ Testing usage tracking functionality...');
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      await connection.query(`
        INSERT INTO user_usage (user_id, month_year, invoices_created, clients_added, emails_sent, ai_assistant_requests)
        VALUES (-999, ?, 0, 0, 0, 0)
        ON DUPLICATE KEY UPDATE last_updated = CURRENT_TIMESTAMP
      `, [currentMonth]);
      
      const [usageTest] = await connection.query('SELECT * FROM user_usage WHERE user_id = -999');
      if (usageTest.length > 0) {
        console.log('✅ Usage tracking insert/update works');
        
        // Clean up test data
        await connection.query('DELETE FROM user_usage WHERE user_id = -999');
      } else {
        console.log('❌ Usage tracking insert failed');
        allTestsPassed = false;
      }
    } catch (error) {
      console.log('❌ Usage tracking test failed:', error.message);
      allTestsPassed = false;
    }

    // Test 7: Performance Check
    console.log('\n7️⃣ Testing query performance...');
    const startTime = Date.now();
    await connection.query(`
      SELECT u.name, u.subscription_tier, COUNT(i.id) as invoice_count
      FROM users u
      LEFT JOIN invoices i ON u.id = i.created_by
      GROUP BY u.id
      LIMIT 10
    `);
    const queryTime = Date.now() - startTime;
    
    if (queryTime < 1000) {
      console.log(`✅ Query performance good (${queryTime}ms)`);
    } else {
      console.log(`⚠️  Query performance slow (${queryTime}ms)`);
    }

    // Test 8: Check Indexes
    console.log('\n8️⃣ Checking database indexes...');
    const [indexes] = await connection.query(`
      SELECT TABLE_NAME, INDEX_NAME 
      FROM information_schema.statistics 
      WHERE TABLE_SCHEMA = ? 
      AND INDEX_NAME != 'PRIMARY'
    `, [config.database]);
    
    if (indexes.length > 0) {
      console.log(`✅ Database indexes found (${indexes.length} total)`);
    } else {
      console.log('⚠️  No additional indexes found (consider adding for performance)');
    }

    // Final Results
    console.log('\n' + '='.repeat(50));
    if (allTestsPassed) {
      console.log('🎉 ALL HEALTH CHECKS PASSED!');
      console.log('✅ Database is ready for production');
      process.exit(0);
    } else {
      console.log('❌ SOME HEALTH CHECKS FAILED!');
      console.log('🔧 Please fix the issues above before deploying');
      process.exit(1);
    }

  } catch (error) {
    console.error('\n💥 Health check failed with error:', error.message);
    console.error('\n🔧 Common solutions:');
    console.error('1. Check database credentials in .env.production');
    console.error('2. Ensure MySQL server is running');
    console.error('3. Run: npm run db:migrate');
    console.error('4. Check network connectivity to database');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run health check
checkDatabaseHealth().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
}); 