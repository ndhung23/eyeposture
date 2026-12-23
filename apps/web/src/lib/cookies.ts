import { cookies } from 'next/headers';

export const ACCESS_COOKIE = 'ep_access_token';
export const REFRESH_COOKIE = 'ep_refresh_token';
export const LOCALE_COOKIE = 'ep_locale';

export function getApiBaseUrl(): string {
  return (
    process.env.API_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    'http://localhost:8080/api/v1'
  ).replace(/\/$/, '');
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const store = await cookies();
  const isProd = process.env.NODE_ENV === 'production';

  store.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 15,
  });

  store.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearAuthCookies() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}
