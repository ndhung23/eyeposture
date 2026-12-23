import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { LicenseStatus, Tier, UserRole } from '@prisma/client';
import type { AuthResponseDto, UserProfileDto } from '@eyeposture/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import type { JwtPayload } from './jwt.strategy';

@Injectable()
export class AuthService {
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.googleClient = new OAuth2Client(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
    );
  }

  async verifyGoogleToken(idToken: string) {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) {
      throw new UnauthorizedException('INVALID_GOOGLE_TOKEN');
    }
    return {
      googleId: payload.sub,
      email: payload.email.toLowerCase(),
      fullName: payload.name ?? null,
      avatarUrl: payload.picture ?? null,
    };
  }

  async loginWithGoogle(idToken: string): Promise<AuthResponseDto> {
    const googleUser = await this.verifyGoogleToken(idToken);
    const adminEmails = (
      this.configService.get<string>('ADMIN_BOOTSTRAP_EMAILS') ?? ''
    )
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ googleId: googleUser.googleId }, { email: googleUser.email }],
      },
    });

    if (existing && !existing.isActive) {
      throw new ForbiddenException('ACCOUNT_SUSPENDED');
    }

    const shouldBeAdmin = adminEmails.includes(googleUser.email);

    const user = existing
      ? await this.prisma.user.update({
          where: { id: existing.id },
          data: {
            googleId: googleUser.googleId,
            fullName: googleUser.fullName ?? existing.fullName,
            avatarUrl: googleUser.avatarUrl ?? existing.avatarUrl,
            ...(shouldBeAdmin ? { role: UserRole.ADMIN } : {}),
          },
        })
      : await this.prisma.user.create({
          data: {
            email: googleUser.email,
            googleId: googleUser.googleId,
            fullName: googleUser.fullName,
            avatarUrl: googleUser.avatarUrl,
            role: shouldBeAdmin ? UserRole.ADMIN : UserRole.USER,
          },
        });

    const profile = await this.getProfileById(user.id);
    const tokens = await this.issueTokens({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { ...tokens, user: profile };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const refreshSecret =
        this.configService.get<string>('JWT_REFRESH_SECRET') ?? 'dev-refresh-secret';
      const payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: refreshSecret,
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('USER_NOT_FOUND');
      }
      if (!user.isActive) {
        throw new ForbiddenException('ACCOUNT_SUSPENDED');
      }

      const tokens = await this.issueTokens({
        sub: user.id,
        email: user.email,
        role: user.role,
      });
      const profile = await this.getProfileById(user.id);

      return { ...tokens, user: profile };
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new UnauthorizedException('INVALID_REFRESH_TOKEN');
    }
  }

  async getProfileById(userId: string): Promise<UserProfileDto> {
    const user = await this.prisma.user.findUnique({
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
      throw new UnauthorizedException('USER_NOT_FOUND');
    }
    if (!user.isActive) {
      throw new ForbiddenException('ACCOUNT_SUSPENDED');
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

  private async issueTokens(payload: JwtPayload) {
    const accessSecret =
      this.configService.get<string>('JWT_ACCESS_SECRET') ?? 'dev-access-secret';
    const refreshSecret =
      this.configService.get<string>('JWT_REFRESH_SECRET') ?? 'dev-refresh-secret';

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: accessSecret,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: refreshSecret,
        expiresIn: '30d',
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
