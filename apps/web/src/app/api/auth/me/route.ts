import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  ACCESS_COOKIE,
  clearAuthCookies,
  getApiBaseUrl,
  REFRESH_COOKIE,
  setAuthCookies,
} from '@/lib/cookies';

export async function GET() {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  const refreshToken = store.get(REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const baseUrl = getApiBaseUrl();

  if (accessToken) {
    const res = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    });
    if (res.ok) {
      const user = await res.json();
      return NextResponse.json({ user });
    }
  }

  if (refreshToken) {
    const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
    if (refreshRes.ok) {
      const data = await refreshRes.json();
      await setAuthCookies(data.accessToken, data.refreshToken);
      return NextResponse.json({ user: data.user });
    }
  }

  await clearAuthCookies();
  return NextResponse.json({ user: null }, { status: 401 });
}
