# System Architecture Specification (v2.0)

## 1. Architectural Philosophy

EyePosture v2.0 cleanly separates **Web (Landing + Google Auth + Admin)** from **Desktop (`.exe` Rust App)**:
1. **Web (`apps/web` — Next.js on Vercel)**:
   - Public **Landing Page** introducing EyePosture (3 Levels of Product, USPs, pricing overview) with direct **`.exe` download links**.
   - **Google-only Login**: Single authentication method via Google OAuth 2.0 -> NestJS JWT.
   - **Admin Dashboard (`/admin`)**: Protected by `ADMIN` role JWT, allowing administrators to view, search, activate/suspend user accounts, and manage user licenses.
2. **Backend (`apps/api` — NestJS + PostgreSQL/Prisma)**:
   - Handles Google OAuth verification, JWT issuance (`USER` / `ADMIN` roles), Admin user management, SePay/Stripe webhooks, and Ed25519 entitlement minting.
3. **Desktop (`apps/desktop` — Rust Tauri v2 `.exe`)**:
   - Runs 100% on-device AI (Distance, 3D Posture, ErgoBlink EAR), 20-20-20 & hydration reminders, gamification streaks, local SQLite storage, and offline Ed25519 license verification.

---

## 2. High-Level System Topology

```mermaid
flowchart TB
    subgraph Web["Web Portal (apps/web - Next.js on Vercel)"]
        LP["Landing Page + .exe Download"]
        GLOGIN["Google-Only Login"]
        ADMIN["Admin User Management (/admin)"]
    end

    subgraph Desktop["Desktop Client (apps/desktop - Rust Tauri v2 .exe)"]
        UI_D["Desktop UI + packages/vision"]
        CORE_D["Rust Core (Tray, Reminder, Billing, SQLite)"]
    end

    subgraph Cloud["Cloud Backend"]
        API["apps/api (NestJS + Prisma ORM)"]
        PG["PostgreSQL Database"]
        GOOGLE["Google OAuth 2.0"]
        PAY["SePay / Stripe Webhooks"]
    end

    LP -->|Download .exe| Desktop
    GLOGIN <-->|Google id_token / JWT| API
    ADMIN <-->|Admin API + JWT| API
    CORE_D <-->|Sync & Entitlements + JWT| API
    API <-->|Verify Token| GOOGLE
    API <-->|Prisma Client| PG
    PAY -->|Webhook| API
```
