import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    env: {
      DB_HOST: process.env.DB_HOST,
      DB_PORT: process.env.DB_PORT,
      DB_USER: process.env.DB_USER,
      DB_NAME: process.env.DB_NAME,
      // Not showing DB_PASSWORD for security
    }
  })
} 