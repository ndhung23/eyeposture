# Deployment & Infrastructure Specification (v2.0)

## 1. Production Hosting Matrix (1 Vercel Project + Managed Postgres)

| Component | Target Platform | Build / Runtime | Auto-Deploy Trigger |
| :--- | :--- | :--- | :--- |
| **`apps/web`** (Next.js Full-Stack) | **Vercel** (Single Project) | Root Directory: `apps/web`, `prisma generate && next build` | Push to `main` |
| **Database** (PostgreSQL) | **Managed PostgreSQL** (Neon / Supabase) | PostgreSQL 16 + Prisma Migrations | `npx prisma migrate deploy` |
| **`apps/desktop`** (Rust Tauri v2) | **GitHub Releases** | Windows (`.msi`/`.exe`) + Tauri Auto-Updater | Git tag `v2.*.*` |

---

## 2. Vercel Environment Variables (`apps/web`)

```env
DATABASE_URL=postgresql://user:password@host:5432/eyeposture?sslmode=require
JWT_ACCESS_SECRET=<random-32+-char-secret>
JWT_REFRESH_SECRET=<random-32+-char-secret>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<google-oauth-client-id>
ADMIN_BOOTSTRAP_EMAILS=admin@eyeposture.com
NEXT_PUBLIC_EXE_DOWNLOAD_URL=https://github.com/eyeposture/eyeposture/releases/latest/download/EyePosture-Setup.exe
```

---

## 3. CI/CD Verification Gates

1. **Next.js Full-Stack (`apps/web`)**: `npx prisma validate`, `npm test`, `npm run typecheck`, `npm run build`.
2. **Rust Desktop (`crates/*`, `apps/desktop`)**: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test --workspace`.
