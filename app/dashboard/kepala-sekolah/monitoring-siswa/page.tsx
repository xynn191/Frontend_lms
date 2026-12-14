"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Award,
  Filter,
  School,
  AlertCircle,
  BookMarked,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

type ClassItem = { ID: number; Name: string };
type SubjectItem = { ID: number; Code: string; Name: string };

type MajorStat = {
  major_id: number;
  major_name: string;
  class_count: number;
  student_count: number;
  average_score: number;
};

type PrincipalData = {
  total_students: number;
  academic_participation: number;
  average_school_score: number;
  major_distribution: MajorStat[];
};

type SchoolGrade = {
  student_id: number;
  student_name: string;
  student_nisn: string;
  class_id: number;
  class_name: string;
  subject_id: number;
  subject_name: string;
  task_average: number;
  assessment_average: number;
  final_score: number;
};

export default function KepsekMonitoringSiswaPage() {
  const [activeTab, setActiveTab] = useState<"distribusi" | "nilai">("distribusi");

  // Principal Data
  const [data, setData] = useState<PrincipalData | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Grades Tab State
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [grades, setGrades] = useState<SchoolGrade[]>([]);
  const [isLoadingGrades, setIsLoadingGrades] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    async function init() {
      setIsLoadingStats(true);
      setError("");
      try {
        const [prinRes, classRes, subjRes] = await Promise.all([
          apiRequest<ApiResponse<PrincipalData>>("/principal/monitoring"),
          apiRequest<ApiResponse<ClassItem[]>>("/principal/classes"),
          apiRequest<ApiResponse<SubjectItem[]>>("/principal/subjects"),
        ]);
        setData(prinRes.data || null);
        const cls = classRes.data || [];
        const sbs = subjRes.data || [];
        setClasses(cls);
        setSubjects(sbs);
        if (cls.length > 0) setSelectedClass(String(cls[0].ID));
        if (sbs.length > 0) setSelectedSubject(String(sbs[0].ID));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat data peserta didik.");
      } finally {
        setIsLoadingStats(false);
      }
    }
    void init();
  }, []);

  useEffect(() => {
    if (activeTab !== "nilai") return;
    async function loadGrades() {
      setIsLoadingGrades(true);
      try {
        const params = new URLSearchParams();
        if (selectedClass) params.append("class_id", selectedClass);
        if (selectedSubject) params.append("subject_id", selectedSubject);
        const res = await apiRequest<ApiResponse<SchoolGrade[]>>(`/principal/grades?${params.toString()}`);
        setGrades(res.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat nilai siswa.");
      } finally {
        setIsLoadingGrades(false);
      }
    }
    void loadGrades();
  }, [activeTab, selectedClass, selectedSubject]);

  const getPredicate = (score: number) => {
    if (score >= 85) return { grade: "A", label: "Sangat Baik", color: "text-[#A8791E] bg-[#FDF8EE] border-[#E5B869]/40" };
    if (score >= 75) return { grade: "B", label: "Baik", color: "text-[var(--success-text)] bg-[var(--success-bg)] border-emerald-500/30" };
    if (score >= 65) return { grade: "C", label: "Cukup", color: "text-[var(--warning-text)] bg-[var(--warning-bg)] border-amber-500/30" };
    return { grade: "D", label: "Perlu Bimbingan", color: "text-red-700 bg-red-50 border-red-200" };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-subtle)] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#FDF8EE] dark:bg-[#E5B869]/10 px-3 py-1 text-[11px] font-bold text-[#A8791E] shadow-2xs mb-2">
            <span>★</span>
            <span>Supervisi Mutu Pendidikan</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Monitoring Peserta Didik & Nilai Siswa
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
            Evaluasi sebaran keahlian, ketercapaian akademik per jurusan, serta transparansi nilai siswa sekolah.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1 shadow-2xs">
          <button
            onClick={() => setActiveTab("distribusi")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "distribusi"
                ? "bg-[#982040] text-white shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
            }`}
          >
            <School className="h-3.5 w-3.5" />
            <span>Sebaran Jurusan</span>
          </button>
          <button
            onClick={() => setActiveTab("nilai")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "nilai"
                ? "bg-[#982040] text-white shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>Nilai Siswa</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-800/50 p-4 text-xs font-semibold text-red-700 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-gold flex items-center justify-between p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8791E]">Total Siswa</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Populasi Peserta Didik</p>
            <p className="mt-2 text-2xl font-black text-[var(--text-primary)]">
              {data?.total_students ?? 0} <span className="text-xs font-normal text-[var(--text-secondary)]">Siswa Aktif</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white dark:bg-[#18080C] shadow-xs text-[#C59B27] ring-1 ring-[#E5B869]/50">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5 rounded-2xl shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Tingkat Kehadiran Belajar</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Partisipasi Akademik</p>
            <p className="mt-2 text-2xl font-black text-[#982040]">
              {data?.academic_participation ?? 0}%
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F3] dark:bg-[#982040]/20 text-[#982040]">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5 rounded-2xl shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Capaian Rerata Sekolah</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Indeks Prestasi Keseluruhan</p>
            <p className="mt-2 text-2xl font-black text-[var(--text-primary)]">
              {data?.average_school_score ?? 0} <span className="text-xs font-normal text-[var(--text-secondary)]">/ 100</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-app)] text-[var(--text-primary)]">
            <Award className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Tab 1: Sebaran Jurusan */}
      {activeTab === "distribusi" && (
        <div className="card rounded-2xl shadow-xs overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]/50">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Sebaran Siswa & Rerata Nilai per Jurusan</h2>
            <p className="text-xs text-[var(--text-secondary)]">Monitoring jumlah rombel, kepadatan kelas, dan capaian rata-rata per konsentrasi.</p>
          </div>

          {isLoadingStats ? (
            <div className="p-6">
              <SkeletonTable rows={4} />
            </div>
          ) : !data?.major_distribution || data.major_distribution.length === 0 ? (
            <div className="p-8">
              <EmptyState title="Belum Ada Data Jurusan" description="Data jurusan atau rombel belum tercatat." icon={School} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#E5B869]/30 bg-[var(--bg-app)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    <th className="px-6 py-3.5">Konsentrasi Keahlian / Jurusan</th>
                    <th className="px-6 py-3.5">Jumlah Rombel (Kelas)</th>
                    <th className="px-6 py-3.5">Total Siswa</th>
                    <th className="px-6 py-3.5">Rerata Nilai Jurusan</th>
                    <th className="px-6 py-3.5">Status Kelulusan Standar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                  {data.major_distribution.map((m) => (
                    <tr key={m.major_id} className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[#FDF8EE]/40 dark:hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-[var(--text-primary)]">{m.major_name}</td>
                      <td className="px-6 py-4 text-[var(--text-secondary)]">{m.class_count} Rombel</td>
                      <td className="px-6 py-4 text-[var(--text-secondary)]">{m.student_count} Siswa</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                            m.average_score >= 85
                              ? "badge-gold"
                              : m.average_score >= 70
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50"
                              : "bg-[var(--bg-app)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {m.average_score >= 85 && <span>★</span>}
                          {m.average_score}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {m.student_count === 0 || m.average_score === 0 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-app)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                            <span>Belum Ada Data</span>
                          </span>
                        ) : m.average_score >= 75 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Tuntas Memenuhi KKM</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--danger-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--danger-text)] border border-red-500/30">
                            <span>Di Bawah KKM</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Nilai Siswa (Transparansi Kepala Sekolah) */}
      {activeTab === "nilai" && (
        <div className="space-y-4">
          <div className="card flex flex-col sm:flex-row items-center gap-3 p-4 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] shrink-0">
              <Filter className="h-4 w-4 text-[#982040]" />
              <span>Filter Rombel & Mapel:</span>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15"
              >
                {classes.map((c) => (
                  <option key={c.ID} value={c.ID}>
                    Rombel: {c.Name}
                  </option>
                ))}
              </select>

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15"
              >
                {subjects.map((s) => (
                  <option key={s.ID} value={s.ID}>
                    Mata Pelajaran: {s.Name} ({s.Code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="card rounded-2xl shadow-xs overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]/50">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Hasil Penilaian & Capaian Belajar Siswa</h2>
                <p className="text-xs text-[var(--text-secondary)]">Transparansi nilai tugas, ujian, dan skor komposit per siswa.</p>
              </div>
              <span className="text-xs font-bold text-[#982040]">
                {grades.length} Siswa Terdaftar
              </span>
            </div>

            {isLoadingGrades ? (
              <div className="p-6">
                <SkeletonTable rows={6} />
              </div>
            ) : grades.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="Belum Ada Nilai Siswa"
                  description="Belum ada data nilai yang terinput untuk rombel dan mata pelajaran yang dipilih."
                  icon={BookMarked}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#E5B869]/30 bg-[var(--bg-app)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      <th className="px-6 py-3.5">NISN</th>
                      <th className="px-6 py-3.5">Nama Siswa</th>
                      <th className="px-6 py-3.5">Rerata Tugas</th>
                      <th className="px-6 py-3.5">Rerata Ujian</th>
                      <th className="px-6 py-3.5">Nilai Akhir</th>
                      <th className="px-6 py-3.5">Predikat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                    {grades.map((g) => {
                      const pred = getPredicate(g.final_score);
                      return (
                        <tr
                          key={g.student_id}
                          className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[#FDF8EE]/40 dark:hover:bg-white/5 transition-colors"
                        >
                          <td className="px-6 py-4 font-mono text-xs text-[var(--text-secondary)]">{g.student_nisn}</td>
                          <td className="px-6 py-4 font-bold text-[var(--text-primary)]">{g.student_name}</td>
                          <td className="px-6 py-4 text-[var(--text-secondary)]">{g.task_average}</td>
                          <td className="px-6 py-4 text-[var(--text-secondary)]">{g.assessment_average}</td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black ${
                                g.final_score >= 85
                                  ? "badge-gold"
                                  : g.final_score >= 75
                                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50"
                                  : "bg-[var(--bg-app)] text-[var(--text-secondary)]"
                              }`}
                            >
                              {g.final_score >= 85 && <span>★</span>}
                              {g.final_score}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-bold ${pred.color}`}>
                              {pred.grade} — {pred.label}
                            </span>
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
      )}
    </div>
  );
}
