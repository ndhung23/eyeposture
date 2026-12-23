import { describe, expect, it, vi } from 'vitest';
import { Tier, UserRole, type PrismaClient } from '@prisma/client';
import { authenticateGoogleUser, AuthError, verifyAccessToken } from './auth';

describe('Next.js Auth Service', () => {
  it('creates a USER on first Google login and returns signed JWTs', async () => {
    const now = new Date();
    const userRecord = {
      id: 'usr_1',
      email: 'student@fpt.edu.vn',
      googleId: 'g_123',
      fullName: 'Nguyen Van A',
      avatarUrl: null,
      role: UserRole.USER,
      isActive: true,
      locale: 'vi',
      createdAt: now,
      updatedAt: now,
      licenses: [],
    };

    const dbMock = {
      user: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue(userRecord),
        findUnique: vi.fn().mockResolvedValue(userRecord),
      },
    } as unknown as PrismaClient;

    const result = await authenticateGoogleUser('fake-google-token', {
      db: dbMock,
      verifyGoogle: vi.fn().mockResolvedValue({
        googleId: 'g_123',
        email: 'student@fpt.edu.vn',
        fullName: 'Nguyen Van A',
        avatarUrl: null,
      }),
    });

    expect(result.user.role).toBe(UserRole.USER);
    expect(result.user.activeTier).toBe(Tier.FREE);

    const verified = await verifyAccessToken(result.accessToken);
    expect(verified.sub).toBe('usr_1');
    expect(verified.email).toBe('student@fpt.edu.vn');
  });

  it('rejects suspended accounts with 403 ACCOUNT_SUSPENDED', async () => {
    const dbMock = {
      user: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'usr_banned',
          email: 'banned@fpt.edu.vn',
          googleId: 'g_banned',
          isActive: false,
          role: UserRole.USER,
        }),
      },
    } as unknown as PrismaClient;

    await expect(
      authenticateGoogleUser('fake-token', {
        db: dbMock,
        verifyGoogle: vi.fn().mockResolvedValue({
          googleId: 'g_banned',
          email: 'banned@fpt.edu.vn',
          fullName: null,
          avatarUrl: null,
        }),
      }),
    ).rejects.toMatchObject({ code: 'ACCOUNT_SUSPENDED', status: 403 } satisfies Partial<AuthError>);
  });
});
