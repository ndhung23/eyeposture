import { LicenseStatus, Prisma, Tier, UserRole, type PrismaClient } from '@prisma/client';
import type {
  AdminStatsDto,
  AdminUserRowDto,
  PaginatedUsersDto,
} from '@eyeposture/shared-types';
import { AuthError } from './auth';
import { prisma as defaultPrisma } from './prisma';

export async function getAdminStats(
  db: PrismaClient = defaultPrisma,
): Promise<AdminStatsDto> {
  const [totalUsers, activeUsers, suspendedUsers, activePaidLicenses] =
    await Promise.all([
      db.user.count(),
      db.user.count({ where: { isActive: true } }),
      db.user.count({ where: { isActive: false } }),
      db.license.count({
        where: {
          status: LicenseStatus.ACTIVE,
          plan: { tier: { not: Tier.FREE } },
          OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        },
      }),
    ]);

  return {
    totalUsers,
    activeUsers,
    suspendedUsers,
    activePaidLicenses,
  };
}

export async function listAdminUsers(
  query: {
    search?: string;
    role?: UserRole;
    isActive?: boolean;
    page?: number;
    limit?: number;
  },
  db: PrismaClient = defaultPrisma,
): Promise<PaginatedUsersDto> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const where: Prisma.UserWhereInput = {};

  if (query.search?.trim()) {
    const term = query.search.trim();
    where.OR = [
      { email: { contains: term, mode: 'insensitive' } },
      { fullName: { contains: term, mode: 'insensitive' } },
    ];
  }

  if (query.role) {
    where.role = query.role;
  }

  if (typeof query.isActive === 'boolean') {
    where.isActive = query.isActive;
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    db.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { devices: true } },
        licenses: {
          where: {
            status: LicenseStatus.ACTIVE,
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
          include: { plan: true },
          orderBy: { issuedAt: 'desc' },
          take: 1,
        },
      },
    }),
    db.user.count({ where }),
  ]);

  const items: AdminUserRowDto[] = users.map((u) => {
    const activeLicense = u.licenses[0] ?? null;
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      role: u.role,
      isActive: u.isActive,
      activeTier: activeLicense?.plan.tier ?? Tier.FREE,
      activeLicenseId: activeLicense?.id ?? null,
      licenseExpiresAt: activeLicense?.expiresAt?.toISOString() ?? null,
      deviceCount: u._count.devices,
      createdAt: u.createdAt.toISOString(),
    };
  });

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function updateAdminUser(
  id: string,
  dto: { role?: UserRole; isActive?: boolean },
  db: PrismaClient = defaultPrisma,
) {
  const existing = await db.user.findUnique({ where: { id } });
  if (!existing) {
    throw new AuthError('USER_NOT_FOUND', 404);
  }

  return db.user.update({
    where: { id },
    data: {
      ...(dto.role ? { role: dto.role } : {}),
      ...(typeof dto.isActive === 'boolean' ? { isActive: dto.isActive } : {}),
    },
  });
}

export async function manageUserLicense(
  userId: string,
  dto: { planId: string; status: LicenseStatus; durationDays?: number },
  db: PrismaClient = defaultPrisma,
) {
  const [user, plan] = await Promise.all([
    db.user.findUnique({ where: { id: userId } }),
    db.subscriptionPlan.findUnique({ where: { id: dto.planId } }),
  ]);

  if (!user) {
    throw new AuthError('USER_NOT_FOUND', 404);
  }
  if (!plan) {
    throw new AuthError('PLAN_NOT_FOUND', 404);
  }

  await db.license.updateMany({
    where: { userId, status: LicenseStatus.ACTIVE },
    data: { status: LicenseStatus.REVOKED },
  });

  if (dto.status === LicenseStatus.REVOKED) {
    return { revoked: true };
  }

  const expiresAt =
    dto.durationDays && dto.durationDays > 0
      ? new Date(Date.now() + dto.durationDays * 86_400_000)
      : null;

  return db.license.create({
    data: {
      userId,
      planId: plan.id,
      status: LicenseStatus.ACTIVE,
      expiresAt,
    },
    include: { plan: true },
  });
}
