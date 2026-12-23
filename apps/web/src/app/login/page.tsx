'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { ArrowLeft, Eye, Globe, ShieldAlert } from 'lucide-react';
import type { Locale } from '@eyeposture/shared-types';
import { getDictionary } from '@eyeposture/i18n';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, unknown>,
          ) => void;
        };
      };
    };
  }
}

export default function LoginPage() {
  const router = useRouter();
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const [locale, setLocale] = useState<Locale>('vi');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [gsiReady, setGsiReady] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
  );

  const dict = getDictionary(locale);

  useEffect(() => {
    if (googleClientId) return;
    fetch('/api/auth/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.googleClientId) {
          setGoogleClientId(data.googleClientId);
        }
      })
      .catch(() => {});
  }, [googleClientId]);

  useEffect(() => {
    if (!gsiReady || !window.google || !buttonRef.current || !googleClientId) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: async ({ credential }) => {
        if (!credential) {
          setError(dict.login.errorGeneric);
          return;
        }
        setLoading(true);
        setError(null);
        try {
          const res = await fetch('/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken: credential }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(
              data?.message === 'ACCOUNT_SUSPENDED'
                ? dict.login.errorSuspended
                : dict.login.errorGeneric,
            );
            return;
          }
          if (data.user?.role === 'ADMIN') {
            router.push('/admin');
          } else {
            router.push('/');
          }
        } catch {
          setError(dict.login.errorGeneric);
        } finally {
          setLoading(false);
        }
      },
    });

    buttonRef.current.innerHTML = '';
    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: 'outline',
      size: 'large',
      width: 320,
      text: 'continue_with',
    });
  }, [gsiReady, googleClientId, dict.login.errorGeneric, dict.login.errorSuspended, router]);

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#f7f9f8] px-4 py-8">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setGsiReady(true)}
      />

      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {dict.login.backHome}
        </Link>

        <button
          type="button"
          onClick={() => setLocale(locale === 'vi' ? 'en' : 'vi')}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold uppercase text-slate-700 hover:bg-slate-50"
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          {locale}
        </button>
      </div>

      <main className="mx-auto w-full max-w-md rounded-lg border border-slate-200 bg-white p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-700 text-white">
            <Eye className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold text-slate-900">
            EyePosture
          </span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold text-slate-900">
          {dict.login.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {dict.login.subtitle}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex min-h-[48px] items-center justify-center">
          {googleClientId ? (
            <div ref={buttonRef} className={loading ? 'opacity-60' : ''} />
          ) : (
            <div className="w-full rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Set <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in <code>.env.local</code> to render Google Sign-In.
            </div>
          )}
        </div>

        <p className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          {dict.login.googleOnlyNote}
        </p>
      </main>

      <div className="text-center text-xs text-slate-400">
        {dict.footer.rights}
      </div>
    </div>
  );
}
