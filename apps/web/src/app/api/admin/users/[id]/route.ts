import { NextRequest, NextResponse } from 'next/server';
import { updateAdminUser } from '@/lib/admin';
import { AuthError } from '@/lib/auth';
import { requireAdminUser } from '@/lib/request-auth';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminUser(req);
    const { id } = await context.params;
    const body = await req.json();

    const updated = await updateAdminUser(id, {
      role: body.role,
      isActive: body.isActive,
    });

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ message: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
