import { NextResponse } from 'next/server';

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  let isTokenValid = false;
  if (token) {
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        // Base64 decode payload to check token expiration safely on Next.js Edge Runtime
        const payload = JSON.parse(atob(parts[1]));
        const now = Math.floor(Date.now() / 1000);
        
        if (payload.exp && payload.exp > now) {
          isTokenValid = true;
        }
      }
    } catch (e) {
      isTokenValid = false;
    }
  }

  // Route Guard for Dashboard
  if (pathname.startsWith('/dashboard')) {
    if (!isTokenValid) {
      const loginUrl = new URL('/login', request.url);
      // Redirect to login if token is missing or expired
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect to dashboard if logged in and trying to view login page
  if (pathname === '/login') {
    if (isTokenValid) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

// Specify matcher to intercept only dashboard and login paths
export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};
