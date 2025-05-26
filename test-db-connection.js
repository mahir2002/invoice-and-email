const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: 'password',
      database: 'autoflow'
    });

    console.log('Connected to database!');
    
    const [rows] = await connection.execute('SELECT 1');
    console.log('Query result:', rows);
    
    await connection.end();
  } catch (error) {
    console.error('Connection error:', error);
  }
}

testConnection(); 