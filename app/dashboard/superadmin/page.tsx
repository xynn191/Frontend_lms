"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  GraduationCap,
  LineChart,
  Settings,
  ArrowRight,
  Sparkles,
  AlertCircle,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard } from "@/components/ui/Skeleton";

type SuperadminStats = {
  total_admin: number;
  total_siswa: number;
  total_guru: number;
  total_kurikulum: number;
  total_kepsek: number;
  total_users: number;
};

export default function SuperadminDashboardPage() {
  const [stats, setStats] = useState<SuperadminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    apiRequest<ApiResponse<SuperadminStats>>("/superadmin/dashboard")
      .then((response) => {
        if (!ignore) {
          setStats(response.data);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Statistik pengguna tidak dapat dimuat."
          );
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const quickActions = [
    {
      title: "Data Administrator",
      desc: "Kelola akun admin pengelola sekolah",
      href: "/dashboard/superadmin/admin",
      icon: ShieldCheck,
      color: "text-[#E5B869] bg-[#E5B869]/15 border border-[#E5B869]/30",
    },
    {
      title: "Data Siswa",
      desc: "Kelola akun dan NISN seluruh siswa",
      href: "/dashboard/superadmin/siswa",
      icon: Users,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/30",
    },
    {
      title: "Data Guru",
      desc: "Kelola akun dan NIP tenaga pendidik",
      href: "/dashboard/superadmin/guru",
      icon: GraduationCap,
      color: "text-indigo-400 bg-indigo-500/15 border border-indigo-500/30",
    },
    {
      title: "Tim Kurikulum",
      desc: "Kelola akun monitoring akademik",
      href: "/dashboard/superadmin/kurikulum",
      icon: LineChart,
      color: "text-sky-400 bg-sky-500/15 border border-sky-500/30",
    },
    {
      title: "Kepala Sekolah",
      desc: "Kelola akun eksekutif pimpinan sekolah",
      href: "/dashboard/superadmin/kepsek",
      icon: Settings,
      color: "text-purple-400 bg-purple-500/15 border border-purple-500/30",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E5B869]/15 border border-[#E5B869]/30 px-3 py-1 text-xs font-semibold text-[#E5B869] mb-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
            <span>Superadmin Command Center</span>
            <span className="rounded-xs bg-[#E5B869]/25 px-1 py-0.2 text-[9px] font-bold text-[var(--gold-text)] border border-[#E5B869]/40 ml-1">
              Hidden Role
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-display">
            Tata Kelola Seluruh Pengguna
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Pusat manajemen akun tingkat tertinggi. Mengelola seluruh pengguna sekolah: Admin, Siswa, Guru, Kurikulum, dan Kepala Sekolah.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/superadmin/admin"
            className="btn btn-primary text-xs shadow-sm hover:shadow-md ring-1 ring-[#E5B869]/35 hover:ring-[#E5B869]"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tambah Administrator</span>
          </Link>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-[var(--danger-bg)] p-4 text-[var(--danger-text)]">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* 5 Stat Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {/* Total Administrator - Featured Gold Card */}
          <div className="card card-gold-glass p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#E5B869]">
                Administrator
              </span>
              <div className="rounded-xl bg-[#E5B869]/20 p-2 text-[#E5B869] border border-[#E5B869]/40">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] kpi-number">
                {stats?.total_admin ?? 0}
              </span>
              <span className="text-xs text-[var(--text-muted)]">Akun Admin</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Pengelola operasional sekolah
            </p>
          </div>

          {/* Total Guru */}
          <div className="card p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Tenaga Pendidik
              </span>
              <div className="rounded-xl bg-indigo-500/15 p-2 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                <GraduationCap className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] kpi-number">
                {stats?.total_guru ?? 0}
              </span>
              <span className="text-xs text-[var(--text-muted)]">Guru</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Pengajar aktif terdaftar
            </p>
          </div>

          {/* Total Siswa */}
          <div className="card p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Peserta Didik
              </span>
              <div className="rounded-xl bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] kpi-number">
                {stats?.total_siswa ?? 0}
              </span>
              <span className="text-xs text-[var(--text-muted)]">Siswa</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Siswa aktif seluruh rombel
            </p>
          </div>

          {/* Total Kurikulum */}
          <div className="card p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Kurikulum
              </span>
              <div className="rounded-xl bg-sky-500/15 p-2 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                <LineChart className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] kpi-number">
                {stats?.total_kurikulum ?? 0}
              </span>
              <span className="text-xs text-[var(--text-muted)]">Akun</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Monitoring capaian belajar
            </p>
          </div>

          {/* Total Kepala Sekolah */}
          <div className="card p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Kepala Sekolah
              </span>
              <div className="rounded-xl bg-purple-500/15 p-2 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                <Settings className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] kpi-number">
                {stats?.total_kepsek ?? 0}
              </span>
              <span className="text-xs text-[var(--text-muted)]">Akun</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Pimpinan eksekutif sekolah
            </p>
          </div>
        </div>
      )}

      {/* Role Summary Banner */}
      <div className="card p-6 border border-[#E5B869]/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-[#982040]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E5B869]/15 border border-[#E5B869]/30 text-[var(--gold-text)]">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)] font-display">
                Total {stats?.total_users ?? 0} Pengguna Terdaftar dalam Sistem
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Role Superadmin difokuskan secara murni untuk mengelola otoritas dan akun pengguna tanpa menu Master Data (Jurusan, Kelas, Mapel).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--success-bg)] border border-emerald-500/30 text-[var(--success-text)]">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Sistem Pengguna Aman & Terisolasi
            </span>
          </div>
        </div>
      </div>

      {/* Quick Action Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)] font-display flex items-center gap-2">
            <span>Akses Cepat Pengelolaan Akun</span>
          </h2>
          <span className="text-xs text-[var(--text-muted)]">5 Entitas Pengguna</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                href={action.href}
                className="card p-5 group flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#982040]/60 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-2.5 ${action.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[var(--text-primary)]" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)] font-display">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {action.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center text-xs font-semibold text-[var(--gold-text)] group-hover:text-[var(--primary)] dark:group-hover:text-white transition-colors">
                  <span>Buka Kelola</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
