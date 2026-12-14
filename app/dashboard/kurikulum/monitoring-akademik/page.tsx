"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  BookOpen,
  Award,
  Filter,
  Sparkles,
  AlertCircle,
  Library,
  BookMarked,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

type ClassItem = { ID: number; Name: string };
type SubjectItem = { ID: number; Code: string; Name: string };

type ClassProgress = {
  class_id: number;
  class_name: string;
  major_name: string;
  student_count: number;
  material_count: number;
  task_count: number;
  submission_count: number;
  average_score: number;
};

type CurriculumData = {
  syllabus_completion_rate: number;
  task_submission_rate: number;
  average_school_score: number;
  class_progress: ClassProgress[];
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

export default function KurikulumMonitoringAkademikPage() {
  const [activeTab, setActiveTab] = useState<"silabus" | "nilai">("silabus");

  // Monitoring Stats
  const [stats, setStats] = useState<CurriculumData | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Grades Tab State
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [grades, setGrades] = useState<SchoolGrade[]>([]);
  const [isLoadingGrades, setIsLoadingGrades] = useState(false);

  const [error, setError] = useState("");

  // Load Initial Monitoring Stats & Dropdown Options
  useEffect(() => {
    async function init() {
      setIsLoadingStats(true);
      setError("");
      try {
        const [monRes, classRes, subjRes] = await Promise.all([
          apiRequest<ApiResponse<CurriculumData>>("/curriculum/monitoring"),
          apiRequest<ApiResponse<ClassItem[]>>("/curriculum/classes"),
          apiRequest<ApiResponse<SubjectItem[]>>("/curriculum/subjects"),
        ]);
        setStats(monRes.data || null);
        const cls = classRes.data || [];
        const sbs = subjRes.data || [];
        setClasses(cls);
        setSubjects(sbs);
        if (cls.length > 0) setSelectedClass(String(cls[0].ID));
        if (sbs.length > 0) setSelectedSubject(String(sbs[0].ID));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat data akademik.");
      } finally {
        setIsLoadingStats(false);
      }
    }
    void init();
  }, []);

  // Fetch Grades when Tab 2 is active or filters change
  useEffect(() => {
    if (activeTab !== "nilai") return;
    async function loadGrades() {
      setIsLoadingGrades(true);
      try {
        const params = new URLSearchParams();
        if (selectedClass) params.append("class_id", selectedClass);
        if (selectedSubject) params.append("subject_id", selectedSubject);
        const res = await apiRequest<ApiResponse<SchoolGrade[]>>(`/curriculum/grades?${params.toString()}`);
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
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[var(--gold-soft)] px-3 py-1 text-[11px] font-bold text-[#A8791E] dark:text-[#E5B869] shadow-2xs mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Manajemen Kurikulum</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Monitoring Akademik & Nilai Siswa
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
            Pantau keterisian silabus kelas dan evaluasi nilai capaian siswa di seluruh mata pelajaran.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-1 shadow-2xs">
          <button
            onClick={() => setActiveTab("silabus")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "silabus"
                ? "bg-[#982040] text-white shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Keterisian Silabus</span>
          </button>
          <button
            onClick={() => setActiveTab("nilai")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "nilai"
                ? "bg-[#982040] text-white shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>Nilai Siswa</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card card-gold-glass flex items-center justify-between p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8791E] dark:text-[#E5B869]">Capaian Kesiapan</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Keterisian Silabus Sekolah</p>
            <p className="mt-2 text-2xl font-black text-[var(--text-primary)]">
              {stats?.syllabus_completion_rate ?? 0}%
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5B869]/15 shadow-xs text-[#A8791E] dark:text-[#C59B27] ring-1 ring-[#E5B869]/50">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Kedisiplinan Tugas</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Tingkat Pengumpulan Tugas</p>
            <p className="mt-2 text-2xl font-black text-[var(--primary)]">
              {stats?.task_submission_rate ?? 0}%
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] border border-[var(--primary-border)] text-[var(--primary)]">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        <div className="card flex items-center justify-between p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Rata-rata Sekolah</span>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">Skor Akademik Gabungan</p>
            <p className="mt-2 text-2xl font-black text-[var(--text-primary)]">
              {stats?.average_school_score ?? 0} <span className="text-xs font-normal text-[var(--text-secondary)]">/ 100</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] border border-[var(--primary-border)] text-[var(--primary)]">
            <LineChart className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Tab 1 Content: Silabus & Progres Rombel */}
      {activeTab === "silabus" && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]/50">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Progres Rombongan Belajar (Rombel)</h2>
            <p className="text-xs text-[var(--text-secondary)]">Pantau volume modul, tugas aktif, dan skor rata-rata per kelas.</p>
          </div>

          {isLoadingStats ? (
            <div className="p-6">
              <SkeletonTable rows={5} />
            </div>
          ) : !stats?.class_progress || stats.class_progress.length === 0 ? (
            <div className="p-8">
              <EmptyState title="Belum Ada Data Rombel" description="Data kelas atau pembelajaran belum tersedia." icon={Library} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#E5B869]/30 bg-[var(--bg-app)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    <th className="px-6 py-3.5">Nama Kelas</th>
                    <th className="px-6 py-3.5">Jurusan</th>
                    <th className="px-6 py-3.5">Siswa</th>
                    <th className="px-6 py-3.5">Materi Terbit</th>
                    <th className="px-6 py-3.5">Tugas Dibuat</th>
                    <th className="px-6 py-3.5">Submisi</th>
                    <th className="px-6 py-3.5">Rerata Nilai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                  {stats.class_progress.map((c) => (
                    <tr key={c.class_id} className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[var(--primary-soft)]/50 dark:hover:bg-white/[0.04] transition-colors">
                      <td className="px-6 py-4 font-bold text-[var(--text-primary)]">{c.class_name}</td>
                      <td className="px-6 py-4 text-[var(--text-secondary)]">{c.major_name}</td>
                      <td className="px-6 py-4 text-[var(--text-secondary)] tabular-nums">{c.student_count} Siswa</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 text-[var(--primary)] dark:text-[#FF8DA1] font-bold tabular-nums">
                          {c.material_count} Modul
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[var(--text-secondary)] tabular-nums">{c.task_count} Tugas</td>
                      <td className="px-6 py-4 text-[var(--text-secondary)] tabular-nums">{c.submission_count}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                            c.average_score >= 85
                              ? "badge-gold"
                              : c.average_score >= 70
                              ? "bg-[var(--success-bg)] text-[var(--success-text)] border border-emerald-500/30"
                              : "bg-black/5 dark:bg-white/10 text-[var(--text-secondary)]"
                          }`}
                        >
                          {c.average_score >= 85 && <span>★</span>}
                          {c.average_score}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2 Content: Nilai Siswa (Transparansi Kurikulum) */}
      {activeTab === "nilai" && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] shrink-0">
              <Filter className="h-4 w-4 text-[#982040]" />
              <span>Filter Penilaian:</span>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15"
              >
                {classes.map((c) => (
                  <option key={c.ID} value={c.ID}>
                    Kelas: {c.Name}
                  </option>
                ))}
              </select>

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15"
              >
                {subjects.map((s) => (
                  <option key={s.ID} value={s.ID}>
                    Mata Pelajaran: {s.Name} ({s.Code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Grades Table */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]/50">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Rekap Nilai Siswa</h2>
                <p className="text-xs text-[var(--text-secondary)]">Menampilkan rata-rata tugas, assessment, dan nilai akhir siswa.</p>
              </div>
              <span className="text-xs font-bold text-[var(--primary)]">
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
                  title="Belum Ada Nilai"
                  description="Belum ada data nilai tugas atau ujian untuk kelas dan mata pelajaran yang dipilih."
                  icon={BookMarked}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#E5B869]/30 bg-[var(--bg-app)]/50 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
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
                          className="hover:border-l-4 hover:border-l-[#E5B869] hover:bg-[var(--primary-soft)] dark:hover:bg-white/[0.04] transition-colors"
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
                                  ? "bg-[var(--success-bg)] text-[var(--success-text)] border border-emerald-500/30"
                                  : "bg-black/5 dark:bg-white/10 text-[var(--text-secondary)]"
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
