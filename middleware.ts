import { NextRequest, NextResponse } from 'next/server';

const AUTH_PAGES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/validate-email',
  '/resend-validation',
  '/email-validate',
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Redirect logged-in users away from auth pages
  if (AUTH_PAGES.some(p => pathname === p || pathname.startsWith(p + '/'))) {
    const accessToken = req.cookies.get('access_token')?.value;
    if (accessToken) {
      return NextResponse.redirect(new URL('/app/teams', req.url));
    }
    return NextResponse.next();
  }

  // All /api/auth/* routes are public (AllowAny) or have their own Next.js
  // route handlers — except password/change which requires IsAuthenticated.
  if (
    pathname.startsWith('/api/auth/') &&
    !pathname.startsWith('/api/auth/password/change/')
  ) {
    return NextResponse.next();
  }

  const accessToken = req.cookies.get('access_token')?.value;

  if (accessToken) {
    const headers = new Headers(req.headers);
    headers.set('Authorization', `Bearer ${accessToken}`);
    return NextResponse.next({ request: { headers } });
  }

  // No access_token cookie — return 401 so the axios interceptor can trigger
  // the refresh flow. Without this, FastAPI's HTTPBearer returns 403 for missing
  // credentials and the interceptor never fires.
  return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 });
}

export const config = {
  matcher: ['/api/:path*', '/login', '/register', '/forgot-password', '/reset-password', '/validate-email', '/resend-validation', '/email-validate'],
};
