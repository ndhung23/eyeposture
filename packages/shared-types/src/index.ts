export type UserRole = 'USER' | 'ADMIN';

export type Locale = 'en' | 'vi';

export type Tier = 'FREE' | 'PRO' | 'FAMILY' | 'TEAM';

export type PlanInterval = 'free' | 'month' | 'year' | 'lifetime';

export type LicenseStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED';

export interface UserProfileDto {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: UserRole;
  isActive: boolean;
  locale: Locale;
  activeTier: Tier;
  createdAt: string;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserProfileDto;
}

export interface SubscriptionPlanDto {
  id: string;
  tier: Tier;
  interval: PlanInterval;
  nameVi: string;
  nameEn: string;
  priceVnd: number;
  priceUsd: string;
  maxDevices: number;
  isActive: boolean;
}

export interface AdminUserRowDto {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: UserRole;
  isActive: boolean;
  activeTier: Tier;
  activeLicenseId: string | null;
  licenseExpiresAt: string | null;
  deviceCount: number;
  createdAt: string;
}

export interface AdminStatsDto {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  activePaidLicenses: number;
}

export interface PaginatedUsersDto {
  items: AdminUserRowDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
