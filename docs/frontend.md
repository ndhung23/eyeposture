# Frontend Architecture (`apps/web`, `packages/ui`, `packages/i18n`)

## 1. Web Scope (`apps/web` — Next.js on Vercel)

The Next.js web application has **two focused responsibilities**:
1. **Public Landing Page (`/`)**:
   - Introduces EyePosture (3 Levels of Product, USPs: 100% On-Device AI Privacy, 3D Posture, ErgoBlink EAR, 20-20-20).
   - Prominent **Download `.exe` (Windows)** button (linking to GitHub Releases / latest installer) and Pricing overview.
   - **Google-only Login (`/login`)**: Single `"Continue with Google"` button; no email/password forms.
2. **Admin User Management Portal (`/admin`)**:
   - Protected by Next.js Middleware + NestJS `JwtAuthGuard` + `ADMIN` role check.
   - User table with search/filter (email, name, role, active status, license tier).
   - Actions: Toggle account active/suspended (`isActive`), promote/demote `USER`/`ADMIN`, grant/revoke license tier.

---

## 2. Google-Only Auth & JWT BFF Flow (`apps/web`)

- Next.js uses `@react-oauth/google` (or Google Identity Services) to obtain a Google `id_token`.
- Next.js BFF Route Handlers (`/api/auth/google`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/me`) forward requests to **NestJS (`apps/api`)** and store `accessToken` + `refreshToken` in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
- All `/admin` API calls proxy through Next.js or attach the `Bearer` JWT verified by NestJS.

---

## 3. Shared Packages

- **`packages/ui`**: Reusable Tailwind CSS + React + Lucide components (Landing sections, Download CTA, Admin DataTable, Status Badges).
- **`packages/i18n`**: Typed English (`en`) and Vietnamese (`vi`) translation dictionaries.
- **`packages/vision`**: Shared MediaPipe FaceMesh pipeline (for the Rust Tauri `.exe` WebView phase).
