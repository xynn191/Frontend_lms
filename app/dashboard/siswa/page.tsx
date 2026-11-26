"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Bell,
  Calendar,
  Award,
  TrendingUp,
  Target,
  ArrowRight,
  Sparkles,
  Clock,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { SiswaProgressChart } from "@/components/charts/SiswaProgressChart";

type StudentDashboardStats = {
  student_name?: string;
  student_nisn?: string;
  class_name?: string;
  total_subjects: number;
  total_materials: number;
  total_tasks: number;
  pending_tasks: number;
  total_assessments: number;
};

type StudentTaskItem = {
  ID: number;
  Title: string;
  Description: string;
  DueDate: string;
  ClassSubject?: {
    Subject?: { Name: string };
    Teacher?: { Name: string };
  };
  submission?: {
    ID: number;
    Score?: number | null;
  };
};

type Material = {
  ID: number;
  Title: string;
  ClassSubject?: {
    Subject?: { Name: string };
    Teacher?: { Name: string };
  };
  CreatedAt: string;
};

export default function SiswaDashboardPage() {
  const [stats, setStats] = useState<StudentDashboardStats | null>(null);
  const [tasks, setTasks] = useState<StudentTaskItem[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      setError("");
      try {
        const [statsRes, tasksRes, matRes] = await Promise.all([
          apiRequest<ApiResponse<StudentDashboardStats>>("/student/dashboard"),
          apiRequest<ApiResponse<StudentTaskItem[]>>("/student/tasks"),
          apiRequest<ApiResponse<Material[]>>("/student/materials"),
        ]);
        if (!ignore) {
          setStats(statsRes.data);
          setTasks(tasksRes.data || []);
          setMaterials(matRes.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Gagal memuat data portal siswa.");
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

  // Filter tasks to upcoming (not submitted yet, sorted by DueDate)
  const pendingTasks = tasks
    .filter((t) => !t.submission)
    .sort((a, b) => new Date(a.DueDate).getTime() - new Date(b.DueDate).getTime())
    .slice(0, 4);

  // Group materials by subject for the subjects list
  const subjectMap = new Map<string, { name: string; teacher: string; count: number }>();
  materials.forEach((m) => {
    const sName = m.ClassSubject?.Subject?.Name || "Mata Pelajaran";
    const tName = m.ClassSubject?.Teacher?.Name || "Guru Pengampu";
    if (subjectMap.has(sName)) {
      subjectMap.get(sName)!.count += 1;
    } else {
      subjectMap.set(sName, { name: sName, teacher: tName, count: 1 });
    }
  });
  const subjects = Array.from(subjectMap.values()).slice(0, 4);

  const statCards = [
    {
      title: "Mata Pelajaran",
      value: `${stats?.total_subjects ?? 0} Mapel`,
      desc: "Terdaftar aktif semester ini",
      icon: BookOpen,
      featured: "card card-gold-glass",
    },
    {
      title: "Tugas Menunggu",
      value: `${stats?.pending_tasks ?? 0} Tugas`,
      desc: "Perlu diselesaikan segera",
      icon: FileText,
      featured: "card bg-gradient-to-br from-[#982040]/35 to-[#18080C]/80 border-white/15",
    },
    {
      title: "Materi Terbit",
      value: `${stats?.total_materials ?? 0} Modul`,
      desc: "Bahan ajar siap dipelajari",
      icon: Bell,
      color: "text-purple-300",
      bg: "bg-purple-500/15 border border-purple-500/30",
    },
  ];

  const learningProgress = [
    { subject: "Pemrograman Web", score: 88, color: "bg-[#E5B869]" },
    { subject: "Basis Data", score: 82, color: "bg-[#982040]" },
    { subject: "Matematika", score: 76, color: "bg-amber-400" },
    { subject: "Bahasa Inggris", score: 91, color: "bg-emerald-400" },
  ];

  return (
    <div className="space-y-8 animate-fade-in text-[var(--text-primary)]">
      {/* Student Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] px-3 py-1 text-xs font-bold text-[var(--primary)] mb-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
            <span>Portal Siswa Veyora</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Selamat Datang, {stats?.student_name || "Peserta Didik"}!
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Kelas <strong className="text-[var(--text-primary)]">{stats?.class_name || "Kelas Siswa"}</strong> • NISN: {stats?.student_nisn || "-"} • Semester Ganjil 2026/2027
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/siswa/tugas"
            className="btn btn-primary text-xs shadow-xs hover:shadow-sm ring-1 ring-[#E5B869]/30 hover:ring-[#E5B869]"
          >
            <Clock className="h-4 w-4" />
            <span>Lihat Semua Tugas</span>
          </Link>
        </div>
      </div>

      {/* Error notice */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
          {error}
        </div>
      )}

      {/* 3 Main Stat Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            const isFeatured = "featured" in stat;
            return (
              <div
                key={i}
                className={`p-5 transition-all duration-200 hover:-translate-y-1 ${
                  isFeatured ? stat.featured : "card card-hover"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isFeatured ? "text-[#A8791E] dark:text-[#E5B869]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {stat.title}
                  </span>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      isFeatured ? "bg-[#E5B869]/15 text-[#A8791E] dark:text-[#E5B869] border border-[#E5B869]/30" : `${stat.bg} ${stat.color}`
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-extrabold text-[var(--text-primary)]">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {stat.desc}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Progress & Circular Ring Chart */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Progress Belajar (2 Cols) */}
        <div className="card p-6 xl:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)] mb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] dark:text-[#E5B869] border border-[var(--primary-border)] dark:border-[#982040]/30">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Progres Belajar per Mapel</h2>
                <p className="text-xs text-[var(--text-secondary)]">Persentase pemenuhan materi dan tugas mandiri</p>
              </div>
            </div>
            <span className="badge badge-gold text-xs shadow-2xs">★ Capaian Riil</span>
          </div>

          <div className="grid gap-6 sm:grid-cols-[1fr_13rem] items-center">
            <div className="space-y-4">
              {learningProgress.map((item, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-[var(--text-secondary)] flex items-center gap-1">
                      <span>{item.subject}</span>
                      {item.score >= 85 && (
                        <span className="text-[10px] font-bold text-[#A8791E] dark:text-[#E5B869] bg-[#E5B869]/15 px-1.5 py-0.2 rounded border border-[#E5B869]/30">
                          ★ Top
                        </span>
                      )}
                    </span>
                    <span className="text-[var(--text-primary)] font-bold">{item.score}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-neutral-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.score >= 85
                          ? "bg-gradient-to-r from-[#E5B869] to-[#982040] shadow-xs"
                          : item.color
                      } transition-all duration-500`}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Doughnut Chart Metric */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] dark:bg-gradient-to-br dark:from-[#18080C] dark:to-[#240A12] p-4 text-[var(--text-primary)] flex flex-col items-center justify-center text-center shadow-xs backdrop-blur-md">
              <SiswaProgressChart />
              <p className="mt-2 text-xs font-semibold text-[var(--text-secondary)]">
                Pencapaian Semester
              </p>
              <span className="badge badge-gold text-[10px] py-0.5 px-2 mt-1">
                ★ Target akademik terlampaui
              </span>
            </div>
          </div>
        </div>

        {/* Target Belajar Card (1 Col) - Featured Gold Card */}
        <div className="card card-gold-glass p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E5B869]/30 mb-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-[#A8791E] dark:text-[#E5B869]">Target Mingguan</h3>
                  <span className="rounded-sm bg-[#E5B869]/20 border border-[#E5B869]/40 px-1.5 py-0.2 text-[9px] font-bold text-[#A8791E] dark:text-[#E5B869]">
                    ★ Prioritas
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">Checklist target belajar mandiri</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5B869]/15 text-[#A8791E] dark:text-[#E5B869] border border-[#E5B869]/40 shadow-2xs">
                <Target className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5B869]/30 bg-white/40 dark:bg-white/5 p-4 shadow-xs backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5B869]/15 text-[#A8791E] dark:text-[#E5B869] border border-[#E5B869]/30 shadow-2xs">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xl font-extrabold text-[var(--text-primary)] block leading-none">
                    {stats?.total_tasks && stats.total_tasks > 0
                      ? `${stats.total_tasks - (stats.pending_tasks || 0)} dari ${stats.total_tasks}`
                      : "Semua"}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">tugas terselesaikan</span>
                </div>
              </div>
              <div className="mt-3.5 h-2 w-full rounded-full bg-neutral-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#982040] to-[#E5B869] transition-all"
                  style={{
                    width:
                       stats?.total_tasks && stats.total_tasks > 0
                        ? `${Math.round(((stats.total_tasks - (stats.pending_tasks || 0)) / stats.total_tasks) * 100)}%`
                        : "100%",
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">
            <span className="text-xs font-bold text-[var(--text-primary)] block">Prioritas Hari Ini:</span>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              {pendingTasks[0] ? (
                <>
                  Kirimkan tugas <strong className="text-[var(--text-primary)]">{pendingTasks[0].Title}</strong> sebelum tenggat waktu untuk menghindari keterlambatan.
                </>
              ) : (
                "Bagus sekali! Semua tugas telah dikumpulkan. Anda siap untuk materi berikutnya."
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Grid Mata Pelajaran & Upcoming Tasks */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Mata Pelajaran (2 Cols) */}
        <div className="xl:col-span-2 card overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-6 py-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[var(--text-primary)]">Mata Pelajaran Semester Ini</h3>
              <p className="text-xs text-[var(--text-secondary)]">Bahan ajar dan modul yang dapat Anda akses</p>
            </div>
            <Link
              href="/dashboard/siswa/materi"
              className="text-xs font-bold text-[#A8791E] dark:text-[#E5B869] hover:underline flex items-center gap-1"
            >
              <span>Semua Materi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {subjects.length === 0 ? (
              <p className="col-span-2 py-8 text-center text-xs text-[var(--text-muted)]">
                Belum ada modul mata pelajaran yang diterbitkan untuk kelas Anda.
              </p>
            ) : (
              subjects.map((sub, i) => (
                <Link
                  key={i}
                  href="/dashboard/siswa/materi"
                  className="card group flex flex-col justify-between p-4.5 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-[var(--primary)] dark:text-rose-300 bg-[var(--primary-soft)] border border-[var(--primary-border)] px-2.5 py-0.5 rounded-full">
                        {sub.count} Modul
                      </span>
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    </div>
                    <h4 className="font-bold text-[var(--text-primary)] group-hover:text-[#E5B869] transition-colors">
                      {sub.name}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{sub.teacher}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[#A8791E] dark:text-[#E5B869]">
                    <span>Buka Modul Belajar</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Tugas Mendatang (1 Col) */}
        <div className="card overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-6 py-4 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-base text-[var(--text-primary)]">Tugas Mendatang</h3>
              <p className="text-xs text-[var(--text-secondary)]">Perhatikan tenggat pengumpulan</p>
            </div>
            <Link
              href="/dashboard/siswa/tugas"
              className="text-xs font-bold text-[#A8791E] dark:text-[#E5B869] hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {pendingTasks.length === 0 ? (
              <p className="p-6 text-center text-xs text-[var(--text-muted)]">
                Tidak ada tugas menunggu saat ini. Semua tugas sudah dikumpulkan!
              </p>
            ) : (
              pendingTasks.map((task) => (
                <Link
                  key={task.ID}
                  href={`/dashboard/siswa/tugas/${task.ID}`}
                  className="block p-5 hover:bg-[var(--primary-soft)] dark:hover:bg-white/5 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-sm text-[var(--text-primary)] group-hover:text-[#E5B869] transition-colors leading-snug">
                      {task.Title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="badge badge-primary text-[10px] py-0.5">
                      {task.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
                    </span>
                    <span className="inline-flex items-center text-[11px] font-semibold gap-1 text-[#A8791E] dark:text-[#E5B869]">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(task.DueDate).toLocaleDateString("id-ID")}</span>
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
