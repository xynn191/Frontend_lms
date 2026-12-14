"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookMarked,
  GraduationCap,
  Library,
  Users,
  ArrowRight,
  TrendingUp,
  UserPlus,
  BookOpen,
  Layers,
  Sparkles,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { AdminDistributionChart } from "@/components/charts/AdminDistributionChart";

type Stats = {
  TotalStudents: number;
  TotalTeachers: number;
  TotalClasses: number;
  TotalSubjects: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    apiRequest<ApiResponse<Stats>>("/admin/dashboard")
      .then((response) => {
        if (!ignore) {
          setStats(response.data);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Statistik tidak dapat dimuat."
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
      title: "Data Siswa",
      desc: "Kelola rombel & profil siswa",
      href: "/dashboard/admin/siswa",
      icon: Users,
      color: "text-[#E5B869] bg-[#E5B869]/15 border border-[#E5B869]/30",
    },
    {
      title: "Data Guru",
      desc: "Akun pengajar & NIP",
      href: "/dashboard/admin/guru",
      icon: GraduationCap,
      color: "text-indigo-400 bg-indigo-500/15 border border-indigo-500/30",
    },
    {
      title: "Rombel Kelas",
      desc: "Tingkat kelas & wali kelas",
      href: "/dashboard/admin/kelas",
      icon: Library,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/30",
    },
    {
      title: "Mata Pelajaran",
      desc: "Silabus & kode mapel",
      href: "/dashboard/admin/mapel",
      icon: BookMarked,
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/15 border border-amber-500/30",
    },
    {
      title: "Kompetensi Keahlian",
      desc: "Daftar jurusan sekolah",
      href: "/dashboard/admin/jurusan",
      icon: Layers,
      color: "text-purple-400 bg-purple-500/15 border border-purple-500/30",
    },
    {
      title: "Penugasan Mengajar",
      desc: "Plotting guru ke mapel & kelas",
      href: "/dashboard/admin/penugasan",
      icon: UserPlus,
      color: "text-rose-600 dark:text-rose-400 bg-rose-500/15 border border-rose-500/30",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in text-[var(--text-primary)]">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] px-3 py-1 text-xs font-semibold text-[var(--primary)] mb-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
            <span>Admin Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Overview Administrator
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Selamat datang kembali! Pantau ringkasan data akademik dan kelola master sistem sekolah.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/admin/siswa"
            className="btn btn-primary text-xs shadow-sm hover:shadow-md ring-1 ring-[#E5B869]/35 hover:ring-[#E5B869]"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tambah Data Siswa</span>
          </Link>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-950/40 p-4 text-red-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* 4 Stat Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Total Siswa - Featured Gold Card */}
          <div className="card card-gold-glass p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A8791E] dark:text-[#E5B869]">
                Total Siswa
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5B869]/15 text-[#A8791E] dark:text-[#E5B869] border border-[#E5B869]/30 shadow-2xs">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <p className="text-3xl font-extrabold text-[var(--text-primary)]">
                {stats?.TotalStudents?.toLocaleString("id-ID") ?? 0}
              </p>
              <span className="rounded-sm bg-[#E5B869]/20 border border-[#E5B869]/40 px-1.5 py-0.2 text-[9px] font-bold text-[#A8791E] dark:text-[#E5B869]">
                ★ Utama
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-medium">
              <TrendingUp className="h-3.5 w-3.5 text-[#E5B869]" />
              <span>Siswa aktif terdaftar</span>
            </div>
          </div>

          {/* Total Guru - Highlight Liquid Wine */}
          <div className="card bg-[var(--primary-soft)] dark:bg-gradient-to-br dark:from-[#982040]/30 dark:to-[#18080C]/80 border-[var(--primary-border)] dark:border-white/15 p-5 transition-transform duration-200 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] dark:text-rose-200/80">
                Total Guru
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/60 dark:bg-white/10 text-[var(--primary)] dark:text-white backdrop-blur-xs border border-[var(--primary-border)] dark:border-white/15">
                <GraduationCap className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-3xl font-extrabold text-[var(--text-primary)]">
              {stats?.TotalTeachers?.toLocaleString("id-ID") ?? 0}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-medium">
              <span className="h-2 w-2 rounded-full bg-rose-500 inline-block" />
              <span>Pendidik berlisensi</span>
            </div>
          </div>

          {/* Total Kelas - Clean Glass Card */}
          <div className="card p-5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Rombongan Belajar
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] dark:bg-[#982040]/15 text-[var(--primary)] dark:text-rose-300 border border-[var(--primary-border)] dark:border-[#982040]/30">
                <Library className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-3xl font-extrabold text-[var(--text-primary)]">
              {stats?.TotalClasses?.toLocaleString("id-ID") ?? 0}
            </p>
            <div className="mt-2 flex items-center gap-1 text-xs text-[var(--text-secondary)] font-semibold">
              <span>Kelas reguler & kejuruan</span>
            </div>
          </div>

          {/* Mata Pelajaran - Clean Glass Card */}
          <div className="card p-5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Mata Pelajaran
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] dark:bg-[#982040]/15 text-[var(--primary)] dark:text-rose-300 border border-[var(--primary-border)] dark:border-[#982040]/30">
                <BookMarked className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-3xl font-extrabold text-[var(--text-primary)]">
              {stats?.TotalSubjects?.toLocaleString("id-ID") ?? 0}
            </p>
            <div className="mt-2 flex items-center gap-1 text-xs text-[var(--text-secondary)] font-semibold">
              <span>Kurikulum aktif</span>
            </div>
          </div>
        </div>
      )}

      {/* Visual Analytics & Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Chart Widget (2 Cols) */}
        <div className="lg:col-span-2 card p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#E5B869]" />
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Distribusi Entitas Akademik
                </h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Perbandingan kuantitas data master sekolah yang terhubung
              </p>
            </div>
            <span className="badge badge-gold text-xs shadow-2xs">
              <Sparkles className="h-3 w-3 text-[#E5B869] mr-1" />
              Aktual Realtime
            </span>
          </div>

          {/* Interactive Recharts Bar Chart */}
          <div className="pt-2 border-b border-[var(--border-subtle)] pb-4">
            <AdminDistributionChart
              data={[
                {
                  name: "Siswa",
                  count: stats?.TotalStudents ?? 0,
                  color: "#E5B869",
                  desc: "Peserta didik aktif terdaftar",
                },
                {
                  name: "Guru",
                  count: stats?.TotalTeachers ?? 0,
                  color: "#982040",
                  desc: "Tenaga pendidik terverifikasi",
                },
                {
                  name: "Rombel Kelas",
                  count: stats?.TotalClasses ?? 0,
                  color: "#F43F5E",
                  desc: "Rombongan belajar aktif",
                },
                {
                  name: "Mata Pelajaran",
                  count: stats?.TotalSubjects ?? 0,
                  color: "#38BDF8",
                  desc: "Mata pelajaran kurikulum",
                },
              ]}
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Sumber: Database Veyora Akademik</span>
            <span className="text-[#A8791E] dark:text-[#E5B869] font-semibold">● Terverifikasi Sistem</span>
          </div>
        </div>

        {/* System Summary Card (1 Col) */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] dark:text-[#E5B869] border border-[var(--primary-border)] dark:border-[#982040]/30 mb-4 shadow-2xs">
              <BookOpen className="h-6 w-6 stroke-[1.75]" />
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              Kesiapan Operasional Sekolah
            </h3>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              Seluruh data master saling terhubung. Pastikan setiap mata pelajaran telah
              ditugaskan ke guru pengajar agar proses belajar siswa dapat berlangsung tanpa kendala.
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Tahun Akademik:</span>
              <span className="font-bold text-[var(--text-primary)]">2026/2027 Ganjil</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Metode Penilaian:</span>
              <span className="font-bold text-[#A8791E] dark:text-[#E5B869]">Auto-Grading & Manual</span>
            </div>
            <Link
              href="/dashboard/admin/penugasan"
              className="mt-2 flex items-center justify-center gap-1.5 w-full rounded-xl bg-gradient-to-r from-[#982040] to-[#70162E] border border-white/15 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:brightness-110 hover:shadow-lg"
            >
              <span>Atur Penugasan Guru</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Akses Menu Cepat</h2>
          <span className="text-xs text-[var(--text-secondary)]">Navigasi langsung ke modul manajemen</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((qa, i) => {
            const Icon = qa.icon;
            return (
              <Link
                key={i}
                href={qa.href}
                className="card group flex items-center justify-between p-4.5 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${qa.color} shadow-2xs group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[#E5B869] transition-colors">
                      {qa.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">{qa.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[#E5B869] group-hover:translate-x-1 transition-all" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
