"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Users,
  BookOpen,
  ClipboardList,
  Search,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Layers,
  Clock,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard, SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

type TeacherActivityItem = {
  teacher_id: number;
  teacher_name: string;
  nip: string;
  subject_count: number;
  material_count: number;
  task_count: number;
};

type CurriculumData = {
  total_teachers: number;
  total_materials: number;
  total_tasks: number;
  teacher_activity?: TeacherActivityItem[];
  subject_stats?: Array<{
    subject_id: number;
    subject_name: string;
    teacher_count: number;
  }>;
};

export default function KurikulumMonitoringGuruPage() {
  const [stats, setStats] = useState<CurriculumData | null>(null);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setError("");
      try {
        const monitoringRes = await apiRequest<ApiResponse<CurriculumData>>("/curriculum/monitoring");
        setStats(monitoringRes.data || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat data monitoring guru.");
      } finally {
        setIsLoading(false);
      }
    }
    void loadData();
  }, []);

  const teachers = useMemo(() => stats?.teacher_activity || [], [stats]);

  const filteredTeachers = useMemo(() => {
    if (!search.trim()) return teachers;
    const q = search.toLowerCase();
    return teachers.filter(
      (t) =>
        t.teacher_name.toLowerCase().includes(q) ||
        (t.nip && t.nip.toLowerCase().includes(q))
    );
  }, [teachers, search]);

  const avgMaterials = useMemo(() => {
    if (!stats || stats.total_teachers === 0) return 0;
    return (stats.total_materials / stats.total_teachers).toFixed(1);
  }, [stats]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonTable rows={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-subtle)] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[var(--gold-soft)] px-3 py-1 text-[11px] font-bold text-[#A8791E] dark:text-[#E5B869] shadow-2xs mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Supervisi Pembelajaran</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Monitoring Kinerja Guru
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
            Evaluasi aktivitas penerbitan materi, penugasan, dan pemenuhan silabus oleh tenaga pendidik.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Featured Card Gold */}
        <div className="card card-gold-glass flex items-center justify-between p-5">
          <div>
            <div className="inline-flex items-center gap-1 rounded-full bg-[#E5B869]/20 border border-[#E5B869]/40 px-2 py-0.5 text-[10px] font-extrabold text-[#A8791E] dark:text-[#E5B869] shadow-2xs">
              <span>★ Utama</span>
            </div>
            <p className="mt-2 text-xs font-bold text-[var(--text-secondary)]">Total Guru Terdaftar</p>
            <p className="mt-1 text-2xl font-black text-[var(--text-primary)]">
              {stats?.total_teachers ?? teachers.length} <span className="text-xs font-normal text-[var(--text-secondary)]">Orang</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5B869]/15 shadow-xs ring-1 ring-[#E5B869]/50 text-[#A8791E] dark:text-[#C59B27]">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Produktivitas Modul</span>
            <p className="mt-2 text-xs font-bold text-[var(--text-secondary)]">Rata-rata Materi / Guru</p>
            <p className="mt-1 text-2xl font-black text-[var(--primary)]">
              {avgMaterials} <span className="text-xs font-normal text-[var(--text-secondary)]">Modul</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] border border-[var(--primary-border)] text-[var(--primary)]">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Tugas Diterbitkan</span>
            <p className="mt-2 text-xs font-bold text-[var(--text-secondary)]">Total Tugas Siswa</p>
            <p className="mt-1 text-2xl font-black text-[var(--text-primary)]">
              {stats?.total_tasks ?? 0} <span className="text-xs font-normal text-[var(--text-secondary)]">Tugas Aktif</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] border border-[var(--primary-border)] text-[var(--primary)]">
            <ClipboardList className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]/50">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Daftar Tenaga Pendidik & Keaktifan</h2>
            <p className="text-xs text-[var(--text-secondary)]">Menampilkan keaktifan pengunggahan materi pembelajaran dan penugasan per guru.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              id="kurikulum-guru-search"
              name="kurikulum_guru_search"
              type="text"
              aria-label="Cari guru atau NIP"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari guru atau NIP..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-9 pr-3.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15 transition-all"
            />
          </div>
        </div>

        {filteredTeachers.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="Guru Tidak Ditemukan"
              description="Tidak ada data guru yang cocok dengan kata kunci pencarian Anda."
              icon={GraduationCap}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#E5B869]/30 bg-[var(--bg-app)]/50 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="px-6 py-3.5">NIP</th>
                  <th className="px-6 py-3.5">Nama Guru</th>
                  <th className="px-6 py-3.5">Mapel Diampu</th>
                  <th className="px-6 py-3.5">Materi Dibuat</th>
                  <th className="px-6 py-3.5">Tugas Dibuat</th>
                  <th className="px-6 py-3.5">Status Supervisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                {filteredTeachers.map((t) => {
                  const isActive = t.material_count > 0 || t.task_count > 0;
                  return (
                    <tr
                      key={t.teacher_id}
                      className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[var(--primary-soft)] dark:hover:bg-white/[0.04] transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-xs text-[var(--text-secondary)]">{t.nip || "—"}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-[var(--text-primary)]">{t.teacher_name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-app)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] border border-[var(--border-subtle)]">
                          <Layers className="h-3 w-3 text-[#982040]" />
                          <span>{t.subject_count} Mapel</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-[var(--primary)]">{t.material_count}</span>{" "}
                        <span className="text-[var(--text-muted)]">Modul</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-[var(--text-primary)]">{t.task_count}</span>{" "}
                        <span className="text-[var(--text-muted)]">Tugas</span>
                      </td>
                      <td className="px-6 py-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Aktif Mengajar</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/30">
                            <Clock className="h-3 w-3" />
                            <span>Belum Ada Materi</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
