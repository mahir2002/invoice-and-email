import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    RESEND_API_KEY_EXISTS: !!process.env.RESEND_API_KEY,
    RESEND_API_KEY_LENGTH: process.env.RESEND_API_KEY?.length || 0,
    EMAIL_FROM: process.env.EMAIL_FROM || 'not set',
    NODE_ENV: process.env.NODE_ENV,
  });
} 