import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { priceVnd: 'asc' },
    });

    return NextResponse.json(
      plans.map((p) => ({
        ...p,
        priceUsd: p.priceUsd.toString(),
      })),
    );
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
