# Database Schema & Sync Specification (v2.0)

EyePosture v2.0 uses:
1. **Cloud Database**: **PostgreSQL** via **Prisma ORM** (`apps/api/prisma/schema.prisma`) for Google-authenticated users, Admin role/status, plans, devices, licenses, transactions, and desktop wellness sync.
2. **Local Desktop Database**: **Rust SQLite** (`crates/storage`) inside the `.exe` client for offline-first event logs and cached Ed25519 licenses.

---

## 1. Cloud PostgreSQL Schema (`schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  USER
  ADMIN
}

enum Locale {
  en
  vi
}

enum Tier {
  FREE
  PRO
  FAMILY
  TEAM
}

enum PlanInterval {
  free
  month
  year
  lifetime
}

enum OsPlatform {
  windows
  macos
  linux
}

enum LicenseStatus {
  ACTIVE
  EXPIRED
  REVOKED
}

enum PaymentProvider {
  sepay
  stripe
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  googleId  String   @unique
  fullName  String?
  avatarUrl String?
  role      UserRole @default(USER)
  isActive  Boolean  @default(true)
  locale    Locale   @default(vi)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  devices             Device[]
  licenses            License[]
  paymentTransactions PaymentTransaction[]
  wellnessSummaries   WellnessDailySummary[]
  gamificationProfile GamificationProfile?
}

model SubscriptionPlan {
  id         String       @id
  tier       Tier
  interval   PlanInterval
  nameVi     String
  nameEn     String
  priceVnd   Int          @default(0)
  priceUsd   Decimal      @default(0.00) @db.Decimal(10, 2)
  maxDevices Int          @default(1)
  isActive   Boolean      @default(true)
  updatedAt  DateTime     @updatedAt

  licenses     License[]
  transactions PaymentTransaction[]
}

model Device {
  id           String     @id @default(uuid())
  userId       String
  hardwareGuid String
  deviceName   String
  osPlatform   OsPlatform
  lastSeenAt   DateTime   @default(now())
  createdAt    DateTime   @default(now())

  user              User                   @relation(fields: [userId], references: [id], onDelete: Cascade)
  wellnessSummaries WellnessDailySummary[]

  @@unique([userId, hardwareGuid])
}

model License {
  id        String        @id @default(uuid())
  userId    String
  planId    String
  status    LicenseStatus @default(ACTIVE)
  issuedAt  DateTime      @default(now())
  expiresAt DateTime?

  user User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  plan SubscriptionPlan @relation(fields: [planId], references: [id])
}

model PaymentTransaction {
  id           String          @id @default(uuid())
  provider     PaymentProvider
  externalTxId String          @unique
  userId       String
  planId       String
  amount       Int
  currency     String
  status       PaymentStatus   @default(PENDING)
  rawPayload   Json?
  createdAt    DateTime        @default(now())

  user User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  plan SubscriptionPlan @relation(fields: [planId], references: [id])
}

model WellnessDailySummary {
  id              String   @id @default(uuid())
  userId          String
  deviceId        String?
  summaryDate     DateTime @db.Date
  activeMinutes   Int      @default(0)
  avgPostureScore Float    @default(100.0)
  avgDistanceCm   Float    @default(60.0)
  avgBlinkRate    Float    @default(16.0)
  breaksTaken     Int      @default(0)
  breaksSkipped   Int      @default(0)
  hydrationMl     Int      @default(0)
  updatedAt       DateTime @updatedAt

  user   User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  device Device? @relation(fields: [deviceId], references: [id], onDelete: SetNull)

  @@unique([userId, deviceId, summaryDate])
}

model GamificationProfile {
  userId            String    @id
  xpTotal           Int       @default(0)
  currentStreakDays Int       @default(0)
  longestStreakDays Int       @default(0)
  lastActiveDate    DateTime? @db.Date

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```
