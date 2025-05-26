import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    resendApiKey: process.env.RESEND_API_KEY ? 'Present (length: ' + process.env.RESEND_API_KEY.length + ')' : 'Missing',
    emailFrom: process.env.EMAIL_FROM || 'Missing',
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL || 'Missing'
  });
} 