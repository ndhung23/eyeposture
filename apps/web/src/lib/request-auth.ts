import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { AuthError, verifyAccessToken, type JwtPayload } from './auth';
import { ACCESS_COOKIE } from './cookies';

export async function requireAuthUser(req: NextRequest): Promise<JwtPayload> {
  const authHeader = req.headers.get('authorization');
  let token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : undefined;

  if (!token) {
    const store = await cookies();
    token = store.get(ACCESS_COOKIE)?.value;
  }

  if (!token) {
    throw new AuthError('UNAUTHORIZED', 401);
  }

  try {
    return await verifyAccessToken(token);
  } catch {
    throw new AuthError('INVALID_TOKEN', 401);
  }
}

export async function requireAdminUser(req: NextRequest): Promise<JwtPayload> {
  const user = await requireAuthUser(req);
  if (user.role !== 'ADMIN') {
    throw new AuthError('ADMIN_ROLE_REQUIRED', 403);
  }
  return user;
}
