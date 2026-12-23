import { OAuth2Client } from 'google-auth-library';
import { SignJWT, jwtVerify } from 'jose';
import { LicenseStatus, Tier, UserRole, type PrismaClient } from '@prisma/client';
import type { AuthResponseDto, UserProfileDto } from '@eyeposture/shared-types';
import { prisma as defaultPrisma } from './prisma';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export class AuthError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
  ) {
    super(code);
  }
}

function getSecret(envName: string, fallback: string): Uint8Array {
  return new TextEncoder().encode(process.env[envName] ?? fallback);
}

export async function signAccessToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(getSecret('JWT_ACCESS_SECRET', 'dev-access-secret-min-32-chars'));
}

export async function signRefreshToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(getSecret('JWT_REFRESH_SECRET', 'dev-refresh-secret-min-32-chars'));
}

export async function verifyAccessToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(
    token,
    getSecret('JWT_ACCESS_SECRET', 'dev-access-secret-min-32-chars'),
  );
  if (!payload.sub || !payload.email || !payload.role) {
    throw new AuthError('INVALID_TOKEN', 401);
  }
  return {
    sub: payload.sub,
    email: String(payload.email),
    role: payload.role as UserRole,
  };
}

export async function verifyRefreshToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(
    token,
    getSecret('JWT_REFRESH_SECRET', 'dev-refresh-secret-min-32-chars'),
  );
  if (!payload.sub || !payload.email || !payload.role) {
    throw new AuthError('INVALID_REFRESH_TOKEN', 401);
  }
  return {
    sub: payload.sub,
    email: String(payload.email),
    role: payload.role as UserRole,
  };
}

export async function verifyGoogleIdToken(idToken: string) {
  const clientId =
    process.env.GOOGLE_CLIENT_ID ??
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ??
    process.env.AUTH_GOOGLE_ID;
  const client = new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({
    idToken,
    audience: clientId,
  });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email) {
    throw new AuthError('INVALID_GOOGLE_TOKEN', 401);
  }
  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    fullName: payload.name ?? null,
    avatarUrl: payload.picture ?? null,
  };
}

export async function getUserProfileById(
  userId: string,
  db: PrismaClient = defaultPrisma,
): Promise<UserProfileDto> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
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
  });

  if (!user) {
    throw new AuthError('USER_NOT_FOUND', 401);
  }
  if (!user.isActive) {
    throw new AuthError('ACCOUNT_SUSPENDED', 403);
  }

  const activeTier: Tier = user.licenses[0]?.plan.tier ?? Tier.FREE;

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isActive: user.isActive,
    locale: user.locale,
    activeTier,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function authenticateGoogleUser(
  idToken: string,
  deps: {
    db?: PrismaClient;
    verifyGoogle?: typeof verifyGoogleIdToken;
  } = {},
): Promise<AuthResponseDto> {
  const db = deps.db ?? defaultPrisma;
  const verifyFn = deps.verifyGoogle ?? verifyGoogleIdToken;
  const googleUser = await verifyFn(idToken);

  const adminEmails = (process.env.ADMIN_BOOTSTRAP_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const existing = await db.user.findFirst({
    where: {
      OR: [{ googleId: googleUser.googleId }, { email: googleUser.email }],
    },
  });

  if (existing && !existing.isActive) {
    throw new AuthError('ACCOUNT_SUSPENDED', 403);
  }

  const shouldBeAdmin = adminEmails.includes(googleUser.email);

  const user = existing
    ? await db.user.update({
        where: { id: existing.id },
        data: {
          googleId: googleUser.googleId,
          fullName: googleUser.fullName ?? existing.fullName,
          avatarUrl: googleUser.avatarUrl ?? existing.avatarUrl,
          ...(shouldBeAdmin ? { role: UserRole.ADMIN } : {}),
        },
      })
    : await db.user.create({
        data: {
          email: googleUser.email,
          googleId: googleUser.googleId,
          fullName: googleUser.fullName,
          avatarUrl: googleUser.avatarUrl,
          role: shouldBeAdmin ? UserRole.ADMIN : UserRole.USER,
        },
      });

  const profile = await getUserProfileById(user.id, db);
  const jwtPayload: JwtPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };

  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(jwtPayload),
    signRefreshToken(jwtPayload),
  ]);

  return { accessToken, refreshToken, user: profile };
}
