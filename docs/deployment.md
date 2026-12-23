# Deployment & Infrastructure Specification (v2.0)

## 1. Production Hosting Matrix

| Component | Target Platform | Build / Runtime | Auto-Deploy Trigger |
| :--- | :--- | :--- | :--- |
| **`apps/web`** (Next.js) | **Vercel** | Node.js 22 / Next.js App Router | Push to `main` (`apps/web/**`, `packages/**`) |
| **`apps/api`** (NestJS) | **Render / Railway / Fly.io** | Docker (`node:22-alpine` + `prisma migrate deploy`) | Push to `main` (`apps/api/**`) |
| **Database** (PostgreSQL) | **Managed PostgreSQL** (Neon / Supabase / RDS) | PostgreSQL 16 + Prisma Migrations | CI/CD `npx prisma migrate deploy` |
| **`apps/desktop`** (Rust Tauri v2) | **GitHub Releases** | Windows (`.msi`/`.exe`), macOS (`.dmg`) + Tauri Auto-Updater | Git tag `v2.*.*` via GitHub Actions |

---

## 2. Environment Variables

### 2.1. `apps/api` (NestJS + Prisma)
```env
DATABASE_URL=postgresql://user:password@host:5432/eyeposture?schema=public
JWT_ACCESS_SECRET=<jwt-access-secret>
JWT_REFRESH_SECRET=<jwt-refresh-secret>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>
ED25519_PRIVATE_KEY_PEM=<pkcs8-ed25519-private-key>
SEPAY_API_KEY=<sepay-webhook-apikey>
STRIPE_SECRET_KEY=<sk_live_...>
STRIPE_WEBHOOK_SECRET=<whsec_...>
CORS_ALLOWED_ORIGINS=https://eyeposture.com,https://app.eyeposture.com
PORT=8080
```

### 2.2. `apps/web` (Next.js on Vercel)
```env
NEXT_PUBLIC_API_URL=https://api.eyeposture.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<google-oauth-client-id>
```

### 2.3. `apps/desktop` (Rust Tauri v2)
- Embeds `ED25519_PUBLIC_KEY_B64` at compile time (`option_env!` / `include_bytes!`).
- Connects to `https://api.eyeposture.com` for optional cloud sync, Google OAuth login, and license refresh.

---

## 3. CI/CD Verification Gates

Every Pull Request must pass:
1. **NestJS & Next.js (TypeScript)**: `npm run lint`, `npm run typecheck`, `npm test` (including `packages/vision` `SyntheticVisionHarness` suites and NestJS unit/e2e tests), `npx prisma validate`.
2. **Rust Desktop (`crates/*`, `apps/desktop`)**: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test --workspace`.
3. **Tauri Build Check**: `cargo tauri build` on Windows & macOS runners on release tags.
