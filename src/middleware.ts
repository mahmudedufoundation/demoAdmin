import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isPublicRoute = path === '/login' || path.startsWith('/api') || path.startsWith('/_next') || path === '/favicon.ico';

  // Extract the session cookie
  const sessionToken = req.cookies.get('admin_session')?.value;

  // Validate session
  let parsedSession = null;
  if (sessionToken) {
    parsedSession = await decrypt(sessionToken);
  }

  // If user is not logged in and tries to access a protected route
  if (!parsedSession && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // If user is logged in and tries to access login page
  if (parsedSession && path === '/login') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  // Clone headers and inject session data so layouts/pages can read it
  const requestHeaders = new Headers(req.headers);
  if (parsedSession) {
    requestHeaders.set('x-user-id', parsedSession.id as string);
    requestHeaders.set('x-user-email', parsedSession.email as string);
    requestHeaders.set('x-user-role', parsedSession.role as string);
    requestHeaders.set('x-user-name', parsedSession.name as string);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
