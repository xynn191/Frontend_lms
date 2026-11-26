"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ClipboardList,
  FileText,
  GraduationCap,
  Library,
  LineChart,
  AlertCircle,
  Plus,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  CircleCheck,
  Sparkles,
  PieChart,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { GuruWeeklyActivityChart } from "@/components/charts/GuruWeeklyActivityChart";

type TeacherDashboardStats = {
  total_classes: number;
  total_subjects: number;
  total_materials: number;
  total_tasks: number;
  total_assessments: number;
  pending_submissions: number;
};

type ClassSubject = {
  ID: number;
  Class: { ID: number; Name: string; Major?: { Code: string } };
  Subject: { ID: number; Code: string; Name: string };
};

export default function GuruDashboardPage() {
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null);
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      setError("");
      try {
        const [statsRes, csRes] = await Promise.all([
          apiRequest<ApiResponse<TeacherDashboardStats>>("/teacher/dashboard"),
          apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
        ]);
        if (!ignore) {
          setStats(statsRes.data);
          setClassSubjects(csRes.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Gagal memuat data dashboard guru.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }
    void loadData();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#982040]/15 border border-[#982040]/30 px-3 py-1 text-xs font-bold text-rose-300 mb-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
            <span>Workspace Pendidik</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Dashboard Guru
          </h1>
          <p className="text-sm text-[#E2D9DC]/75 mt-0.5">
            Kelola kegiatan belajar, publikasikan materi, evaluasi tugas, dan rancang asesmen kelas.
          </p>
        </div>

        {/* Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/guru/materi"
            className="btn btn-primary text-xs shadow-xs hover:shadow-sm ring-1 ring-[#E5B869]/30 hover:ring-[#E5B869]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Materi</span>
          </Link>
          <Link
            href="/dashboard/guru/tugas"
            className="btn btn-outline text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-rose-300" />
            <span>Buat Tugas</span>
          </Link>
          <Link
            href="/dashboard/guru/assessment"
            className="btn btn-outline text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-purple-300" />
            <span>Buat Kuis</span>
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

      {/* Pending Submissions Alert Banner */}
      {Boolean(stats && stats.pending_submissions > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-950/40 to-orange-950/30 p-5 text-amber-200 shadow-md">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-amber-200">
                Terdapat {stats?.pending_submissions} Pengumpulan Tugas Menunggu Penilaian!
              </p>
              <p className="text-xs text-amber-300/80 mt-0.5">
                Segera periksa dan berikan skor serta umpan balik apresiatif kepada siswa Anda.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/guru/tugas"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-amber-500 transition-colors shrink-0"
          >
            <span>Beri Nilai Sekarang</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* 6 Stat Summary Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {/* Kelas Diampu - Featured Gold Card */}
          <div className="card card-gold-glass p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E5B869]">
                Kelas Diampu
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5B869]/15 text-[#E5B869] border border-[#E5B869]/40 shadow-2xs">
                <Library className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <p className="text-2xl font-extrabold text-white">{stats?.total_classes ?? 0}</p>
              <span className="rounded-sm bg-[#E5B869]/20 border border-[#E5B869]/30 px-1 py-0.2 text-[8px] font-bold text-[#E5B869]">
                ★ Utama
              </span>
            </div>
            <span className="text-[10px] text-[#E5B869] font-semibold mt-1 block">Rombel aktif diampu</span>
          </div>

          {/* Mata Pelajaran */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9C8E93]">
                Mata Pelajaran
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#982040]/15 text-rose-300 border border-[#982040]/30">
                <BookOpen className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white">{stats?.total_subjects ?? 0}</p>
            <span className="text-[10px] text-rose-300 font-semibold mt-1 block">Kurikulum 2026</span>
          </div>

          {/* Total Materi */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9C8E93]">
                Bahan Ajar
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 border border-purple-500/30">
                <FileText className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white">{stats?.total_materials ?? 0}</p>
            <span className="text-[10px] text-purple-300 font-semibold mt-1 block">Materi terbit</span>
          </div>

          {/* Total Tugas */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9C8E93]">
                Penugasan
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#982040]/15 text-rose-300 border border-[#982040]/30">
                <ClipboardList className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white">{stats?.total_tasks ?? 0}</p>
            <span className="text-[10px] text-rose-300 font-semibold mt-1 block">Tugas aktif</span>
          </div>

          {/* Assessment */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9C8E93]">
                Kuis / Ujian
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-300 border border-orange-500/30">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white">{stats?.total_assessments ?? 0}</p>
            <span className="text-[10px] text-orange-300 font-semibold mt-1 block">Auto-grading</span>
          </div>

          {/* Pending Submissions */}
          <div className="card p-4.5 card-hover border-rose-500/30 bg-rose-950/20">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                Perlu Nilai
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30">
                <LineChart className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-rose-400">{stats?.pending_submissions ?? 0}</p>
            <span className="text-[10px] text-rose-400 font-semibold mt-1 block">Tugas siswa</span>
          </div>
        </div>
      )}

      {/* Visual Analytics & Status Progress */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Weekly Activity SVG Bar Chart (2 cols) */}
        <div className="card p-6 xl:col-span-2 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#982040]/15 text-[#E5B869] border border-[#982040]/30">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Partisipasi Belajar Siswa</h2>
                <p className="text-xs text-[#E2D9DC]/75">Tingkat keaktifan siswa dalam 7 hari terakhir</p>
              </div>
            </div>
            <span className="badge badge-primary text-xs">Pekan Berjalan</span>
          </div>

          <div className="grid gap-6 sm:grid-cols-[1fr_13rem] items-center">
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-extrabold text-white">84%</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <TrendingUp className="h-3.5 w-3.5" /> +6.4% dari pekan lalu
                </span>
              </div>
              <p className="text-xs text-[#E2D9DC]/75">Rata-rata penyelesaian penugasan dan kuis tepat waktu</p>

              {/* Interactive Area Chart */}
              <div className="mt-4 pt-2 border-b border-white/10 pb-2">
                <GuruWeeklyActivityChart
                  data={[
                    { day: "Sen", activity: 72, submissions: 14 },
                    { day: "Sel", activity: 88, submissions: 22 },
                    { day: "Rab", activity: 64, submissions: 11 },
                    { day: "Kam", activity: 95, submissions: 36 },
                    { day: "Jum", activity: 78, submissions: 19 },
                    { day: "Sab", activity: 45, submissions: 8 },
                  ]}
                />
              </div>
            </div>

            {/* Insight card */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col justify-between h-full backdrop-blur-md">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E2D9DC]/70 block">
                  Insight Pengajar
                </span>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#982040]/20 text-[#E5B869] border border-[#982040]/30 shadow-2xs">
                    <CircleCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-lg font-extrabold text-white block leading-none">
                      +18 Tugas
                    </span>
                    <span className="text-[11px] text-[#E2D9DC]/70">dikumpulkan kemarin</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10">
                <p className="text-xs text-[#E2D9DC]/75 leading-relaxed">
                  Puncak pengumpulan terjadi di hari <strong>Kamis</strong>. Pastikan deadline berikutnya disesuaikan.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Penilaian (1 col) */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Status Penilaian</h3>
                <p className="text-xs text-[#E2D9DC]/75">Progres evaluasi tugas kelas</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#982040]/15 text-[#E5B869] border border-[#982040]/30">
                <PieChart className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-[#E2D9DC]/75">Sudah Dinilai</span>
                  <span className="text-white">36 / 45 Siswa (80%)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#982040] to-rose-500 w-[80%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-rose-400">Menunggu Dinilai</span>
                  <span className="text-rose-400 font-bold">9 Pengumpulan (20%)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-rose-950/40 overflow-hidden">
                  <div className="h-full rounded-full bg-rose-500 w-[20%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#982040]/30 bg-[#982040]/15 p-3.5">
            <span className="text-xs font-bold text-white block">Tindakan Direkomendasikan:</span>
            <p className="text-xs text-[#E2D9DC]/80 mt-1 leading-relaxed">
              Tinjau {stats?.pending_submissions ?? 0} tugas yang belum diperiksa sebelum akhir pekan agar rekap capaian siswa tetap aktual.
            </p>
            <Link
              href="/dashboard/guru/tugas"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#E5B869] hover:underline"
            >
              <span>Buka modul penilaian tugas</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Class Subjects Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Kelas & Mata Pelajaran Diampu</h2>
            <p className="text-xs text-[#E2D9DC]/75">Pilih rombel untuk mengelola modul materi dan evaluasi</p>
          </div>
          <Link
            href="/dashboard/guru/kelas"
            className="text-xs font-bold text-[#E5B869] hover:underline flex items-center gap-1"
          >
            <span>Semua Rombel</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {classSubjects.length === 0 ? (
          <EmptyState
            icon={Library}
            title="Belum Ada Rombel Ditugaskan"
            description="Admin sekolah belum menambahkan penugasan kelas atau mata pelajaran untuk akun Anda. Silakan hubungi admin sekolah."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classSubjects.map((cs) => (
              <div
                key={cs.ID}
                className="glass-card group flex flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#982040]/20 border border-[#982040]/30 px-3 py-1 text-xs font-bold text-rose-300">
                      {cs.Class.Major?.Code || "Reguler"}
                    </span>
                    <span className="text-[11px] font-semibold text-[#E2D9DC]/60">ID #{cs.ID}</span>
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-white group-hover:text-[#E5B869] transition-colors">
                    {cs.Class.Name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#E2D9DC]/90">{cs.Subject.Name}</p>
                  <p className="mt-0.5 text-xs text-[#E2D9DC]/60">Kode Kurikulum: {cs.Subject.Code}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="inline-flex items-center text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Aktif Mengajar
                  </span>
                  <Link
                    href={`/dashboard/guru/materi?class_subject_id=${cs.ID}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#E5B869] hover:underline"
                  >
                    <span>Buka Kelas</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
