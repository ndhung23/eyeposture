'use client';

import Link from 'next/link';
import { Download, Eye, Globe, LogOut, ShieldCheck } from 'lucide-react';
import type { Locale, UserProfileDto } from '@eyeposture/shared-types';
import { getDictionary } from '@eyeposture/i18n';

interface NavbarProps {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  user: UserProfileDto | null;
  onLogout?: () => void;
}

export function Navbar({ locale, onLocaleChange, user, onLogout }: NavbarProps) {
  const dict = getDictionary(locale);
  const exeUrl =
    process.env.NEXT_PUBLIC_EXE_DOWNLOAD_URL ??
    'https://github.com/eyeposture/eyeposture/releases/latest/download/EyePosture-Setup.exe';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 transition-colors duration-150 hover:text-teal-700"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-700 text-white">
            <Eye className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            EyePosture
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <a
            href="/#features"
            className="transition-colors duration-150 hover:text-slate-900"
          >
            {dict.nav.features}
          </a>
          <a
            href="/#pricing"
            className="transition-colors duration-150 hover:text-slate-900"
          >
            {dict.nav.pricing}
          </a>
          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-teal-700 transition-colors duration-150 hover:text-teal-900"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {dict.nav.admin}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onLocaleChange(locale === 'vi' ? 'en' : 'vi')}
            aria-label="Switch language"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700 transition-colors duration-150 hover:bg-slate-100"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            {locale}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-md border border-teal-700/20 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition-colors duration-150 hover:bg-teal-100 md:hidden"
                >
                  {dict.nav.admin}
                </Link>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{dict.nav.logout}</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50"
            >
              {dict.nav.login}
            </Link>
          )}

          <a
            href={exeUrl}
            className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-3.5 py-1.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-teal-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{dict.nav.download}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
