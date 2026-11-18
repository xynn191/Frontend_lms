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
  Loader2,
  AlertCircle,
  Plus,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  UsersRound,
  CircleCheck,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";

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

const dummyTeacherStats: TeacherDashboardStats = {
  total_classes: 4,
  total_subjects: 2,
  total_materials: 18,
  total_tasks: 12,
  total_assessments: 5,
  pending_submissions: 9,
};

const dummyWeeklyActivity = [
  { day: "Sen", value: 72 }, { day: "Sel", value: 88 }, { day: "Rab", value: 64 },
  { day: "Kam", value: 91 }, { day: "Jum", value: 78 }, { day: "Sab", value: 42 },
];

export default function GuruDashboardPage() {
  const stats = dummyTeacherStats;
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      setError("");
      try {
        const csRes = await apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects");
        if (!ignore) {
          setClassSubjects(csRes.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Gagal memuat data dashboard.");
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

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#006ADB]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Dashboard Guru</h1>
          <p className="text-sm text-[#475569]">
            Selamat datang kembali! Kelola pembelajaran, materi, tugas, dan penilaian siswa Anda.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/guru/materi"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#006ADB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0058B6] transition-colors"
          >
            <Plus className="h-4 w-4" /> Tambah Materi
          </Link>
          <Link
            href="/dashboard/guru/tugas"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] shadow-sm hover:bg-[#F8FAFC] transition-colors"
          >
            <Plus className="h-4 w-4" /> Buat Tugas
          </Link>
          <Link
            href="/dashboard/guru/assessment"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] shadow-sm hover:bg-[#F8FAFC] transition-colors"
          >
            <Plus className="h-4 w-4" /> Buat Assessment
          </Link>
        </div>
      </div>

      {/* Alert Banner Pending Submissions */}
      {stats.pending_submissions > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 shadow-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold text-sm">
                Terdapat {stats.pending_submissions} pengumpulan tugas menunggu penilaian!
              </p>
              <p className="text-xs text-amber-700">Segera periksa dan berikan nilai serta umpan balik kepada siswa.</p>
            </div>
          </div>
          <Link
            href="/dashboard/guru/tugas"
            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 transition-colors"
          >
            Periksa Sekarang <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Kelas Diampu</span>
            <div className="rounded-lg bg-[#EBF3FC] p-2 text-[#006ADB]">
              <Library className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">{stats.total_classes}</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Mata Pelajaran</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">{stats.total_subjects}</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Total Materi</span>
            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">{stats.total_materials}</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Total Tugas</span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <ClipboardList className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">{stats.total_tasks}</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Assessment</span>
            <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
              <GraduationCap className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">{stats.total_assessments}</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Perlu Dinilai</span>
            <div className="rounded-lg bg-rose-50 p-2 text-rose-600">
              <LineChart className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-rose-600">{stats.pending_submissions}</p>
        </div>
      </div>

      <section className="grid gap-5 xl:grid-cols-3">
        <article className="card overflow-hidden xl:col-span-2">
          <div className="flex flex-col gap-4 border-b border-[#E2E8F0] px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
            <div><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EBF3FC] text-[#006ADB]"><TrendingUp className="h-4 w-4" /></span><div><h2 className="card-title">Kinerja Pembelajaran</h2><p className="mt-0.5 text-xs text-[#64748B]">Aktivitas kelas dalam 7 hari terakhir</p></div></div></div>
            <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#475569]"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Diperbarui hari ini</div>
          </div>
          <div className="grid gap-6 px-5 py-6 sm:px-6 md:grid-cols-[minmax(0,1fr)_11rem]">
            <div><div className="flex items-end gap-3"><p className="text-3xl font-bold tracking-tight text-[#0F172A]">84%</p><span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"><TrendingUp className="h-3.5 w-3.5" /> 6,4%</span></div><p className="mt-1 text-sm text-[#64748B]">Rata-rata penyelesaian tugas</p><div className="mt-6 grid h-36 grid-cols-6 items-end gap-2 border-b border-dashed border-[#CBD5E1] sm:gap-3">{dummyWeeklyActivity.map((item) => <div key={item.day} className="group flex h-full flex-col justify-end"><div className="relative rounded-t-md bg-[#006ADB] transition-all group-hover:bg-[#0058B6]" style={{ height: `${item.value}%` }}><span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold text-[#475569]">{item.value}%</span></div><span className="pt-2 text-center text-xs text-[#64748B]">{item.day}</span></div>)}</div></div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"><p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">Insight minggu ini</p><div className="mt-4 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#006ADB] shadow-sm"><CircleCheck className="h-5 w-5" /></div><div><p className="text-lg font-bold text-[#0F172A]">+18</p><p className="text-xs text-[#64748B]">tugas selesai</p></div></div><div className="mt-4 border-t border-[#E2E8F0] pt-4"><p className="text-xs leading-5 text-[#475569]">Aktivitas tertinggi terjadi pada hari Kamis.</p></div></div>
          </div>
        </article>
        <aside className="card card-padding">
          <div className="flex items-center justify-between"><div><h2 className="card-title">Status Penilaian</h2><p className="mt-1 text-xs text-[#64748B]">Data dummy minggu ini</p></div><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EBF3FC] text-[#006ADB]"><UsersRound className="h-4 w-4" /></span></div>
          <div className="mt-6 space-y-4"><div><div className="mb-2 flex items-center justify-between text-sm"><span className="text-[#475569]">Sudah dinilai</span><span className="font-semibold text-[#0F172A]">36 <span className="font-normal text-[#94A3B8]">/ 45</span></span></div><div className="h-2 overflow-hidden rounded-full bg-[#EBF3FC]"><div className="h-full w-[80%] rounded-full bg-[#006ADB]" /></div></div><div><div className="mb-2 flex items-center justify-between text-sm"><span className="text-[#475569]">Menunggu dinilai</span><span className="font-semibold text-[#0F172A]">9</span></div><div className="h-2 overflow-hidden rounded-full bg-amber-100"><div className="h-full w-[20%] rounded-full bg-amber-500" /></div></div></div>
          <div className="mt-6 rounded-lg border border-[#BCD9F9] bg-[#EBF3FC] p-3"><p className="text-xs font-semibold text-[#00264F]">Prioritas hari ini</p><p className="mt-1 text-xs leading-5 text-[#475569]">Selesaikan penilaian 9 pengumpulan agar seluruh kelas terbarui.</p></div>
        </aside>
      </section>

      {/* Class Subjects Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0F172A]">Kelas & Mata Pelajaran Saya</h2>
          <Link href="/dashboard/guru/kelas" className="text-xs font-semibold text-[#006ADB] hover:underline">
            Lihat Semua Kelas
          </Link>
        </div>

        {classSubjects.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
            Belum ada penugasan kelas yang diberikan oleh Admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classSubjects.map((cs) => (
              <div
                key={cs.ID}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition-all hover:border-[#006ADB] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#EBF3FC] px-2.5 py-1 text-xs font-semibold text-[#006ADB]">
                      {cs.Class.Major?.Code || "Umum"}
                    </span>
                    <span className="text-xs font-medium text-[#64748B]">ID #{cs.ID}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#0F172A]">{cs.Class.Name}</h3>
                  <p className="mt-1 text-sm font-medium text-[#475569]">{cs.Subject.Name}</p>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">Kode Mapel: {cs.Subject.Code}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                  <span className="inline-flex items-center text-xs font-medium text-emerald-600">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Aktif
                  </span>
                  <Link
                    href={`/dashboard/guru/materi?class_subject_id=${cs.ID}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#006ADB] hover:underline"
                  >
                    Kelola Materi & Tugas <ArrowRight className="h-3.5 w-3.5" />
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
