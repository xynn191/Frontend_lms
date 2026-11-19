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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E2E4] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#A8791E] shadow-2xs mb-2">
            <span>★</span>
            <span>Supervisi Manajerial Pimpinan</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#260D14]">
            Monitoring Tenaga Pendidik
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#574A4F]">
            Evaluasi menyeluruh terhadap efektivitas pengajaran, beban mata pelajaran, dan produktivitas modul belajar.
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
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8791E]">Capaian Kinerja</span>
            <p className="mt-1 text-xs font-bold text-[#574A4F]">Efektivitas Pendidik Sekolah</p>
            <p className="mt-2 text-2xl font-black text-[#260D14]">
              {data?.teacher_effectiveness ?? 0}%
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-xs text-[#C59B27] ring-1 ring-[#E5B869]/50">
            <Award className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E8E2E4] bg-white p-5 shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9C8E93]">Sumber Daya Manusia</span>
            <p className="mt-1 text-xs font-bold text-[#574A4F]">Total Dewan Guru</p>
            <p className="mt-2 text-2xl font-black text-[#982040]">
              {data?.total_teachers ?? 0} <span className="text-xs font-normal text-[#574A4F]">Pengajar</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F3] text-[#982040]">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E8E2E4] bg-white p-5 shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9C8E93]">Total Konten Ajar</span>
            <p className="mt-1 text-xs font-bold text-[#574A4F]">Modul & Tugas Diterbitkan</p>
            <p className="mt-2 text-2xl font-black text-[#260D14]">
              {(data?.total_materials ?? 0) + (data?.total_tasks ?? 0)}{" "}
              <span className="text-xs font-normal text-[#574A4F]">Item</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF7F8] text-[#260D14]">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="rounded-2xl border border-[#E8E2E4] bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E8E2E4] px-6 py-4 bg-[#FAF7F8]/50">
          <div>
            <h2 className="text-sm font-bold text-[#260D14]">Supervisi Keaktifan Guru Pengajar</h2>
            <p className="text-xs text-[#574A4F]">Menampilkan ringkasan beban ajar dan jumlah modul yang diterbitkan.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9C8E93]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari guru atau NIP..."
              className="w-full rounded-xl border border-[#CBD5E1] bg-white pl-9 pr-3.5 py-1.5 text-xs text-[#1F1518] placeholder:text-[#9C8E93] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15"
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
                <tr className="border-b-2 border-[#E5B869]/30 bg-[#FAF7F8] text-[11px] font-bold uppercase tracking-wider text-[#574A4F]">
                  <th className="px-6 py-3.5">NIP</th>
                  <th className="px-6 py-3.5">Nama Pendidik</th>
                  <th className="px-6 py-3.5">Beban Mapel</th>
                  <th className="px-6 py-3.5">Materi Terbit</th>
                  <th className="px-6 py-3.5">Tugas Dibuat</th>
                  <th className="px-6 py-3.5">Status Kinerja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2E4] text-xs font-medium text-[#1F1518]">
                {filteredList.map((t) => {
                  const isTop = t.material_count >= 3 && t.task_count >= 2;
                  return (
                    <tr
                      key={t.teacher_id}
                      className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[#FDF8EE]/40 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-xs text-[#574A4F]">{t.nip || "—"}</td>
                      <td className="px-6 py-4 font-bold text-[#260D14]">{t.teacher_name}</td>
                      <td className="px-6 py-4 text-[#574A4F]">{t.subject_count} Mapel</td>
                      <td className="px-6 py-4 font-semibold text-[#982040]">{t.material_count} Modul</td>
                      <td className="px-6 py-4 text-[#574A4F]">{t.task_count} Tugas</td>
                      <td className="px-6 py-4">
                        {isTop ? (
                          <span className="badge-gold inline-flex items-center gap-1 text-[11px]">
                            <span>★</span>
                            <span>Produktivitas Tinggi</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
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
