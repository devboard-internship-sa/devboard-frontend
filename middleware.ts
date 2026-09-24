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

  // No access_token cookie — return 401 so the axios interceptor can trigger
  // the refresh flow. Without this, FastAPI's HTTPBearer returns 403 for missing
  // credentials and the interceptor never fires.
  return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 });
}

export const config = {
  matcher: '/api/:path*',
};
