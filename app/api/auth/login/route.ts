import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND = process.env.API_URL ?? 'http://localhost:8000';

export async function POST(req: NextRequest) {
  const body = await req.json();

  const res = await fetch(`${BACKEND}/api/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  const cookieStore = await cookies();
  const isProd = process.env.NODE_ENV === 'production';

  cookieStore.set('access_token', data.access_token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: isProd,
    maxAge: 60 * 60,
  });

  cookieStore.set('refresh_token', data.refresh_token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: isProd,
    maxAge: 60 * 60 * 24 * 7,
  });

  // Fetch full user profile to get first_name / last_name
  let userInfo = data.user;
  try {
    const profileRes = await fetch(`${BACKEND}/api/users/${data.user.id}/`, {
      headers: { Authorization: `Bearer ${data.access_token}` },
    });
    if (profileRes.ok) {
      const profile = await profileRes.json();
      userInfo = { ...data.user, ...profile };
    }
  } catch {}

  cookieStore.set('devboard_user', JSON.stringify(userInfo), {
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
    secure: isProd,
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ user: userInfo });
}
