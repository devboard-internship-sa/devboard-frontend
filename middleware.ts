import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Auth route handlers manage cookies themselves — skip header injection
  if (pathname.startsWith('/api/auth/')) {
    return NextResponse.next();
  }

  const accessToken = req.cookies.get('access_token')?.value;

  if (accessToken) {
    const headers = new Headers(req.headers);
    headers.set('Authorization', `Bearer ${accessToken}`);
    return NextResponse.next({ request: { headers } });
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
