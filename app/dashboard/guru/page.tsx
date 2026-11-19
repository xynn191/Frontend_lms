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
          <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FDF8EE] via-white to-[#FFF0F3] border border-[#E5B869]/40 px-3 py-1 text-xs font-bold text-[#A8791E] mb-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#C59B27]" />
            <span>Workspace Pendidik</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#260D14]">
            Dashboard Guru
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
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
            <Plus className="h-3.5 w-3.5 text-[#982040]" />
            <span>Buat Tugas</span>
          </Link>
          <Link
            href="/dashboard/guru/assessment"
            className="btn btn-outline text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-purple-600" />
            <span>Buat Kuis</span>
          </Link>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Pending Submissions Alert Banner */}
      {Boolean(stats && stats.pending_submissions > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/50 p-5 text-amber-950 shadow-xs">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-amber-900">
                Terdapat {stats?.pending_submissions} Pengumpulan Tugas Menunggu Penilaian!
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                Segera periksa dan berikan skor serta umpan balik apresiatif kepada siswa Anda.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/guru/tugas"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-amber-700 transition-colors shrink-0"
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
          <div className="card card-gold p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A8791E]">
                Kelas Diampu
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF8EE] text-[#C59B27] border border-[#E5B869]/40 shadow-2xs">
                <Library className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <p className="text-2xl font-extrabold text-[#260D14]">{stats?.total_classes ?? 0}</p>
              <span className="rounded-sm bg-[#FDF8EE] border border-[#E5B869]/30 px-1 py-0.2 text-[8px] font-bold text-[#A8791E]">
                ★ Utama
              </span>
            </div>
            <span className="text-[10px] text-[#A8791E] font-semibold mt-1 block">Rombel aktif diampu</span>
          </div>

          {/* Mata Pelajaran */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Mata Pelajaran
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F3] text-[#982040]">
                <BookOpen className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#260D14]">{stats?.total_subjects ?? 0}</p>
            <span className="text-[10px] text-[#982040] font-semibold mt-1 block">Kurikulum 2026</span>
          </div>

          {/* Total Materi */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Bahan Ajar
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <FileText className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#260D14]">{stats?.total_materials ?? 0}</p>
            <span className="text-[10px] text-purple-600 font-semibold mt-1 block">Materi terbit</span>
          </div>

          {/* Total Tugas */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Penugasan
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F3] text-[#982040]">
                <ClipboardList className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#260D14]">{stats?.total_tasks ?? 0}</p>
            <span className="text-[10px] text-[#982040] font-semibold mt-1 block">Tugas aktif</span>
          </div>

          {/* Assessment */}
          <div className="card p-4.5 card-hover">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Kuis / Ujian
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#260D14]">{stats?.total_assessments ?? 0}</p>
            <span className="text-[10px] text-orange-600 font-semibold mt-1 block">Auto-grading</span>
          </div>

          {/* Pending Submissions */}
          <div className="card p-4.5 card-hover border-rose-200 bg-rose-50/20">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                Perlu Nilai
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <LineChart className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-rose-600">{stats?.pending_submissions ?? 0}</p>
            <span className="text-[10px] text-rose-500 font-semibold mt-1 block">Tugas siswa</span>
          </div>
        </div>
      )}

      {/* Visual Analytics & Status Progress */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Weekly Activity SVG Bar Chart (2 cols) */}
        <div className="card p-6 xl:col-span-2 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E8F0] pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F3] text-[#982040]">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#260D14]">Partisipasi Belajar Siswa</h2>
                <p className="text-xs text-[#64748B]">Tingkat keaktifan siswa dalam 7 hari terakhir</p>
              </div>
            </div>
            <span className="badge badge-primary text-xs">Pekan Berjalan</span>
          </div>

          <div className="grid gap-6 sm:grid-cols-[1fr_13rem] items-center">
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-extrabold text-[#260D14]">84%</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <TrendingUp className="h-3.5 w-3.5" /> +6.4% dari pekan lalu
                </span>
              </div>
              <p className="text-xs text-[#64748B]">Rata-rata penyelesaian penugasan dan kuis tepat waktu</p>

              {/* Interactive Area Chart */}
              <div className="mt-4 pt-2 border-b border-[#E2E8F0] pb-2">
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
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between h-full">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Insight Pengajar
                </span>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#982040] shadow-2xs">
                    <CircleCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-lg font-extrabold text-[#260D14] block leading-none">
                      +18 Tugas
                    </span>
                    <span className="text-[11px] text-[#64748B]">dikumpulkan kemarin</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
                <p className="text-xs text-[#475569] leading-relaxed">
                  Puncak pengumpulan terjadi di hari <strong>Kamis</strong>. Pastikan deadline berikutnya disesuaikan.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Penilaian (1 col) */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-4">
              <div>
                <h3 className="text-base font-bold text-[#260D14]">Status Penilaian</h3>
                <p className="text-xs text-[#64748B]">Progres evaluasi tugas kelas</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F3] text-[#982040]">
                <PieChart className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-[#475569]">Sudah Dinilai</span>
                  <span className="text-[#260D14]">36 / 45 Siswa (80%)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#FFF0F3] overflow-hidden">
                  <div className="h-full rounded-full bg-[#982040] w-[80%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-rose-600">Menunggu Dinilai</span>
                  <span className="text-rose-600 font-bold">9 Pengumpulan (20%)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-rose-100 overflow-hidden">
                  <div className="h-full rounded-full bg-rose-500 w-[20%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#FECDD6] bg-[#FFF0F3]/60 p-3.5">
            <span className="text-xs font-bold text-[#260D14] block">Tindakan Direkomendasikan:</span>
            <p className="text-xs text-[#475569] mt-1 leading-relaxed">
              Tinjau {stats?.pending_submissions ?? 0} tugas yang belum diperiksa sebelum akhir pekan agar rekap capaian siswa tetap aktual.
            </p>
            <Link
              href="/dashboard/guru/tugas"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#982040] hover:underline"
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
            <h2 className="text-lg font-bold text-[#260D14]">Kelas & Mata Pelajaran Diampu</h2>
            <p className="text-xs text-[#64748B]">Pilih rombel untuk mengelola modul materi dan evaluasi</p>
          </div>
          <Link
            href="/dashboard/guru/kelas"
            className="text-xs font-bold text-[#982040] hover:underline flex items-center gap-1"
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
                className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs transition-all duration-200 hover:border-[#982040]/50 hover:shadow-md hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#FFF0F3] px-3 py-1 text-xs font-bold text-[#982040]">
                      {cs.Class.Major?.Code || "Reguler"}
                    </span>
                    <span className="text-[11px] font-semibold text-[#94A3B8]">ID #{cs.ID}</span>
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-[#260D14] group-hover:text-[#982040] transition-colors">
                    {cs.Class.Name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#475569]">{cs.Subject.Name}</p>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">Kode Kurikulum: {cs.Subject.Code}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                  <span className="inline-flex items-center text-xs font-bold text-emerald-600">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Aktif Mengajar
                  </span>
                  <Link
                    href={`/dashboard/guru/materi?class_subject_id=${cs.ID}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#982040] hover:underline"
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
