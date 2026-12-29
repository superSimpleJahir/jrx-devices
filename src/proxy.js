import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

// Must apply the same check as the dashboard layout. If the two disagree about
// a token, /login and /dashboard redirect to each other forever.
function isValidToken(token) {
  if (!token) return false;
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;
  const isTokenValid = isValidToken(token);

  let response;
  if (pathname.startsWith('/dashboard') && !isTokenValid) {
    // Redirect to login if token is missing, expired or has a bad signature
    response = NextResponse.redirect(new URL('/login', request.url));
  } else if (pathname === '/login' && isTokenValid) {
    // Already logged in, no need to show the login page
    response = NextResponse.redirect(new URL('/dashboard', request.url));
  } else {
    response = NextResponse.next();
  }

  // Drop a stale token so the browser stops sending it
  if (token && !isTokenValid) {
    response.cookies.delete('token');
  }

  return response;
}

// Specify matcher to intercept only dashboard and login paths
export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};
