import { NextRequest, NextResponse } from 'next/server';
import type { UserRole } from '@prisma/client';
import { listAdminUsers } from '@/lib/admin';
import { AuthError } from '@/lib/auth';
import { requireAdminUser } from '@/lib/request-auth';

export async function GET(req: NextRequest) {
  try {
    await requireAdminUser(req);
    const sp = req.nextUrl.searchParams;
    const roleParam = sp.get('role');
    const isActiveParam = sp.get('isActive');

    const result = await listAdminUsers({
      search: sp.get('search') ?? undefined,
      role:
        roleParam === 'USER' || roleParam === 'ADMIN'
          ? (roleParam as UserRole)
          : undefined,
      isActive:
        isActiveParam === 'true'
          ? true
          : isActiveParam === 'false'
            ? false
            : undefined,
      page: Number(sp.get('page') ?? 1),
      limit: Number(sp.get('limit') ?? 20),
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ message: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
