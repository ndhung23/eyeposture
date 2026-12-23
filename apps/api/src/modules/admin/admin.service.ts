import { Injectable, NotFoundException } from '@nestjs/common';
import { LicenseStatus, Prisma, Tier } from '@prisma/client';
import type {
  AdminStatsDto,
  AdminUserRowDto,
  PaginatedUsersDto,
} from '@eyeposture/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ListUsersQueryDto,
  ManageUserLicenseDto,
  UpdateUserDto,
} from './dto/admin-user.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(): Promise<AdminStatsDto> {
    const [totalUsers, activeUsers, suspendedUsers, activePaidLicenses] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { isActive: true } }),
        this.prisma.user.count({ where: { isActive: false } }),
        this.prisma.license.count({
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

  async listUsers(query: ListUsersQueryDto): Promise<PaginatedUsersDto> {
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

    const skip = (query.page - 1) * query.limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: query.limit,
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
      this.prisma.user.count({ where }),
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
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    };
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('USER_NOT_FOUND');
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.role ? { role: dto.role } : {}),
        ...(typeof dto.isActive === 'boolean' ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async manageLicense(userId: string, dto: ManageUserLicenseDto) {
    const [user, plan] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.subscriptionPlan.findUnique({ where: { id: dto.planId } }),
    ]);

    if (!user) {
      throw new NotFoundException('USER_NOT_FOUND');
    }
    if (!plan) {
      throw new NotFoundException('PLAN_NOT_FOUND');
    }

    if (dto.status === LicenseStatus.REVOKED) {
      await this.prisma.license.updateMany({
        where: { userId, status: LicenseStatus.ACTIVE },
        data: { status: LicenseStatus.REVOKED },
      });
      return { revoked: true };
    }

    await this.prisma.license.updateMany({
      where: { userId, status: LicenseStatus.ACTIVE },
      data: { status: LicenseStatus.REVOKED },
    });

    const expiresAt =
      dto.durationDays && dto.durationDays > 0
        ? new Date(Date.now() + dto.durationDays * 86_400_000)
        : null;

    return this.prisma.license.create({
      data: {
        userId,
        planId: plan.id,
        status: LicenseStatus.ACTIVE,
        expiresAt,
      },
      include: { plan: true },
    });
  }
}
