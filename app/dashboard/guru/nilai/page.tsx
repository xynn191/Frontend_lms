"use client";

import { useEffect, useState } from "react";
import { ModalPortal } from "@/components/ui/ModalPortal";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle,
  ClipboardList,
  Clock,
  Edit3,
  Loader2,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonTable } from "@/components/ui/Skeleton";

// ── Types ──────────────────────────────────────────────────────────────────────

type ClassSubject = {
  ID: number;
  Class: { Name: string };
  Subject: { Code: string; Name: string };
};

type TeacherGradeItem = {
  student_id: number;
  student_name: string;
  student_nisn: string;
  class_id: number;
  class_name: string;
  subject_name: string;
  task_average: number;
  assessment_average: number;
  final_score: number;
};

type StudentScoreRow = {
  student_id: number;
  student_name: string;
  student_nisn: string;
  score: number | null;
  submitted_at?: string;
  submission_id?: number;
  feedback?: string;
};

type AssessmentGrade = {
  assessment_id: number;
  assessment_title: string;
  students: StudentScoreRow[];
};

type TaskGrade = {
  task_id: number;
  task_title: string;
  due_date: string;
  students: StudentScoreRow[];
};

type ClassSubjectGradesDetail = {
  class_subject_id: number;
  class_name: string;
  subject_name: string;
  assessments: AssessmentGrade[];
  tasks: TaskGrade[];
};

type TeacherGradesDetail = {
  class_subjects: ClassSubjectGradesDetail[];
};

// ── Score Badge Component ─────────────────────────────────────────────────────

function ScoreBadge({ score }: { score: number | null | undefined }) {
  if (score == null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-black/5 dark:bg-white/10 px-2.5 py-0.5 text-xs text-[var(--text-muted)]">
        <Clock className="h-3 w-3" /> Belum
      </span>
    );
  }
  const s = Math.round(score * 10) / 10;
  const color =
    s >= 85
      ? "bg-[var(--success-bg)] text-[var(--success-text)]"
      : s >= 70
      ? "bg-[var(--primary-soft)] text-[var(--primary)] dark:text-[#FF8DA1] border border-rose-500/30"
      : s >= 60
      ? "bg-[var(--warning-bg)] text-[var(--warning-text)]"
      : "bg-red-100 text-red-700";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>
      <CheckCircle className="h-3 w-3" /> {s}
    </span>
  );
}

// ── Grade Task Edit Modal ────────────────────────────────────────────────────

type GradeEditModalProps = {
  student: StudentScoreRow;
  taskTitle: string;
  submissionId?: number;
  onClose: () => void;
  onSaved: () => void;
};

function GradeEditModal({ student, taskTitle, submissionId, onClose, onSaved }: GradeEditModalProps) {
  const [score, setScore] = useState(student.score != null ? String(student.score) : "");
  const [feedback, setFeedback] = useState(student.feedback ?? "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!submissionId) {
      setError("Siswa belum mengumpulkan tugas ini.");
      return;
    }
    const scoreNum = parseFloat(score);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      setError("Nilai harus antara 0 dan 100.");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      await apiRequest(`/teacher/submissions/${submissionId}/grade`, {
        method: "PUT",
        body: JSON.stringify({ score: scoreNum, feedback }),
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan nilai.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div>
            <h3 className="font-semibold text-[var(--text-primary)]">Edit Nilai Tugas</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{taskTitle}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-black/5 dark:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4 p-6">
          <div className="rounded-lg bg-[var(--bg-app)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Siswa</p>
            <p className="font-semibold text-[var(--text-primary)]">{student.student_name}</p>
            <p className="text-xs text-[var(--text-muted)]">NISN: {student.student_nisn}</p>
          </div>
          {!submissionId && (
            <div className="rounded-lg border border-amber-500/30 bg-[var(--warning-bg)] p-3 text-xs text-[var(--warning-text)]">
              ⚠️ Siswa belum mengumpulkan tugas ini. Nilai tidak dapat diinput.
            </div>
          )}
          <label className="block">
            <span className="text-sm font-medium text-[var(--text-secondary)]">Nilai (0 – 100) *</span>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              disabled={!submissionId}
              className="mt-1.5 block w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2.5 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040] disabled:cursor-not-allowed disabled:bg-[var(--bg-app)]"
              placeholder="Masukkan nilai..."
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--text-secondary)]">Umpan Balik / Catatan</span>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              disabled={!submissionId}
              className="mt-1.5 block w-full resize-none rounded-lg border border-[var(--border-subtle)] px-3 py-2.5 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040] disabled:cursor-not-allowed disabled:bg-[var(--bg-app)]"
              placeholder="Opsional: tulis komentar untuk siswa..."
            />
          </label>
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-[var(--danger-bg)] p-3 text-xs text-red-600">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 border-t border-[var(--border-subtle)] px-6 py-4">
          <button onClick={onClose} className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-app)]">
            Batal
          </button>
          <button
            onClick={() => void handleSave()}
            disabled={isLoading || !submissionId}
            className="inline-flex items-center gap-2 rounded-lg bg-[#982040] px-4 py-2 text-sm font-semibold text-white hover:bg-[#801B36] disabled:opacity-60"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Nilai
          </button>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

