# Billing, Cryptographic Licensing & Security Spec (v2.0)

## 1. Zero-Trust Offline Entitlements (NestJS Mint -> Rust Verify)

EyePosture v2.0 uses **asymmetric Ed25519** signatures:
- **Private Key**: Held exclusively by **`apps/api` (NestJS)** using Node's `crypto` (`sign('ed25519', ...)`) to mint entitlement tokens.
- **Public Key**: Embedded in **`apps/desktop` (Rust Tauri core)** via `crates/billing` (`ed25519-dalek`) to verify tokens offline without exposing any signing secret on the client.

### 1.1. Token Format & Payload
Compact URL-safe format: `base64url(header).base64url(payload).base64url(ed25519_sig)`

```json
{
  "sub": "usr_uuid",
  "org_id": null,
  "tier": "PRO",
  "features": ["posture_full", "distance_full", "ear_blink", "advanced_stats", "adaptive_reminders", "cloud_sync"],
  "issued_at": 1798000000,
  "expires_at": 1800592000,
  "device_limit": 3,
  "hardware_guid": "win11_guid_82a10d"
}
```

### 1.2. Rust Verification Invariants (`crates/billing`)
1. **Ed25519 Signature Check**: Rejects any tampered payload immediately.
2. **Hardware GUID Binding**: Token `hardware_guid` must match the local machine's hardware identifier.
3. **14-Day Offline Grace Period**: If `now > expires_at` while offline, Pro features remain active for up to `14 days` before gracefully downgrading to `FREE` (never deleting local stats or calibrations).
4. **Clock Rollback Detection**: `crates/storage` persists `last_verified_wall` and `last_verified_monotonic`. If system wall clock rolls back by $> 2\text{ hours}$, the cached token is marked invalid until re-verified online.

---

## 2. Payment Providers & B2B Seat Quotas

### 2.1. SePay (Vietnam — VietQR)
- `POST /api/v1/billing/checkout` returns a dynamic `qr.sepay.vn` QR URL with `EYEPOSTURE <shortUserId> <orderCode>`.
- `POST /api/v1/webhooks/sepay` verifies `Authorization: Apikey <SEPAY_API_KEY>`, filters `transferType === "in"`, checks `externalTxId` (`sepay_<id>`) for idempotency, and activates the corresponding `License` in PostgreSQL via Prisma.

### 2.2. Stripe (International — Card/Apple Pay/Google Pay)
- `POST /api/v1/billing/checkout` creates a Stripe Checkout Session for USD plans or B2B Team seat subscriptions.
- `POST /api/v1/webhooks/stripe` verifies `Stripe-Signature` and handles `checkout.session.completed` and `customer.subscription.deleted` idempotently.

### 2.3. B2B / Family Seat Quota
- When an `Organization` license is active (`FAMILY` = 5 seats, `TEAM` = configurable seats), NestJS enforces `COUNT(OrgMember) <= Organization.seatLimit`.
- Removing a member from `OrgMember` revokes their org-derived entitlement on the next token refresh.

---

## 3. Security & Privacy Guarantees

1. **Zero Video/Biometric Transmission**: No camera frames, images, or 468-point facial landmarks are ever written to disk or sent over the network.
2. **JWT & Google OAuth**: NestJS signs short-lived JWT Access Tokens (15m) + rotating Refresh Tokens (30d), with `Argon2` password hashing and `Google OAuth 2.0` token verification.
3. **B2B Anonymity Threshold**: Organization analytics endpoints require `activeMembersCount >= 5` and return only cohort averages—never individual employee/student scores.
4. **API Hardening**: NestJS applies `@nestjs/throttler` rate limiting, strict CORS allowlists, `helmet`, `class-validator` DTOs, and parameterized Prisma queries.
