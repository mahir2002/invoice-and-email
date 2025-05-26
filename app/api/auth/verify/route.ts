import { NextRequest, NextResponse } from 'next/server';
import { verifyEmail, verifyEmailCode } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { success: false, message: 'Email and verification code are required' },
        { status: 400 }
      );
    }

    // First check the verification code
    const verificationResult = verifyEmailCode(email, code);
    if (!verificationResult.success) {
      return NextResponse.json(
        { success: false, message: verificationResult.reason },
        { status: 400 }
      );
    }

    // If code is valid, proceed with email verification
    const result = await verifyEmail(email, code);

    if ('error' in result) {
      return NextResponse.json(
        { success: false, message: result.error },
        { status: 400 }
      );
    }

    const { user, token } = result;

    // Create response with token in cookie
    const response = NextResponse.json({
      success: true,
      message: 'Email verified successfully',
      user
    });

    // Set secure cookie
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return response;
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
} 