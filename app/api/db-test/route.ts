import { NextResponse } from 'next/server'
import mysql from 'mysql2/promise'

export async function GET() {
  try {
    // Log environment variables (excluding sensitive data)
    const config = {
      host: process.env.MYSQL_HOST,
      port: process.env.DB_PORT,
      user: process.env.MYSQL_USER,
      database: process.env.MYSQL_DATABASE,
    }
    console.log('Database config:', config)

    // Try direct connection
    const connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'password',
      database: process.env.MYSQL_DATABASE || 'autoflow'
    })

    // Test query
    const [result] = await connection.execute('SELECT 1 as test')
    await connection.end()

    return NextResponse.json({ 
      status: 'connected', 
      message: 'Database is connected',
      config,
      result 
    })
  } catch (error) {
    console.error('Database test error:', error)
    return NextResponse.json(
      { 
        status: 'error', 
        message: 'Database connection error', 
        error: String(error),
        config: {
          host: process.env.MYSQL_HOST,
          port: process.env.DB_PORT,
          user: process.env.MYSQL_USER,
          database: process.env.MYSQL_DATABASE,
        }
      },
      { status: 500 }
    )
  }
} 