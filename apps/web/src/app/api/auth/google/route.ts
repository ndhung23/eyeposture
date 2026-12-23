import { NextResponse } from 'next/server';
import { AuthError, authenticateGoogleUser } from '@/lib/auth';
import { setAuthCookies } from '@/lib/cookies';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.idToken || typeof body.idToken !== 'string') {
      return NextResponse.json({ message: 'MISSING_ID_TOKEN' }, { status: 400 });
    }

    const result = await authenticateGoogleUser(body.idToken);
    await setAuthCookies(result.accessToken, result.refreshToken);

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ message: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { message: 'INVALID_GOOGLE_TOKEN' },
      { status: 401 },
    );
  }
}
