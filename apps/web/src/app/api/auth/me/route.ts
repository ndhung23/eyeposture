import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  AuthError,
  getUserProfileById,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '@/lib/auth';
import {
  ACCESS_COOKIE,
  clearAuthCookies,
  REFRESH_COOKIE,
  setAuthCookies,
} from '@/lib/cookies';

export async function GET() {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  const refreshToken = store.get(REFRESH_COOKIE)?.value;

  if (accessToken) {
    try {
      const payload = await verifyAccessToken(accessToken);
      const user = await getUserProfileById(payload.sub);
      return NextResponse.json({ user });
    } catch (err) {
      if (err instanceof AuthError && err.status === 403) {
        await clearAuthCookies();
        return NextResponse.json({ user: null, message: err.code }, { status: 403 });
      }
    }
  }

  if (refreshToken) {
    try {
      const payload = await verifyRefreshToken(refreshToken);
      const user = await getUserProfileById(payload.sub);
      const nextPayload = { sub: user.id, email: user.email, role: user.role };
      const [newAccess, newRefresh] = await Promise.all([
        signAccessToken(nextPayload),
        signRefreshToken(nextPayload),
      ]);
      await setAuthCookies(newAccess, newRefresh);
      return NextResponse.json({ user });
    } catch {
      // fall through
    }
  }

  await clearAuthCookies();
  return NextResponse.json({ user: null }, { status: 401 });
}
