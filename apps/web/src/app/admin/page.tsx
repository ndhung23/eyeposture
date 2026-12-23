'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Ban,
  CheckCircle2,
  Crown,
  Search,
  ShieldAlert,
  UserCheck,
  UserCog,
} from 'lucide-react';
import type {
  AdminStatsDto,
  AdminUserRowDto,
  Locale,
  UserProfileDto,
} from '@eyeposture/shared-types';
import { getDictionary } from '@eyeposture/i18n';
import { Navbar } from '@/components/Navbar';

export default function AdminPage() {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>('vi');
  const [me, setMe] = useState<UserProfileDto | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [stats, setStats] = useState<AdminStatsDto | null>(null);
  const [users, setUsers] = useState<AdminUserRowDto[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const dict = getDictionary(locale);

  const fetchAdminData = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (roleFilter) params.set('role', roleFilter);
    if (statusFilter) params.set('isActive', statusFilter);

    const [statsRes, usersRes] = await Promise.all([
      fetch('/api/admin/stats'),
      fetch(`/api/admin/users?${params.toString()}`),
    ]);

    if (statsRes.ok) {
      setStats(await statsRes.json());
    }
    if (usersRes.ok) {
      const data = await usersRes.json();
      setUsers(data.items ?? []);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) {
          router.replace('/login');
          return;
        }
        setMe(data.user);
        setAuthChecked(true);
      })
      .catch(() => router.replace('/login'));
  }, [router]);

  useEffect(() => {
    if (me?.role === 'ADMIN') {
      fetchAdminData();
    }
  }, [me, fetchAdminData]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/');
  }

  async function updateUser(
    userId: string,
    payload: { isActive?: boolean; role?: 'USER' | 'ADMIN' },
  ) {
    setBusyId(userId);
    try {
      await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      await fetchAdminData();
    } finally {
      setBusyId(null);
    }
  }

  async function manageLicense(
    userId: string,
    status: 'ACTIVE' | 'REVOKED',
  ) {
    setBusyId(userId);
    try {
      await fetch(`/api/admin/users/${userId}/license`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: 'PRO_MONTH',
          status,
          ...(status === 'ACTIVE' ? { durationDays: 30 } : {}),
        }),
      });
      await fetchAdminData();
    } finally {
      setBusyId(null);
    }
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#f7f9f8]">
        <Navbar locale={locale} onLocaleChange={setLocale} user={null} />
      </div>
    );
  }

  if (me?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-[#f7f9f8]">
        <Navbar
          locale={locale}
          onLocaleChange={setLocale}
          user={me}
          onLogout={handleLogout}
        />
        <main className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="rounded-lg border border-slate-200 bg-white p-8">
            <ShieldAlert
              className="mx-auto h-10 w-10 text-red-600"
              aria-hidden="true"
            />
            <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
              {dict.admin.unauthorizedTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {dict.admin.unauthorizedBody}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9f8] text-slate-900">
      <Navbar
        locale={locale}
        onLocaleChange={setLocale}
        user={me}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {dict.admin.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{dict.admin.subtitle}</p>
        </div>

        {/* KPI Bar */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: dict.admin.statsTotal, value: stats?.totalUsers ?? 0 },
            { label: dict.admin.statsActive, value: stats?.activeUsers ?? 0 },
            { label: dict.admin.statsSuspended, value: stats?.suspendedUsers ?? 0 },
            { label: dict.admin.statsPaid, value: stats?.activePaidLicenses ?? 0 },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-slate-200 bg-white p-5"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {stat.label}
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-slate-900">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={dict.admin.searchPlaceholder}
              aria-label={dict.admin.searchPlaceholder}
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label={dict.admin.colRole}
            className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-teal-700 focus:outline-none"
          >
            <option value="">{dict.admin.filterAllRoles}</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={dict.admin.colStatus}
            className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-teal-700 focus:outline-none"
          >
            <option value="">{dict.admin.filterAllStatus}</option>
            <option value="true">{dict.admin.statusActive}</option>
            <option value="false">{dict.admin.statusSuspended}</option>
          </select>
        </div>

        {/* User Table */}
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">{dict.admin.colUser}</th>
                <th className="px-4 py-3">{dict.admin.colRole}</th>
                <th className="px-4 py-3">{dict.admin.colStatus}</th>
                <th className="px-4 py-3">{dict.admin.colLicense}</th>
                <th className="px-4 py-3">{dict.admin.colDevices}</th>
                <th className="px-4 py-3 text-right">{dict.admin.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    {dict.admin.emptyState}
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isBusy = busyId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {u.fullName ?? '—'}
                        </div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${
                            u.role === 'ADMIN'
                              ? 'bg-teal-50 text-teal-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {dict.admin.statusActive}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                            {dict.admin.statusSuspended}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-display text-xs font-semibold text-slate-800">
                        {u.activeTier}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{u.deviceCount}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              updateUser(u.id, { isActive: !u.isActive })
                            }
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            {u.isActive ? (
                              <>
                                <Ban className="h-3 w-3" aria-hidden="true" />
                                {dict.admin.actionSuspend}
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3 w-3" aria-hidden="true" />
                                {dict.admin.actionActivate}
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || u.id === me.id}
                            onClick={() =>
                              updateUser(u.id, {
                                role: u.role === 'ADMIN' ? 'USER' : 'ADMIN',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            <UserCog className="h-3 w-3" aria-hidden="true" />
                            {u.role === 'ADMIN'
                              ? dict.admin.actionMakeUser
                              : dict.admin.actionMakeAdmin}
                          </button>

                          {u.activeTier === 'FREE' ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => manageLicense(u.id, 'ACTIVE')}
                              className="inline-flex items-center gap-1 rounded border border-teal-700/30 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100 disabled:opacity-50"
                            >
                              <Crown className="h-3 w-3" aria-hidden="true" />
                              {dict.admin.actionGrantPro}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => manageLicense(u.id, 'REVOKED')}
                              className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              {dict.admin.actionRevokeLicense}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
