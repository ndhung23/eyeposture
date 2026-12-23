# System Architecture Specification (v2.0)

## 1. Architectural Philosophy

EyePosture v2.0 uses a **single Next.js full-stack project on Vercel** for Web + Cloud API, paired with a **Rust (Tauri v2)** desktop `.exe`:
1. **Web Full-Stack (`apps/web` — Next.js on Vercel)**:
   - **Frontend**: Landing Page (`/`) + `.exe` download links, Google-only Login (`/login`), and Admin User Management (`/admin`).
   - **Backend (Next.js Route Handlers `/api/*`)**: Google OAuth `id_token` verification, JWT (`jose`) issuance & `HttpOnly` cookies, Admin user/license management, and PostgreSQL persistence via **Prisma ORM**.
2. **Desktop (`apps/desktop` — Rust Tauri v2 `.exe`)**:
   - Runs 100% on-device AI (Distance, 3D Posture, ErgoBlink EAR), 20-20-20 & hydration reminders, gamification streaks, local SQLite storage, and offline Ed25519 license verification.

---

## 2. High-Level System Topology

```mermaid
flowchart TB
    subgraph Vercel["Single Vercel Project (apps/web - Next.js Full-Stack)"]
        UI["Pages: Landing + .exe Download, Google Login, Admin (/admin)"]
        API["Route Handlers (/api/auth/*, /api/admin/*, /api/plans)"]
    end

    subgraph Desktop["Desktop Client (apps/desktop - Rust Tauri v2 .exe)"]
        UI_D["Desktop UI + packages/vision"]
        CORE_D["Rust Core (Tray, Reminder, Billing, SQLite)"]
    end

    subgraph Cloud["External Services"]
        PG["Managed PostgreSQL (Neon / Supabase)"]
        GOOGLE["Google OAuth 2.0"]
    end

    UI -->|Download .exe| Desktop
    UI <-->|Cookies / JSON| API
    CORE_D <-->|Bearer JWT + Sync| API
    API <-->|Verify id_token| GOOGLE
    API <-->|Prisma Client| PG
```