type Tab = "ringkasan" | "assessment" | "tugas";

export default function GuruNilaiPage() {
  const searchParams = useSearchParams();
  const filterCsId = searchParams.get("class_subject_id");

  const [activeTab, setActiveTab] = useState<Tab>("ringkasan");
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [selectedCsId, setSelectedCsId] = useState(filterCsId || "");

  // Summary tab
  const [grades, setGrades] = useState<TeacherGradeItem[]>([]);
  const [isLoadingGrades, setIsLoadingGrades] = useState(true);

  // Detail (assessment + task) tab
  const [detail, setDetail] = useState<TeacherGradesDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(true);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Grade edit modal
  const [editModal, setEditModal] = useState<{
    student: StudentScoreRow;
    taskTitle: string;
    submissionId?: number;
  } | null>(null);

  // Load all data
  const loadAll = async () => {
    setError("");
    setIsLoadingGrades(true);
    setIsLoadingDetail(true);
    try {
      const csUrl = selectedCsId
        ? `/teacher/grades?class_subject_id=${selectedCsId}`
        : "/teacher/grades";
      const detailUrl = selectedCsId
        ? `/teacher/grades/detail?class_subject_id=${selectedCsId}`
        : "/teacher/grades/detail";

      const [gradesRes, csRes, detailRes] = await Promise.all([
        apiRequest<ApiResponse<TeacherGradeItem[]>>(csUrl),
        apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
        apiRequest<ApiResponse<TeacherGradesDetail>>(detailUrl),
      ]);
      setGrades(gradesRes.data || []);
      setClassSubjects(csRes.data || []);
      setDetail(detailRes.data ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data nilai.");
    } finally {
      setIsLoadingGrades(false);
      setIsLoadingDetail(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const fetchData = async () => {
      if (ignore) return;
      await loadAll();
    };
    void fetchData();
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCsId]);

  const handleGradeSaved = () => {
    setNotice("Nilai berhasil disimpan!");
    void loadAll();
  };

  // Aggregate assessment & task data from detail
  const allAssessments = detail?.class_subjects?.flatMap((cs) => cs.assessments ?? []) ?? [];
  const allTasks = detail?.class_subjects?.flatMap((cs) => cs.tasks ?? []) ?? [];

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "ringkasan", label: "Ringkasan Nilai", icon: <BarChart3 className="h-4 w-4" /> },
    { id: "assessment", label: `Nilai Assessment (${allAssessments.length})`, icon: <BookOpen className="h-4 w-4" /> },
    { id: "tugas", label: `Nilai Tugas (${allTasks.length})`, icon: <ClipboardList className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Penilaian Siswa</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Kelola dan pantau nilai Assessment (otomatis) dan Tugas (manual) per siswa.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedCsId}
            onChange={(e) => setSelectedCsId(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-2xs outline-none focus:border-[#982040]"
          >
            <option value="">Semua Kelas &amp; Mapel Saya</option>
            {classSubjects.map((cs) => (
              <option key={cs.ID} value={cs.ID}>
                {cs.Class.Name} – {cs.Subject.Name}
              </option>
            ))}
          </select>
          <button
            onClick={() => { setNotice(""); void loadAll(); }}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] transition-colors cursor-pointer shadow-2xs"
            title="Muat Ulang"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-[var(--danger-bg)] p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" /> {error}
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-[var(--success-bg)] p-4 text-sm text-[var(--success-text)]">
          <Check className="h-5 w-5 shrink-0" /> {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-[var(--bg-card)] text-[var(--primary)] shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Ringkasan */}
      {activeTab === "ringkasan" && (
        <div>
          {isLoadingGrades ? (
            <SkeletonTable rows={6} cols={7} />
          ) : grades.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="Belum Ada Data Nilai"
              description="Belum ada data nilai siswa untuk filter yang dipilih."
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[var(--bg-app)]/50 text-xs uppercase tracking-wide text-[var(--text-muted)]">
                    <tr>
                      <th className="px-5 py-4 font-semibold">NISN</th>
                      <th className="px-5 py-4 font-semibold">Nama Siswa</th>
                      <th className="px-5 py-4 font-semibold">Kelas</th>
                      <th className="px-5 py-4 font-semibold">Mata Pelajaran</th>
                      <th className="px-5 py-4 text-center font-semibold">Rata-rata Tugas</th>
                      <th className="px-5 py-4 text-center font-semibold">Rata-rata Assessment</th>
                      <th className="px-5 py-4 text-right font-semibold">Nilai Akhir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {grades.map((item, idx) => {
                      const final = Math.round(item.final_score * 10) / 10;
                      return (
                        <tr key={`${item.student_id}-${idx}`} className="hover:bg-[var(--primary-soft)] dark:hover:bg-white/[0.04]">
                          <td className="whitespace-nowrap px-5 py-4 font-medium text-[var(--text-muted)]">{item.student_nisn}</td>
                          <td className="whitespace-nowrap px-5 py-4 font-bold text-[var(--text-primary)]">
                            <span>{item.student_name}</span>
                            {final >= 85 && (
                              <span className="ml-2 inline-flex items-center rounded-sm bg-[#FDF8EE] border border-[#E5B869]/40 px-1.5 py-0.2 text-[9px] font-bold text-[#A8791E] shadow-2xs">
                                ★ Top
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-[var(--text-secondary)]">{item.class_name}</td>
                          <td className="whitespace-nowrap px-5 py-4 text-[var(--text-secondary)]">{item.subject_name}</td>
                          <td className="whitespace-nowrap px-5 py-4 text-center">
                            <ScoreBadge score={item.task_average || null} />
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-center">
                            <ScoreBadge score={item.assessment_average || null} />
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                                final >= 85
                                  ? "bg-[#FDF8EE] text-[#A8791E] border border-[#E5B869]/40 shadow-2xs"
                                  : final >= 70
                                  ? "bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-border)]"
                                  : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                              }`}
                            >
                              {final >= 85 ? `★ ${final} / 100` : `${final} / 100`}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Nilai Assessment (Auto) */}
      {activeTab === "assessment" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[var(--primary-border)] bg-[var(--primary-soft)] p-4 text-sm text-[var(--primary)]">
            <strong>ℹ️ Nilai Otomatis:</strong> Nilai assessment dihitung secara otomatis saat siswa selesai mengerjakan soal pilihan ganda. Tidak diperlukan input manual.
          </div>
          {isLoadingDetail ? (
            <SkeletonTable rows={4} cols={4} />
          ) : allAssessments.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Belum Ada Assessment Dibuat"
              description="Belum ada data assessment. Buat assessment terlebih dahulu di menu Assessment."
            />
          ) : (
            allAssessments.map((asm) => (
              <div key={asm.assessment_id} className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs">
                <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/50 px-5 py-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-[var(--text-primary)]">{asm.assessment_title}</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {asm.students.filter((s) => s.score != null).length} / {asm.students.length} siswa telah mengerjakan
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Rata-rata:{" "}
                      <strong className="text-[var(--primary)]">
                        {asm.students.filter((s) => s.score != null).length > 0
                          ? Math.round(
                              (asm.students.filter((s) => s.score != null).reduce((sum, s) => sum + (s.score ?? 0), 0) /
                                asm.students.filter((s) => s.score != null).length) *
                                10
                            ) / 10
                          : "—"}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[var(--bg-app)]/50 text-xs uppercase tracking-wide text-[var(--text-muted)]">
                      <tr>
                        <th className="px-5 py-3 font-semibold">NISN</th>
                        <th className="px-5 py-3 font-semibold">Nama Siswa</th>
                        <th className="px-5 py-3 text-center font-semibold">Waktu Kerjakan</th>
                        <th className="px-5 py-3 text-center font-semibold">Nilai (Otomatis)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {asm.students.map((st) => (
                        <tr key={st.student_id} className="hover:bg-[var(--primary-soft)] dark:hover:bg-white/[0.04]">
                          <td className="whitespace-nowrap px-5 py-3.5 text-[var(--text-muted)]">{st.student_nisn}</td>
                          <td className="whitespace-nowrap px-5 py-3.5 font-medium text-[var(--text-primary)]">{st.student_name}</td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-center text-xs text-[var(--text-muted)]">
                            {st.submitted_at
                              ? new Date(st.submitted_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })
                              : "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-center">
                            <ScoreBadge score={st.score} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Nilai Tugas (Manual) */}
      {activeTab === "tugas" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400">
            <strong>✏️ Nilai Manual:</strong> Klik ikon edit pada baris siswa untuk memasukkan nilai tugas secara manual. Pastikan siswa sudah mengumpulkan tugas terlebih dahulu.
          </div>
          {isLoadingDetail ? (
            <SkeletonTable rows={4} cols={6} />
          ) : allTasks.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Belum Ada Tugas Dibuat"
              description="Belum ada data tugas. Buat tugas terlebih dahulu di menu Tugas."
            />
          ) : (
            allTasks.map((task) => (
              <div key={task.task_id} className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs">
                <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/50 px-5 py-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-[var(--text-primary)]">{task.task_title}</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Tenggat:{" "}
                      {new Date(task.due_date).toLocaleDateString("id-ID", { dateStyle: "medium" })} •{" "}
                      {task.students.filter((s) => s.submission_id != null).length} / {task.students.length} siswa mengumpulkan •{" "}
                      {task.students.filter((s) => s.score != null).length} dinilai
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Rata-rata:{" "}
                      <strong className="text-[var(--success-text)]">
                        {task.students.filter((s) => s.score != null).length > 0
                          ? Math.round(
                              (task.students.filter((s) => s.score != null).reduce((sum, s) => sum + (s.score ?? 0), 0) /
                                task.students.filter((s) => s.score != null).length) *
                                10
                            ) / 10
                          : "—"}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[var(--bg-app)]/50 text-xs uppercase tracking-wide text-[var(--text-muted)]">
                      <tr>
                        <th className="px-5 py-3 font-semibold">NISN</th>
                        <th className="px-5 py-3 font-semibold">Nama Siswa</th>
                        <th className="px-5 py-3 text-center font-semibold">Status Pengumpulan</th>
                        <th className="px-5 py-3 text-center font-semibold">Nilai Tugas</th>
                        <th className="px-5 py-3 text-center font-semibold">Catatan Guru</th>
                        <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {task.students.map((st) => (
                        <tr key={st.student_id} className="hover:bg-[var(--primary-soft)] dark:hover:bg-white/[0.04]">
                          <td className="whitespace-nowrap px-5 py-3.5 text-[var(--text-muted)]">{st.student_nisn}</td>
                          <td className="whitespace-nowrap px-5 py-3.5 font-medium text-[var(--text-primary)]">{st.student_name}</td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-center">
                            {st.submission_id ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs text-emerald-600 dark:text-emerald-400">
                                <CheckCircle className="h-3 w-3" /> Terkumpul
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-500/15 border border-neutral-500/30 px-2.5 py-0.5 text-xs text-[var(--text-muted)]">
                                <Clock className="h-3 w-3" /> Belum
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-center">
                            <ScoreBadge score={st.score} />
                          </td>
                          <td className="max-w-[200px] px-5 py-3.5 text-center text-xs text-[var(--text-muted)]">
                            {st.feedback ? (
                              <span className="line-clamp-1">{st.feedback}</span>
                            ) : (
                              <span>—</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right">
                            <button
                              onClick={() =>
                                setEditModal({
                                  student: st,
                                  taskTitle: task.task_title,
                                  submissionId: st.submission_id,
                                })
                              }
                              disabled={!st.submission_id}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary-soft)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5" /> Beri Nilai
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Grade Edit Modal */}
      {editModal && (
        <GradeEditModal
          student={editModal.student}
          taskTitle={editModal.taskTitle}
          submissionId={editModal.submissionId}
          onClose={() => setEditModal(null)}
          onSaved={handleGradeSaved}
        />
      )}
    </div>
  );
}
