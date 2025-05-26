import { NextRequest, NextResponse } from 'next/server';
import { register, clearRegistrationAttempts, extendVerificationCodeExpiry } from '@/lib/auth';

// Force Node.js runtime
export const runtime = 'nodejs';

// Helper function to check environment variables
function checkEnvironmentVariables() {
  const requiredVars = ['RESEND_API_KEY', 'EMAIL_FROM'];
  const missingVars = requiredVars.filter(key => !process.env[key]);
  
  if (missingVars.length > 0) {
    console.error('Missing required environment variables:', missingVars);
    console.error('Available environment variables:', Object.keys(process.env));
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('Starting registration process...');
    
    const { name, email, password } = await request.json();
    console.log('Registration request received for:', { name, email });

    // In development, clear any existing registration attempts
    if (process.env.NODE_ENV === 'development') {
      clearRegistrationAttempts(email);
    }

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    // Enhanced email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Prevent test/example domains
    if (email.toLowerCase().includes('example.com')) {
      return NextResponse.json(
        { success: false, message: 'Please use a real email address (example.com domains are not allowed)' },
        { status: 400 }
      );
    }

    // Password strength validation
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Log environment variables for debugging
    console.log('Environment check before registration:', {
      NODE_ENV: process.env.NODE_ENV,
      RESEND_API_KEY_EXISTS: !!process.env.RESEND_API_KEY,
      EMAIL_FROM: process.env.EMAIL_FROM
    });

    console.log('Attempting to register user...');
    const result = await register({ name, email, password });
    console.log('Registration result:', JSON.stringify(result, null, 2));

    if ('error' in result) {
      console.error('Registration error:', result.error);
      return NextResponse.json(
        { success: false, message: result.error },
        { status: 409 }
      );
    }

    // If verification is required, return early with verification required status
    if (result.requiresVerification) {
      // In development, extend verification code expiry
      if (process.env.NODE_ENV === 'development') {
        extendVerificationCodeExpiry(email);
      }

      return NextResponse.json({
        success: true,
        requiresVerification: true,
        message: 'Please check your email for verification code'
      });
    }

    const { user, token } = result;

    // Create response with token in cookie
    const response = NextResponse.json({
      success: true,
      message: 'Registration successful',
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
    console.error('Registration error:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
} 