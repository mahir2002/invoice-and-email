import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth'

export default function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  // Check if there's a token in the URL parameters (from main website)
  const url = new URL(request.url)
  const tokenParam = url.searchParams.get('token')
  
  if (tokenParam) {
    // Store the token in a cookie for subsequent requests
    response.cookies.set('auth_token', tokenParam, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 // 24 hours
    })
    
    // Remove the token from URL and redirect to clean URL
    url.searchParams.delete('token')
    return NextResponse.redirect(url)
  }

  // Check if this is an admin route
  if (url.pathname.startsWith('/admin')) {
    const authToken = request.cookies.get('auth_token')
    
    if (!authToken) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    const user = verifyToken(authToken.value)
    
    if (!user || user.role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
} 