# Product & Business Specification (EXE101 Slide Alignment)

This document aligns the EyePosture v2.0 engineering architecture with the **EXE101** product, market, and business frameworks (`Slide/Slot1.pdf` & `Slide/Slot2.pdf`).

---

## 1. Three Levels of Product (Slide 1 — Product Concept)

1. **Core Customer Value**: Protect eyesight, prevent cervical/lumbar strain, and build sustainable screen habits without sacrificing privacy.
2. **Actual Product**:
   - Lightweight **Rust (Tauri v2)** desktop app (low RAM/CPU footprint vs Electron) + **Next.js (React + TS + Tailwind)** web portal.
   - Real-time 100% on-device AI: Eye-to-Screen Distance, 3D Posture (Pitch/Roll/Slouch), ErgoBlink (EAR), 20-20-20 & Hydration reminders.
   - Player-Centered Gamification (Daily Wellness Score, Streaks, Badges).
3. **Augmented Product**:
   - 14-day offline cryptographic license grace period + multi-device sync.
   - Automated VietQR (SePay) & Global Card (Stripe) instant activation.
   - B2B Organization Admin Console with anonymized cohort health analytics.

---

## 2. Target Customer Personas (B2C & B2B)

| Segment | Persona | Pain Points | Value Delivered |
| :--- | :--- | :--- | :--- |
| **B2C — Students & Developers** | University students, software engineers (8–12h/day on screen) | Neck/back pain, dry eyes, forgetting breaks during deep focus | Fullscreen-aware non-intrusive reminders, gamified streaks, affordable 19k VND/mo |
| **B2C — Families** | Parents with school-age children studying online | Kids sitting too close to laptops/monitors | Real-time "Too Close" alerts, Family 5-device shared plan |
| **B2B — Tech Companies & Schools** | HR/Wellness Leads, IT University Labs | Employee burnout, eye strain, lack of ergonomic visibility | Seat-based Team plans, anonymized team posture/break compliance dashboard |

---

## 3. Unique Selling Propositions (USPs)

1. **100% On-Device AI Privacy**: Zero video frames or facial data ever leave the device (solves enterprise & personal webcam privacy fears).
2. **ErgoBlink + 3D Posture + Distance Combined**: Most competitors only offer simple timer popups (e.g., Stretchly) without real-time distance/blink/posture sensing.
3. **Resource-Smart Rust Desktop Core**: Tauri v2 + Rust `ResourceGovernor` (2–8 FPS scaling) eliminates the heavy memory/battery drain of Electron-based apps.
4. **Offline-First Ed25519 Licensing**: Works seamlessly on airplanes, restricted corporate networks, or unstable connections.

---

## 4. Market Sizing & Scale-Up Strategy (Slide 1 — Market Size & Scale-up)

- **PAM / TAM**: Global & SEA knowledge workers, university students, and remote learners using PCs/laptops daily.
- **SAM**: Vietnamese & SEA students, developers, and SME tech teams (millions of daily laptop users).
- **SOM**: Initial beachhead in Vietnamese universities (FPT University, IT/engineering campuses) and SME tech companies, scaling via B2B seat licenses and global Stripe self-serve.
- **Scale-up Pillars**:
  - **Technology**: Next.js (Vercel) + NestJS + PostgreSQL (Prisma) + Rust Desktop keeps marginal cloud cost near zero per active user.
  - **Distribution**: Freemium viral loop (badges/streaks) + B2B bulk seat onboarding + GitHub Releases auto-updater.

---

## 5. Business Model Canvas & Pricing Tiers

| Plan ID | Tier | Price (VND) | Price (USD) | Scope |
| :--- | :--- | :--- | :--- | :--- |
| `FREE` | Free | 0 | $0 | 20-20-20 timer, hydration, basic screen time |
| `PRO_MONTH` / `PRO_YEAR` | Pro (Personal) | 19,000 / 199,000 | $0.99 / $9.99 | Full 3D AI posture, distance, ErgoBlink, cloud sync, 3 devices |
| `PRO_LIFETIME` | Pro (Lifetime) | 299,000 | $19.99 | One-time payment, lifetime updates |
| `FAMILY_MONTH` / `FAMILY_YEAR` | Family | 49,000 / 299,000 | $4.99 / $19.99 | Up to 5 family members/devices |
| `TEAM_MONTH` / `TEAM_YEAR` | B2B Team | Custom / per seat | Custom / per seat | Org Admin Console, seat management, anonymized cohort analytics |
