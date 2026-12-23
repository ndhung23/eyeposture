import { describe, expect, it, vi } from 'vitest';
import { LicenseStatus, Tier, UserRole, type PrismaClient } from '@prisma/client';
import { getAdminStats, listAdminUsers, manageUserLicense, updateAdminUser } from './admin';

describe('Next.js Admin Service', () => {
  it('returns aggregated user and license stats', async () => {
    const dbMock = {
      user: {
        count: vi
          .fn()
          .mockResolvedValueOnce(12)
          .mockResolvedValueOnce(10)
          .mockResolvedValueOnce(2),
      },
      license: {
        count: vi.fn().mockResolvedValueOnce(4),
      },
    } as unknown as PrismaClient;

    const stats = await getAdminStats(dbMock);
    expect(stats).toEqual({
      totalUsers: 12,
      activeUsers: 10,
      suspendedUsers: 2,
      activePaidLicenses: 4,
    });
  });

  it('lists paginated users with active license tier', async () => {
    const now = new Date();
    const dbMock = {
      user: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 'u1',
            email: 'a@fpt.edu.vn',
            fullName: 'User A',
            avatarUrl: null,
            role: UserRole.USER,
            isActive: true,
            createdAt: now,
            _count: { devices: 2 },
            licenses: [{ id: 'lic_1', expiresAt: null, plan: { tier: Tier.PRO } }],
          },
        ]),
        count: vi.fn().mockResolvedValue(1),
      },
    } as unknown as PrismaClient;

    const res = await listAdminUsers({ page: 1, limit: 20 }, dbMock);
    expect(res.total).toBe(1);
    expect(res.items[0].activeTier).toBe(Tier.PRO);
  });

  it('throws 404 when updating missing user', async () => {
    const dbMock = {
      user: { findUnique: vi.fn().mockResolvedValue(null) },
    } as unknown as PrismaClient;

    await expect(
      updateAdminUser('missing', { isActive: false }, dbMock),
    ).rejects.toMatchObject({ code: 'USER_NOT_FOUND', status: 404 });
  });

  it('revokes active licenses when status is REVOKED', async () => {
    const dbMock = {
      user: { findUnique: vi.fn().mockResolvedValue({ id: 'u1' }) },
      subscriptionPlan: {
        findUnique: vi.fn().mockResolvedValue({ id: 'PRO_MONTH' }),
      },
      license: {
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
    } as unknown as PrismaClient;

    const res = await manageUserLicense(
      'u1',
      { planId: 'PRO_MONTH', status: LicenseStatus.REVOKED },
      dbMock,
    );
    expect(res).toEqual({ revoked: true });
  });
});
