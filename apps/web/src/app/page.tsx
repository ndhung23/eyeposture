'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  Lock,
  MonitorDown,
  Shield,
} from 'lucide-react';
import type {
  Locale,
  SubscriptionPlanDto,
  UserProfileDto,
} from '@eyeposture/shared-types';
import { getDictionary } from '@eyeposture/i18n';
import { Navbar } from '@/components/Navbar';

const FALLBACK_PLANS: SubscriptionPlanDto[] = [
  {
    id: 'FREE',
    tier: 'FREE',
    interval: 'free',
    nameVi: 'Gói Miễn Phí',
    nameEn: 'Free Plan',
    priceVnd: 0,
    priceUsd: '0.00',
    maxDevices: 1,
    isActive: true,
  },
  {
    id: 'PRO_MONTH',
    tier: 'PRO',
    interval: 'month',
    nameVi: 'Gói Cá nhân (1 Tháng)',
    nameEn: 'Pro Personal (1 Month)',
    priceVnd: 19000,
    priceUsd: '0.99',
    maxDevices: 3,
    isActive: true,
  },
  {
    id: 'PRO_YEAR',
    tier: 'PRO',
    interval: 'year',
    nameVi: 'Gói Cá nhân (1 Năm)',
    nameEn: 'Pro Personal (1 Year)',
    priceVnd: 199000,
    priceUsd: '9.99',
    maxDevices: 3,
    isActive: true,
  },
  {
    id: 'FAMILY_MONTH',
    tier: 'FAMILY',
    interval: 'month',
    nameVi: 'Gói Gia đình (5 thiết bị)',
    nameEn: 'Family Plan (5 devices)',
    priceVnd: 49000,
    priceUsd: '4.99',
    maxDevices: 5,
    isActive: true,
  },
];

export default function HomePage() {
  const [locale, setLocale] = useState<Locale>('vi');
  const [user, setUser] = useState<UserProfileDto | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlanDto[]>(FALLBACK_PLANS);

  const dict = getDictionary(locale);
  const exeUrl =
    process.env.NEXT_PUBLIC_EXE_DOWNLOAD_URL ??
    'https://github.com/eyeposture/eyeposture/releases/latest/download/EyePosture-Setup.exe';

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});

    const apiBase =
      process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api/v1';
    fetch(`${apiBase.replace(/\/$/, '')}/plans`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlans(data);
        }
      })
      .catch(() => {});
  }, []);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-[#f7f9f8] text-slate-900">
      <Navbar
        locale={locale}
        onLocaleChange={setLocale}
        user={user}
        onLogout={handleLogout}
      />

      {/* Hero Section: Asymmetric 2-column split */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-7">
            <p className="mb-4 inline-flex items-center gap-2 rounded-md border border-teal-700/20 bg-teal-50 px-3 py-1 text-xs font-semibold tracking-wide text-teal-800">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              {dict.hero.eyebrow}
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              {dict.hero.title}
            </h1>
            <p className="mt-5 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">
              {dict.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={exeUrl}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-teal-800"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {dict.hero.downloadExe}
              </a>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-50"
              >
                {dict.hero.exploreFeatures}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-4 text-xs font-medium text-slate-500">
              {dict.hero.downloadMeta}
            </p>
          </div>

          {/* Right column: Technical Telemetry Spec Card (not generic mockup) */}
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-slate-900 p-6 text-slate-100">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <MonitorDown
                    className="h-4 w-4 text-teal-400"
                    aria-hidden="true"
                  />
                  <span className="font-display text-sm font-semibold">
                    Desktop Runtime Telemetry
                  </span>
                </div>
                <span className="rounded bg-teal-900/70 px-2 py-0.5 text-xs font-medium text-teal-300">
                  ON-DEVICE
                </span>
              </div>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-baseline justify-between border-b border-slate-800/80 pb-3">
                  <dt className="text-slate-400">Eye-to-Screen Baseline</dt>
                  <dd className="font-display font-semibold text-white">
                    60 cm (Alert &lt; 48 cm)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-b border-slate-800/80 pb-3">
                  <dt className="text-slate-400">Posture Signals</dt>
                  <dd className="font-display font-semibold text-white">
                    Pitch / Roll / Slouch ΔY
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-b border-slate-800/80 pb-3">
                  <dt className="text-slate-400">ErgoBlink Threshold</dt>
                  <dd className="font-display font-semibold text-white">
                    EAR &lt; 0.22 • 7s Stare Guard
                  </dd>
                </div>
                <div className="flex items-baseline justify-between">
                  <dt className="text-slate-400">Cloud Video Upload</dt>
                  <dd className="font-display font-semibold text-teal-400">
                    0 bytes
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-start gap-2 rounded-md bg-slate-800/70 p-3 text-xs text-slate-300">
                <Lock
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400"
                  aria-hidden="true"
                />
                <span>{dict.hero.privacyNote}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section: Editorial numbered specification list (no 3-col icon slop) */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {dict.features.heading}
          </h2>
          <p className="mt-3 text-base text-slate-600">
            {dict.features.subheading}
          </p>
        </div>

        <div className="mt-10 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {dict.features.items.map((item) => (
            <div
              key={item.code}
              className="grid gap-4 p-6 md:grid-cols-12 md:items-center"
            >
              <div className="font-display text-xs font-bold tracking-wider text-teal-700 md:col-span-3">
                {item.code}
              </div>
              <div className="md:col-span-6">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
              <div className="md:col-span-3 md:text-right">
                <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {item.metric}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {dict.architecture.heading}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {dict.architecture.subheading}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
            {dict.architecture.points.map((pt) => (
              <div
                key={pt.label}
                className="rounded-lg border border-slate-200 bg-[#f7f9f8] p-4"
              >
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {pt.label}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pt.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {dict.pricing.heading}
          </h2>
          <p className="mt-3 text-base text-slate-600">
            {dict.pricing.subheading}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {plans.slice(0, 4).map((plan) => {
            const isHighlighted = plan.id === 'PRO_YEAR';
            const priceLabel =
              plan.priceVnd === 0
                ? dict.pricing.freeLabel
                : locale === 'vi'
                  ? `${plan.priceVnd.toLocaleString('vi-VN')} ₫`
                  : `$${plan.priceUsd}`;
            const intervalLabel =
              plan.interval === 'month'
                ? dict.pricing.perMonth
                : plan.interval === 'year'
                  ? dict.pricing.perYear
                  : plan.interval === 'lifetime'
                    ? dict.pricing.oneTime
                    : '';

            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-lg border p-6 ${
                  isHighlighted
                    ? 'border-teal-700 bg-white ring-1 ring-teal-700'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-teal-700">
                      {plan.tier}
                    </span>
                    <span className="text-xs text-slate-500">
                      {plan.maxDevices} {dict.pricing.devices}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
                    {locale === 'vi' ? plan.nameVi : plan.nameEn}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-2xl font-bold text-slate-900">
                      {priceLabel}
                    </span>
                    {intervalLabel && (
                      <span className="text-xs text-slate-500">
                        {intervalLabel}
                      </span>
                    )}
                  </div>
                </div>

                <a
                  href={exeUrl}
                  className={`mt-6 inline-flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold transition-colors duration-150 ${
                    isHighlighted
                      ? 'bg-teal-700 text-white hover:bg-teal-800'
                      : 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {dict.pricing.ctaDownload}
                </a>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span>{dict.footer.rights}</span>
          <span>{dict.footer.localPrivacy}</span>
        </div>
      </footer>
    </div>
  );
}
