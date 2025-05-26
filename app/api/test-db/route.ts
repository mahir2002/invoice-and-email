import { NextResponse } from 'next/server'
import { healthCheck } from '@/lib/db'

export async function GET() {
  try {
    // Log environment variables (excluding sensitive data)
    console.log('Database config:', {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      database: process.env.DB_NAME,
      // Don't log password
    })

    const isHealthy = await healthCheck()
    
    if (isHealthy) {
      return NextResponse.json({ status: 'connected', message: 'Database is connected' })
    } else {
      return NextResponse.json(
        { status: 'error', message: 'Database connection failed' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Database test error:', error)
    return NextResponse.json(
      { 
        status: 'error', 
        message: 'Database connection error', 
        error: String(error),
        config: {
          host: process.env.DB_HOST,
          port: process.env.DB_PORT,
          user: process.env.DB_USER,
          database: process.env.DB_NAME,
        }
      },
      { status: 500 }
    )
  }
} 