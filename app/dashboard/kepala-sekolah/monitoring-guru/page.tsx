"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Users,
  Award,
  Search,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard, SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

type TeacherActivity = {
  teacher_id: number;
  teacher_name: string;
  nip: string;
  subject_count: number;
  material_count: number;
  task_count: number;
};

type PrincipalData = {
  total_teachers: number;
  total_materials: number;
  total_tasks: number;
  teacher_effectiveness: number;
  top_teacher_activity: TeacherActivity[];
};

export default function KepsekMonitoringGuruPage() {
  const [data, setData] = useState<PrincipalData | null>(null);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError("");
      try {
        const res = await apiRequest<ApiResponse<PrincipalData>>("/principal/monitoring");
        setData(res.data || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat supervisi guru.");
      } finally {
        setIsLoading(false);
      }
    }
    void load();
  }, []);

  const filteredList = useMemo(() => {
    if (!data?.top_teacher_activity) return [];
    if (!search.trim()) return data.top_teacher_activity;
    const q = search.toLowerCase();
    return data.top_teacher_activity.filter(
      (t) =>
        t.teacher_name.toLowerCase().includes(q) ||
        (t.nip && t.nip.toLowerCase().includes(q))
    );
  }, [data, search]);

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
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#FDF8EE] dark:bg-[#E5B869]/10 px-3 py-1 text-[11px] font-bold text-[#A8791E] shadow-2xs mb-2">
            <span>★</span>
            <span>Supervisi Manajerial Pimpinan</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Monitoring Tenaga Pendidik
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
            Evaluasi menyeluruh terhadap efektivitas pengajaran, beban mata pelajaran, dan produktivitas modul belajar.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-800/50 p-4 text-xs font-semibold text-red-700 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Featured Card Gold */}
        <div className="card-gold flex items-center justify-between p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8791E]">Capaian Kinerja</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Efektivitas Pendidik Sekolah</p>
            <p className="mt-2 text-2xl font-black text-[var(--text-primary)]">
              {data?.teacher_effectiveness ?? 0}%
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white dark:bg-[#18080C] shadow-xs text-[#C59B27] ring-1 ring-[#E5B869]/50">
            <Award className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5 rounded-2xl shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Sumber Daya Manusia</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Total Dewan Guru</p>
            <p className="mt-2 text-2xl font-black text-[#982040]">
              {data?.total_teachers ?? 0} <span className="text-xs font-normal text-[var(--text-secondary)]">Pengajar</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F3] dark:bg-[#982040]/20 text-[#982040]">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5 rounded-2xl shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Total Konten Ajar</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Modul & Tugas Diterbitkan</p>
            <p className="mt-2 text-2xl font-black text-[var(--text-primary)]">
              {(data?.total_materials ?? 0) + (data?.total_tasks ?? 0)}{" "}
              <span className="text-xs font-normal text-[var(--text-secondary)]">Item</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-app)] text-[var(--text-primary)]">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="card rounded-2xl shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]/50">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Supervisi Keaktifan Guru Pengajar</h2>
            <p className="text-xs text-[var(--text-secondary)]">Menampilkan ringkasan beban ajar dan jumlah modul yang diterbitkan.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              id="kepsek-guru-search"
              name="kepsek_guru_search"
              type="text"
              aria-label="Cari guru atau NIP"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari guru atau NIP..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] pl-9 pr-3.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15"
            />
          </div>
        </div>

        {filteredList.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="Tidak Ada Data Pengajar"
              description="Belum ada data aktivitas guru yang tercatat pada sistem."
              icon={GraduationCap}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#E5B869]/30 bg-[var(--bg-app)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="px-6 py-3.5">NIP</th>
                  <th className="px-6 py-3.5">Nama Pendidik</th>
                  <th className="px-6 py-3.5">Beban Mapel</th>
                  <th className="px-6 py-3.5">Materi Terbit</th>
                  <th className="px-6 py-3.5">Tugas Dibuat</th>
                  <th className="px-6 py-3.5">Status Kinerja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                {filteredList.map((t) => {
                  const isTop = t.material_count >= 3 && t.task_count >= 2;
                  const isInactive = t.material_count === 0 && t.task_count === 0;
                  return (
                    <tr
                      key={t.teacher_id}
                      className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[#FDF8EE]/40 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-xs text-[var(--text-secondary)]">{t.nip || "—"}</td>
                      <td className="px-6 py-4 font-bold text-[var(--text-primary)]">{t.teacher_name}</td>
                      <td className="px-6 py-4 text-[var(--text-secondary)]">{t.subject_count} Mapel</td>
                      <td className="px-6 py-4 font-semibold text-[#982040]">{t.material_count} Modul</td>
                      <td className="px-6 py-4 text-[var(--text-secondary)]">{t.task_count} Tugas</td>
                      <td className="px-6 py-4">
                        {isTop ? (
                          <span className="badge-gold inline-flex items-center gap-1 text-[11px]">
                            <span>★</span>
                            <span>Produktivitas Tinggi</span>
                          </span>
                        ) : isInactive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--warning-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--warning-text)] border border-amber-500/30">
                            <span>Belum Aktif</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Memenuhi Standar</span>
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
