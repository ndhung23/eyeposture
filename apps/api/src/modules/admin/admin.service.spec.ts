import { NotFoundException } from '@nestjs/common';
import { LicenseStatus, Tier, UserRole } from '@prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  it('returns aggregated stats', async () => {
    const prismaMock = {
      user: {
        count: jest
          .fn()
          .mockResolvedValueOnce(10)
          .mockResolvedValueOnce(8)
          .mockResolvedValueOnce(2),
      },
      license: {
        count: jest.fn().mockResolvedValueOnce(3),
      },
    } as unknown as PrismaService;

    const service = new AdminService(prismaMock);
    const stats = await service.getStats();

    expect(stats).toEqual({
      totalUsers: 10,
      activeUsers: 8,
      suspendedUsers: 2,
      activePaidLicenses: 3,
    });
  });

  it('lists paginated users with active license tier', async () => {
    const now = new Date();
    const prismaMock = {
      user: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'u1',
            email: 'a@fpt.edu.vn',
            fullName: 'User A',
            avatarUrl: null,
            role: UserRole.USER,
            isActive: true,
            createdAt: now,
            _count: { devices: 2 },
            licenses: [
              {
                id: 'lic_1',
                expiresAt: null,
                plan: { tier: Tier.PRO },
              },
            ],
          },
        ]),
        count: jest.fn().mockResolvedValue(1),
      },
    } as unknown as PrismaService;

    const service = new AdminService(prismaMock);
    const res = await service.listUsers({ page: 1, limit: 20 });

    expect(res.total).toBe(1);
    expect(res.items[0].activeTier).toBe(Tier.PRO);
    expect(res.items[0].deviceCount).toBe(2);
  });

  it('throws NotFoundException when updating missing user', async () => {
    const prismaMock = {
      user: { findUnique: jest.fn().mockResolvedValue(null) },
    } as unknown as PrismaService;

    const service = new AdminService(prismaMock);
    await expect(
      service.updateUser('missing', { isActive: false }),
    ).rejects.toThrow(NotFoundException);
  });

  it('revokes active licenses when status is REVOKED', async () => {
    const prismaMock = {
      user: { findUnique: jest.fn().mockResolvedValue({ id: 'u1' }) },
      subscriptionPlan: {
        findUnique: jest.fn().mockResolvedValue({ id: 'PRO_MONTH' }),
      },
      license: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    } as unknown as PrismaService;

    const service = new AdminService(prismaMock);
    const res = await service.manageLicense('u1', {
      planId: 'PRO_MONTH',
      status: LicenseStatus.REVOKED,
    });

    expect(res).toEqual({ revoked: true });
  });
});
