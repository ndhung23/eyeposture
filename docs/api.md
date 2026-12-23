# NestJS Cloud API Contract (`apps/api`)

Base URL: `https://api.eyeposture.com/api/v1`  
Framework: **NestJS** (TypeScript), **Passport.js** (`passport-jwt`), **Google Auth Library**, **Prisma ORM (PostgreSQL)**.

---

## 1. Google-Only Authentication & JWT

EyePosture v2.0 uses **Google OAuth 2.0 as the sole authentication method** (no password registration/login).

### 1.1. `POST /api/v1/auth/google`
Verifies a Google `id_token` sent from Next.js (`apps/web`) or Desktop (`apps/desktop`).
- Validates `id_token` via `google-auth-library` (`OAuth2Client.verifyIdToken`).
- Rejects suspended accounts (`isActive === false`) with `403 ACCOUNT_SUSPENDED`.
- Upserts `User` by `googleId` / `email` in PostgreSQL via Prisma.
- Returns `{ "accessToken", "refreshToken", "user": { "id", "email", "fullName", "avatarUrl", "role", "locale" } }`.

### 1.2. `POST /api/v1/auth/refresh`
- Validates `refreshToken` and rotates `accessToken` (15m TTL) + `refreshToken` (30d TTL).

### 1.3. `GET /api/v1/auth/me` (`JwtAuthGuard`)
- Returns current authenticated user profile, `role` (`USER` | `ADMIN`), and active `License` tier.

---

## 2. Admin User Management Endpoints (`JwtAuthGuard` + `RolesGuard('ADMIN')`)

Used by the Next.js `/admin` portal:
- `GET /api/v1/admin/users?search=&role=&isActive=&page=1&limit=20`
  - Paginated list of users with their active license tier, device count, and status.
- `PATCH /api/v1/admin/users/:id`
  - Update user `role` (`USER` | `ADMIN`) or `isActive` (`true` | `false` to suspend/restore account).
- `POST /api/v1/admin/users/:id/license`
  - Manually grant or revoke a `License` (`planId`, `status`, `expiresAt`) for a user.
- `GET /api/v1/admin/stats`
  - High-level counts: total users, active users, active Pro/Family licenses, recent transactions.

---

## 3. Desktop Client Endpoints (For `.exe` Phase)

- `GET /api/v1/plans` — Public list of `SubscriptionPlan` rows (for Landing Page & `.exe`).
- `POST /api/v1/devices/register` (`JwtAuthGuard`) — Registers hardware GUID within `maxDevices`.
- `GET /api/v1/entitlements?hardwareGuid=...` (`JwtAuthGuard`) — Mints Ed25519 signed offline license token.
- `POST /api/v1/sync/summaries` (`JwtAuthGuard`) — Batch upserts `WellnessDailySummary` & updates `GamificationProfile`.
- `POST /api/v1/billing/checkout` (`JwtAuthGuard`) & `POST /api/v1/webhooks/sepay` / `stripe` — Automated payment reconciliation.
