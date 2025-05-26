import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, generateSubAppToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const authToken = cookieStore.get('auth_token');

    if (!authToken) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      );
    }

    const user = verifyToken(authToken.value);

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    // Generate token for AutoFlow
    const autoflowToken = generateSubAppToken(user, 'autoflow');

    // AutoFlow URL - adjust this to your AutoFlow deployment URL
    const autoflowUrl = process.env.AUTOFLOW_URL || 'http://localhost:3003';
    const redirectUrl = `${autoflowUrl}?token=${autoflowToken}`;

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error('AutoFlow redirect error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
} 