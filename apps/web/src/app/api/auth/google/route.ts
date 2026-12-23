import { NextResponse } from 'next/server';
import { getApiBaseUrl, setAuthCookies } from '@/lib/cookies';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const res = await fetch(`${getApiBaseUrl()}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: body.idToken }),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    await setAuthCookies(data.accessToken, data.refreshToken);
    return NextResponse.json({ user: data.user });
  } catch {
    return NextResponse.json(
      { message: 'AUTH_PROXY_ERROR' },
      { status: 500 },
    );
  }
}
