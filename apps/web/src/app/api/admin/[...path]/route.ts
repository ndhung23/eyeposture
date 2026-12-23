import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIE, getApiBaseUrl } from '@/lib/cookies';

async function proxyAdmin(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ message: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { path } = await context.params;
  const search = req.nextUrl.search;
  const targetUrl = `${getApiBaseUrl()}/admin/${path.join('/')}${search}`;

  const init: RequestInit = {
    method: req.method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = await req.text();
  }

  const res = await fetch(targetUrl, init);
  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const GET = proxyAdmin;
export const PATCH = proxyAdmin;
export const POST = proxyAdmin;
