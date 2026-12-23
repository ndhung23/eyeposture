import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Tier, UserRole } from '@prisma/client';
import { AuthService } from './auth.service';
import type { PrismaService } from '../../prisma/prisma.service';

describe('AuthService', () => {
  const mockConfig = new ConfigService({
    JWT_ACCESS_SECRET: 'test-access-secret',
    JWT_REFRESH_SECRET: 'test-refresh-secret',
    GOOGLE_CLIENT_ID: 'test-google-client-id',
    ADMIN_BOOTSTRAP_EMAILS: 'admin@eyeposture.com',
  });

  const jwtService = new JwtService({});

  const createService = (prismaMock: Partial<PrismaService>) =>
    new AuthService(prismaMock as PrismaService, jwtService, mockConfig);

  it('creates a USER on first Google login and returns JWT tokens', async () => {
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

    const prismaMock = {
      user: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue(userRecord),
        findUnique: jest.fn().mockResolvedValue(userRecord),
      },
    } as unknown as Partial<PrismaService>;

    const service = createService(prismaMock);
    jest.spyOn(service, 'verifyGoogleToken').mockResolvedValue({
      googleId: 'g_123',
      email: 'student@fpt.edu.vn',
      fullName: 'Nguyen Van A',
      avatarUrl: null,
    });

    const result = await service.loginWithGoogle('fake-google-id-token');

    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.user.role).toBe(UserRole.USER);
    expect(result.user.activeTier).toBe(Tier.FREE);
  });

  it('promotes bootstrap admin email to ADMIN on Google login', async () => {
    const now = new Date();
    const adminRecord = {
      id: 'usr_admin',
      email: 'admin@eyeposture.com',
      googleId: 'g_admin',
      fullName: 'Admin',
      avatarUrl: null,
      role: UserRole.ADMIN,
      isActive: true,
      locale: 'vi',
      createdAt: now,
      updatedAt: now,
      licenses: [],
    };

    const prismaMock = {
      user: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue(adminRecord),
        findUnique: jest.fn().mockResolvedValue(adminRecord),
      },
    } as unknown as Partial<PrismaService>;

    const service = createService(prismaMock);
    jest.spyOn(service, 'verifyGoogleToken').mockResolvedValue({
      googleId: 'g_admin',
      email: 'admin@eyeposture.com',
      fullName: 'Admin',
      avatarUrl: null,
    });

    const result = await service.loginWithGoogle('fake-admin-token');
    expect(result.user.role).toBe(UserRole.ADMIN);
  });

  it('rejects suspended accounts with ForbiddenException', async () => {
    const prismaMock = {
      user: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'usr_banned',
          email: 'banned@fpt.edu.vn',
          googleId: 'g_banned',
          isActive: false,
          role: UserRole.USER,
        }),
      },
    } as unknown as Partial<PrismaService>;

    const service = createService(prismaMock);
    jest.spyOn(service, 'verifyGoogleToken').mockResolvedValue({
      googleId: 'g_banned',
      email: 'banned@fpt.edu.vn',
      fullName: null,
      avatarUrl: null,
    });

    await expect(service.loginWithGoogle('fake-token')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('rejects invalid refresh tokens with UnauthorizedException', async () => {
    const service = createService({});
    await expect(service.refreshTokens('invalid.jwt.token')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
