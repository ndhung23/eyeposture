import { NextRequest, NextResponse } from 'next/server';
import { getAdminStats } from '@/lib/admin';
import { AuthError } from '@/lib/auth';
import { requireAdminUser } from '@/lib/request-auth';

export async function GET(req: NextRequest) {
  try {
    await requireAdminUser(req);
    const stats = await getAdminStats();
    return NextResponse.json(stats);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ message: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
