import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Middleware - Route Protection
 * Protects all admin routes except /admin login page
 * Checks for authentication cookies before allowing access
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Public routes that don't require authentication
  const publicRoutes = ['/', '/admin']
  const isPublicRoute = publicRoutes.some(route => pathname === route)
  
  // If accessing a public route, allow access
  if (isPublicRoute) {
    const response = NextResponse.next()
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('X-XSS-Protection', '1; mode=block')
    return response
  }
  
  // For protected routes, check authentication
  // Check for accessToken or refreshToken cookies (set by backend)
  const accessToken = request.cookies.get('accessToken')
  const refreshToken = request.cookies.get('refreshToken')
  
  // If no tokens found, redirect to root (login page)
  if (!accessToken && !refreshToken) {
    const loginUrl = new URL('/', request.url)
    loginUrl.searchParams.set('redirect', pathname) // Save intended destination
    return NextResponse.redirect(loginUrl)
  }
  
  // User has tokens, allow access
  const response = NextResponse.next()
  
  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes (handled separately)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

