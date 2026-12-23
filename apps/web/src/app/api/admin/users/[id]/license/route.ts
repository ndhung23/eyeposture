import { NextRequest, NextResponse } from 'next/server';
import { manageUserLicense } from '@/lib/admin';
import { AuthError } from '@/lib/auth';
import { requireAdminUser } from '@/lib/request-auth';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminUser(req);
    const { id } = await context.params;
    const body = await req.json();

    const result = await manageUserLicense(id, {
      planId: body.planId,
      status: body.status,
      durationDays: body.durationDays,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ message: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
