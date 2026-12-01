import { NextResponse } from 'next/server';

// Middleware runs BEFORE requests reach your pages/routes
// It's perfect for: auth checks, redirects, adding headers, logging

export function middleware(request) {
  const pathname = request.nextUrl.pathname;

  // ========================================
  // 1. AUTH CHECK: Middleware demo routes
  // ========================================
  if (pathname.startsWith('/middleware-demo/dashboard') || pathname.startsWith('/middleware-demo/admin')) {
    const token = request.cookies.get('demo-token')?.value;

    if (!token) {
      // No token? Redirect to login
      const loginUrl = new URL('/middleware-demo/login', request.url);
      loginUrl.searchParams.set('from', pathname);  // Remember where they came from
      return NextResponse.redirect(loginUrl);
    }

    // Parse token (simple format: "admin:user" or "user:user")
    const [role, username] = token.split(':');

    // Check admin-only route
    if (pathname.startsWith('/middleware-demo/admin') && role !== 'admin') {
      return NextResponse.redirect(new URL('/middleware-demo/unauthorized', request.url));
    }
  }

  // ========================================
  // 1b. AUTH CHECK: Authentication demo routes
  // ========================================
  if (pathname.startsWith('/auth-demo/dashboard') || pathname.startsWith('/auth-demo/admin')) {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      // No token? Redirect to login
      const loginUrl = new URL('/auth-demo/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Note: Role checking is done in the page itself, not middleware
    // Middleware is fast, so we only check token existence here
  }

  // ========================================
  // 2. REDIRECT: Old URLs to new ones
  // ========================================
  if (pathname === '/middleware-demo/old-page') {
    return NextResponse.redirect(new URL('/middleware-demo/new-page', request.url), 301);
  }

  // ========================================
  // 3. ADD HEADERS: Security and tracking
  // ========================================
  const response = NextResponse.next();

  // Add custom header for tracking
  response.headers.set('X-Middleware-Ran', 'true');
  response.headers.set('X-Request-Path', pathname);

  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');

  return response;
}

// Config: Which routes should trigger middleware?
export const config = {
  matcher: [
    // Middleware demo routes
    '/middleware-demo/dashboard/:path*',
    '/middleware-demo/admin/:path*',
    '/middleware-demo/old-page',
    // Authentication demo routes
    '/auth-demo/dashboard/:path*',
    '/auth-demo/admin/:path*',
  ],
};
