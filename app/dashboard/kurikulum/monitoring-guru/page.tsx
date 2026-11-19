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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E2E4] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#A8791E] shadow-2xs mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Supervisi Pembelajaran</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#260D14]">
            Monitoring Kinerja Guru
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#574A4F]">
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
        <div className="card-gold flex items-center justify-between p-5">
          <div>
            <div className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-extrabold text-[#A8791E] shadow-2xs">
              <span>★ Utama</span>
            </div>
            <p className="mt-2 text-xs font-bold text-[#574A4F]">Total Guru Terdaftar</p>
            <p className="mt-1 text-2xl font-black text-[#260D14]">
              {stats?.total_teachers ?? teachers.length} <span className="text-xs font-normal text-[#574A4F]">Orang</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-xs ring-1 ring-[#E5B869]/50 text-[#C59B27]">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E8E2E4] bg-white p-5 shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9C8E93]">Produktivitas Modul</span>
            <p className="mt-2 text-xs font-bold text-[#574A4F]">Rata-rata Materi / Guru</p>
            <p className="mt-1 text-2xl font-black text-[#982040]">
              {avgMaterials} <span className="text-xs font-normal text-[#574A4F]">Modul</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F3] text-[#982040]">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E8E2E4] bg-white p-5 shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9C8E93]">Tugas Diterbitkan</span>
            <p className="mt-2 text-xs font-bold text-[#574A4F]">Total Tugas Siswa</p>
            <p className="mt-1 text-2xl font-black text-[#260D14]">
              {stats?.total_tasks ?? 0} <span className="text-xs font-normal text-[#574A4F]">Tugas Aktif</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF7F8] text-[#260D14]">
            <ClipboardList className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="rounded-2xl border border-[#E8E2E4] bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E8E2E4] px-6 py-4 bg-[#FAF7F8]/50">
          <div>
            <h2 className="text-sm font-bold text-[#260D14]">Daftar Tenaga Pendidik & Keaktifan</h2>
            <p className="text-xs text-[#574A4F]">Menampilkan keaktifan pengunggahan materi pembelajaran dan penugasan per guru.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9C8E93]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari guru atau NIP..."
              className="w-full rounded-xl border border-[#CBD5E1] bg-white pl-9 pr-3.5 py-1.5 text-xs text-[#1F1518] placeholder:text-[#9C8E93] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15 transition-all"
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
                <tr className="border-b-2 border-[#E5B869]/30 bg-[#FAF7F8] text-[11px] font-bold uppercase tracking-wider text-[#574A4F]">
                  <th className="px-6 py-3.5">NIP</th>
                  <th className="px-6 py-3.5">Nama Guru</th>
                  <th className="px-6 py-3.5">Mapel Diampu</th>
                  <th className="px-6 py-3.5">Materi Dibuat</th>
                  <th className="px-6 py-3.5">Tugas Dibuat</th>
                  <th className="px-6 py-3.5">Status Supervisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2E4] text-xs font-medium text-[#1F1518]">
                {filteredTeachers.map((t) => {
                  const isActive = t.material_count > 0 || t.task_count > 0;
                  return (
                    <tr
                      key={t.teacher_id}
                      className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[#FDF8EE]/40 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-xs text-[#574A4F]">{t.nip || "—"}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-[#260D14]">{t.teacher_name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF7F8] px-2.5 py-1 text-xs font-semibold text-[#260D14] border border-[#E8E2E4]">
                          <Layers className="h-3 w-3 text-[#982040]" />
                          <span>{t.subject_count} Mapel</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-[#982040]">{t.material_count}</span>{" "}
                        <span className="text-[#9C8E93]">Modul</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-[#260D14]">{t.task_count}</span>{" "}
                        <span className="text-[#9C8E93]">Tugas</span>
                      </td>
                      <td className="px-6 py-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Aktif Mengajar</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200">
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
