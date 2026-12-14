"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { ModalPortal } from "@/components/ui/ModalPortal";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Edit3,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Loader2,
  Lock,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { DeleteDialog } from "@/components/ui/DeleteDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";

type ClassSubject = {
  ID: number;
  Class: { Name: string };
  Subject: { Code: string; Name: string };
};

type AssessmentOption = {
  ID?: number;
  OptionText: string;
  IsCorrect: boolean;
};

type AssessmentQuestion = {
  ID?: number;
  QuestionText: string;
  Options: AssessmentOption[];
};

type Assessment = {
  ID: number;
  ClassSubjectID: number;
  ClassSubject?: ClassSubject;
  Title: string;
  Description: string;
  StartTime: string;
  EndTime: string;
  DurationMinutes: number;
  IsPublished: boolean;
  Questions?: AssessmentQuestion[];
  CreatedAt: string;
};

type AssessmentSubmission = {
  ID: number;
  AssessmentID: number;
  StudentID: number;
  Student: { Name: string; NISN: string };
  Score?: number | null;
  SubmittedAt: string;
};

// Helper default jadwal H+1 (07:00 - 14:00 WIB)
function getDefaultSchedule() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const day = String(tomorrow.getDate()).padStart(2, "0");

  const startTimeStr = `${year}-${month}-${day}T07:00`;
  const endTimeStr = `${year}-${month}-${day}T14:00`;
  return { startTimeStr, endTimeStr };
}

function formatDatetimeLocal(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  if (isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export default function GuruAssessmentPage() {
  const searchParams = useSearchParams();
  const filterCsId = searchParams.get("class_subject_id");

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsm, setEditingAsm] = useState<Assessment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Assessment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
  const [selectedAsmForResults, setSelectedAsmForResults] = useState<Assessment | null>(null);
  const [results, setResults] = useState<AssessmentSubmission[]>([]);
  const [isLoadingResults, setIsLoadingResults] = useState(false);

  // Quick Schedule Modal State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedAsmForSchedule, setSelectedAsmForSchedule] = useState<Assessment | null>(null);
  const [scheduleForm, setScheduleForm] = useState({
    start_time: "",
    end_time: "",
    duration_minutes: 60,
  });
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    class_subject_id: filterCsId || "",
    title: "",
    description: "",
    start_time: "",
    end_time: "",
    duration_minutes: 60,
    is_published: false,
    questions: [
      {
        question_text: "Soal 1: Apa yang dimaksud dengan ...?",
        options: [
          { option_text: "Pilihan A", is_correct: true },
          { option_text: "Pilihan B", is_correct: false },
          { option_text: "Pilihan C", is_correct: false },
          { option_text: "Pilihan D", is_correct: false },
        ],
      },
    ],
  });

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      setError("");
      try {
        const url = filterCsId ? `/teacher/assessments?class_subject_id=${filterCsId}` : "/teacher/assessments";
        const [asmRes, csRes] = await Promise.all([
          apiRequest<ApiResponse<Assessment[]>>(url),
          apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
        ]);
        if (!ignore) {
          setAssessments(asmRes.data || []);
          setClassSubjects(csRes.data || []);
        }
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat assessment.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    void loadData();
    return () => {
      ignore = true;
    };
  }, [filterCsId]);

  const refreshData = async () => {
    try {
      const url = filterCsId ? `/teacher/assessments?class_subject_id=${filterCsId}` : "/teacher/assessments";
      const [asmRes, csRes] = await Promise.all([
        apiRequest<ApiResponse<Assessment[]>>(url),
        apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
      ]);
      setAssessments(asmRes.data);
      setClassSubjects(csRes.data);
    } catch {
      // Ignore background refresh errors
    }
  };

  const openCreateModal = () => {
    setEditingAsm(null);
    const { startTimeStr, endTimeStr } = getDefaultSchedule();
    setFormData({
      class_subject_id: filterCsId || (classSubjects[0] ? String(classSubjects[0].ID) : ""),
      title: "",
      description: "",
      start_time: startTimeStr,
      end_time: endTimeStr,
      duration_minutes: 60,
      is_published: false,
      questions: [
        {
          question_text: "Soal 1",
          options: [
            { option_text: "Opsi A", is_correct: true },
            { option_text: "Opsi B", is_correct: false },
            { option_text: "Opsi C", is_correct: false },
            { option_text: "Opsi D", is_correct: false },
          ],
        },
      ],
    });
    setNotice("");
    setError("");
    setIsModalOpen(true);
  };

  const openScheduleModal = (a: Assessment) => {
    setSelectedAsmForSchedule(a);
    setScheduleForm({
      start_time: formatDatetimeLocal(a.StartTime),
      end_time: formatDatetimeLocal(a.EndTime),
      duration_minutes: a.DurationMinutes || 60,
    });
    setIsScheduleModalOpen(true);
  };

  const handleApplyPreset = (type: "h1" | "h3" | "now" | "extend2h") => {
    if (type === "h1") {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const y = tomorrow.getFullYear();
      const m = String(tomorrow.getMonth() + 1).padStart(2, "0");
      const d = String(tomorrow.getDate()).padStart(2, "0");
      setScheduleForm((prev) => ({
        ...prev,
        start_time: `${y}-${m}-${d}T07:00`,
        end_time: `${y}-${m}-${d}T14:00`,
      }));
    } else if (type === "h3") {
      const in3Days = new Date();
      in3Days.setDate(in3Days.getDate() + 3);
      const y = in3Days.getFullYear();
      const m = String(in3Days.getMonth() + 1).padStart(2, "0");
      const d = String(in3Days.getDate()).padStart(2, "0");
      setScheduleForm((prev) => ({
        ...prev,
        start_time: `${y}-${m}-${d}T07:00`,
        end_time: `${y}-${m}-${d}T14:00`,
      }));
    } else if (type === "now") {
      const now = new Date();
      const end = new Date(now.getTime() + 4 * 60 * 60 * 1000);
      setScheduleForm((prev) => ({
        ...prev,
        start_time: formatDatetimeLocal(now),
        end_time: formatDatetimeLocal(end),
      }));
    } else if (type === "extend2h") {
      const currentEnd = scheduleForm.end_time ? new Date(scheduleForm.end_time) : new Date();
      const newEnd = new Date(currentEnd.getTime() + 2 * 60 * 60 * 1000);
      setScheduleForm((prev) => ({
        ...prev,
        end_time: formatDatetimeLocal(newEnd),
      }));
    }
  };

  const handleSaveSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedAsmForSchedule) return;

    const start = new Date(scheduleForm.start_time);
    const end = new Date(scheduleForm.end_time);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setError("Format tanggal dan jam tidak valid!");
      return;
    }

    if (end <= start) {
      setError("Waktu selesai ujian harus setelah waktu mulai!");
      return;
    }

    setIsSavingSchedule(true);
    setError("");
    try {
      await apiRequest(`/teacher/assessments/${selectedAsmForSchedule.ID}/schedule`, {
        method: "PATCH",
        body: JSON.stringify({
          start_time: start.toISOString(),
          end_time: end.toISOString(),
          duration_minutes: Number(scheduleForm.duration_minutes),
        }),
      });
      setNotice(`Jadwal assessment "${selectedAsmForSchedule.Title}" berhasil diperbarui!`);
      setIsScheduleModalOpen(false);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui jadwal.");
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const openEditModal = async (a: Assessment) => {
    try {
      // Fetch detail with questions
      const detailRes = await apiRequest<ApiResponse<Assessment>>(`/teacher/assessments/${a.ID}`);
      const detail = detailRes.data;

      setEditingAsm(detail);
      setFormData({
        class_subject_id: String(detail.ClassSubjectID),
        title: detail.Title,
        description: detail.Description || "",
        start_time: detail.StartTime ? formatDatetimeLocal(detail.StartTime) : "",
        end_time: detail.EndTime ? formatDatetimeLocal(detail.EndTime) : "",
        duration_minutes: detail.DurationMinutes,
        is_published: detail.IsPublished,
        questions: (detail.Questions || []).map((q) => ({
          question_text: q.QuestionText,
          options: (q.Options || []).map((o) => ({
            option_text: o.OptionText,
            is_correct: o.IsCorrect,
          })),
        })),
      });
      setNotice("");
      setError("");
      setIsModalOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail assessment.");
    }
  };

  // Question builder handlers
  const addQuestion = () => {
    setFormData((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          question_text: `Soal ${prev.questions.length + 1}`,
          options: [
            { option_text: "Opsi A", is_correct: true },
            { option_text: "Opsi B", is_correct: false },
            { option_text: "Opsi C", is_correct: false },
            { option_text: "Opsi D", is_correct: false },
          ],
        },
      ],
    }));
  };

  const removeQuestion = (qIndex: number) => {
    if (formData.questions.length <= 1) {
      setError("Assessment harus memiliki setidaknya 1 soal!");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, idx) => idx !== qIndex),
    }));
  };

  const updateQuestionText = (qIndex: number, text: string) => {
    setFormData((prev) => {
      const qList = [...prev.questions];
      qList[qIndex].question_text = text;
      return { ...prev, questions: qList };
    });
  };

  const updateOptionText = (qIndex: number, oIndex: number, text: string) => {
    setFormData((prev) => {
      const qList = [...prev.questions];
      qList[qIndex].options[oIndex].option_text = text;
      return { ...prev, questions: qList };
    });
  };

  const setCorrectOption = (qIndex: number, correctOIndex: number) => {
    setFormData((prev) => {
      const qList = [...prev.questions];
      qList[qIndex].options = qList[qIndex].options.map((opt, idx) => ({
        ...opt,
        is_correct: idx === correctOIndex,
      }));
      return { ...prev, questions: qList };
    });
  };

  // ── Word File Parser ─────────────────────────────────────────────────────────
  // Expected Word format:
  //   1. Soal pertama?
  //   A. Opsi A
  //   B. Opsi B (benar)
  //   C. Opsi C
  //   D. Opsi D
  //   KUNCI: B
  //   (blank line between questions)

  const [isParsingWord, setIsParsingWord] = useState(false);
  const [wordParseError, setWordParseError] = useState("");

  const handleWordUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setIsParsingWord(true);
    setWordParseError("");
    try {
      const mammoth = await import("mammoth");
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value;
      const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

      const parsedQuestions: typeof formData.questions = [];
      let currentQuestion: (typeof formData.questions)[0] | null = null;
      let correctLetter: string | null = null;

      const optionLetters = ["a", "b", "c", "d", "e"];
      const questionRegex = /^\d+[.)\s]+(.+)$/;
      const optionRegex = /^([a-eA-E])[.)\s]+(.+)$/;
      const kunciRegex = /^KUNCI\s*[:\-]?\s*([a-eA-E])/i;

      const finalizeQuestion = () => {
        if (currentQuestion && currentQuestion.options.length >= 2) {
          // Apply correct answer
          if (correctLetter) {
            const letterIndex = optionLetters.indexOf(correctLetter.toLowerCase());
            currentQuestion.options = currentQuestion.options.map((opt, idx) => ({
              ...opt,
              is_correct: idx === letterIndex,
            }));
          } else {
            // Default first option correct
            if (currentQuestion.options[0]) currentQuestion.options[0].is_correct = true;
          }
          parsedQuestions.push(currentQuestion);
        }
        currentQuestion = null;
        correctLetter = null;
      };

      for (const line of lines) {
        const qMatch = questionRegex.exec(line);
        const optMatch = optionRegex.exec(line);
        const kunciMatch = kunciRegex.exec(line);

        if (kunciMatch) {
          correctLetter = kunciMatch[1];
        } else if (qMatch) {
          finalizeQuestion();
          currentQuestion = { question_text: qMatch[1].trim(), options: [] };
        } else if (optMatch && currentQuestion) {
          const optText = optMatch[2].trim();
          // Check if option has trailing (* or (benar) or similar marker)
          const isMarked = /[*✓]|\(benar\)|\(correct\)/i.test(optText);
          const cleanText = optText.replace(/[*✓]|\(benar\)|\(correct\)/gi, "").trim();
          currentQuestion.options.push({
            option_text: cleanText,
            is_correct: isMarked,
          });
          if (isMarked) correctLetter = optMatch[1];
        }
      }
      finalizeQuestion();

      if (parsedQuestions.length === 0) {
        setWordParseError("Tidak ada soal yang berhasil diparse. Pastikan format Word sesuai (1. Soal... A. Opsi... KUNCI: A).");
        return;
      }

      setFormData((prev) => ({ ...prev, questions: parsedQuestions }));
      setWordParseError(`✅ Berhasil mengimpor ${parsedQuestions.length} soal dari file Word!`);
    } catch (err) {
      setWordParseError(
        err instanceof Error ? `Gagal membaca file Word: ${err.message}` : "Gagal membaca file Word."
      );
    } finally {
      setIsParsingWord(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.class_subject_id || !formData.title) {
      setError("Harap isi judul dan pilih kelas!");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        start_time: new Date(formData.start_time).toISOString(),
        end_time: new Date(formData.end_time).toISOString(),
        duration_minutes: Number(formData.duration_minutes),
        is_published: formData.is_published,
        questions: formData.questions,
      };

      if (editingAsm) {
        await apiRequest(`/teacher/assessments/${editingAsm.ID}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice("Assessment berhasil diperbarui!");
      } else {
        await apiRequest("/teacher/assessments", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            class_subject_id: Number(formData.class_subject_id),
          }),
        });
        setNotice("Assessment berhasil dibuat!");
      }
      setIsModalOpen(false);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePublishStatus = async (a: Assessment) => {
    const newStatus = !a.IsPublished;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/teacher/assessments/${a.ID}/publish`, {
        method: "PATCH",
        body: JSON.stringify({ is_published: newStatus }),
      });
      setNotice(`Assessment "${a.Title}" berhasil ${newStatus ? "diterbitkan" : "dijadikan draf"}.`);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui status publikasi.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/teacher/assessments/${deleteTarget.ID}`, { method: "DELETE" });
      setNotice("Assessment berhasil dihapus.");
      setDeleteTarget(null);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus assessment.");
    } finally {
      setIsDeleting(false);
    }
  };

  const openResultsModal = async (a: Assessment) => {
    setSelectedAsmForResults(a);
    setIsResultsModalOpen(true);
    setIsLoadingResults(true);
    try {
      const res = await apiRequest<ApiResponse<AssessmentSubmission[]>>(`/teacher/assessments/${a.ID}/results`);
      setResults(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat hasil assessment.");
    } finally {
      setIsLoadingResults(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Kelola Assessment Pilihan Ganda</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Buat kuis ulangan pilihan ganda, tetapkan jadwal aktif & durasi, dan lihat hasil nilai otomatis siswa.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#982040] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#801B36] transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Buat Assessment Baru
        </button>
      </div>

      {/* Notices */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-[var(--danger-bg)] p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-[var(--success-bg)] p-4 text-sm text-[var(--success-text)]">
          <Check className="h-5 w-5 shrink-0" />
          {notice}
        </div>
      )}

      {/* Assessment List */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : assessments.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Belum Ada Assessment"
          description="Belum ada assessment pilihan ganda yang dibuat. Klik tombol di atas untuk membuat assessment baru."
          action={{
            label: "Buat Assessment Baru",
            onClick: openCreateModal,
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {assessments.map((a) => (
            <div
              key={a.ID}
              className="card rounded-2xl p-5 flex flex-col justify-between transition-all hover:border-[#E5B869]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
                    {a.ClassSubject?.Class?.Name} • {a.ClassSubject?.Subject?.Name}
                  </span>
                  <button
                    onClick={() => void togglePublishStatus(a)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                      a.IsPublished
                        ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {a.IsPublished ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {a.IsPublished ? "Terbit" : "Draf"}
                  </button>
                </div>

                <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">{a.Title}</h3>
                <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">{a.Description || "Tidak ada deskripsi."}</p>

                <div className="mt-4 space-y-1.5 text-xs text-[var(--text-muted)]">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1]" />
                    <span>
                      Jadwal: {new Date(a.StartTime).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} s.d.{" "}
                      {new Date(a.EndTime).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1]" />
                    <span>Durasi: {a.DurationMinutes} Menit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1]" />
                    <span>Total Soal: {a.Questions?.length ?? 0} Pilihan Ganda</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => void openResultsModal(a)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary-border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-hover)]/10 transition-colors cursor-pointer"
                  >
                    <GraduationCap className="h-4 w-4" /> Hasil Siswa
                  </button>
                  <button
                    onClick={() => openScheduleModal(a)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E5B869]/40 bg-[var(--gold-soft)]/20 px-2.5 py-1.5 text-xs font-bold text-[#A8791E] dark:text-[#E5B869] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] hover:border-[#982040] transition-colors shadow-2xs cursor-pointer"
                    title="Atur atau Perpanjang Jadwal Ujian Cepat"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#C59B27]" />
                    <span>Atur Jadwal</span>
                  </button>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => void openEditModal(a)}
                    className="rounded-md p-1.5 text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
                    title="Ubah Assessment & Soal"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(a)}
                    className="rounded-md p-1.5 text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                    title="Hapus Assessment"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]">
              <h3 className="font-bold text-[var(--text-primary)]">
                {editingAsm ? "Ubah Assessment Pilihan Ganda" : "Buat Assessment Baru"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-card)]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="p-6 overflow-y-auto space-y-5 flex-1">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Kelas & Mata Pelajaran <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.class_subject_id}
                  onChange={(e) => setFormData({ ...formData, class_subject_id: e.target.value })}
                  required
                  disabled={!!editingAsm}
                  className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                >
                  <option value="" disabled>
                    Pilih Kelas & Mapel
                  </option>
                  {classSubjects.map((cs) => (
                    <option key={cs.ID} value={cs.ID}>
                      {cs.Class.Name} - {cs.Subject.Name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Judul Assessment <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Kuis Pilihan Ganda Bab 1"
                  required
                  className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">Waktu Mulai</label>
                  <input
                    type="datetime-local"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    required
                    className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs outline-none focus:border-[#982040]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">Waktu Selesai</label>
                  <input
                    type="datetime-local"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    required
                    className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs outline-none focus:border-[#982040]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">Durasi (Menit)</label>
                  <input
                    type="number"
                    min="5"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: Number(e.target.value) })}
                    required
                    className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs outline-none focus:border-[#982040]"
                  />
                </div>
              </div>

              {/* Question Builder */}
              <div className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">Daftar Soal Pilihan Ganda</h4>
                  <div className="flex items-center gap-2">
                    {/* Word Upload */}
                    <label
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border border-violet-300 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 transition-colors ${
                        isParsingWord ? "pointer-events-none opacity-60" : ""
                      }`}
                      title="Upload file Word (.docx) untuk mengimpor soal secara otomatis"
                    >
                      {isParsingWord ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <FileText className="h-3.5 w-3.5" />
                      )}
                      {isParsingWord ? "Memproses..." : "Upload Word (.docx)"}
                      <input
                        type="file"
                        accept=".docx"
                        className="sr-only"
                        onChange={(e) => void handleWordUpload(e)}
                        disabled={isParsingWord}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={addQuestion}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] dark:text-[#FF8DA1] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Soal
                    </button>
                  </div>
                </div>

                {/* Word parse status */}
                {wordParseError && (
                  <div
                    className={`rounded-lg border p-3 text-xs ${
                      wordParseError.startsWith("✅")
                        ? "border-emerald-500/30 bg-[var(--success-bg)] text-[var(--success-text)]"
                        : "border-red-200 bg-[var(--danger-bg)] text-red-600"
                    }`}
                  >
                    {wordParseError}
                  </div>
                )}

                {/* Word format hint */}
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs text-[var(--text-muted)]">
                  <p className="font-semibold text-[var(--text-secondary)] mb-1">📄 Format Word yang didukung:</p>
                  <pre className="font-mono text-[10px] leading-relaxed whitespace-pre-wrap">{`1. Apa yang dimaksud dengan fotosintesis?
A. Proses respirasi sel
B. Proses pembuatan makanan pada tumbuhan*
C. Proses penyerapan air
D. Proses reproduksi

2. Soal berikutnya...
A. Opsi A
B. Opsi B
C. Opsi C
D. Opsi D
KUNCI: A`}</pre>
                  <p className="mt-1 text-[10px]">Tandai jawaban benar dengan <code className="bg-black/5 dark:bg-white/10 px-1 rounded">*</code> atau baris <code className="bg-black/5 dark:bg-white/10 px-1 rounded">KUNCI: A</code></p>
                </div>

                {formData.questions.map((q, qIndex) => (
                  <div key={qIndex} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--primary)] dark:text-[#FF8DA1]">Soal #{qIndex + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeQuestion(qIndex)}
                        className="text-xs font-semibold text-[var(--danger-text)] hover:underline"
                      >
                        Hapus Soal
                      </button>
                    </div>

                    <textarea
                      rows={2}
                      value={q.question_text}
                      onChange={(e) => updateQuestionText(qIndex, e.target.value)}
                      placeholder="Tuliskan teks pertanyaan di sini..."
                      required
                      className="block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none focus:border-[#982040]"
                    />

                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold text-[var(--text-muted)]">Opsi Jawaban (Pilih satu sebagai Kunci Jawaban):</p>
                      {q.options.map((opt, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct_opt_${qIndex}`}
                            checked={opt.is_correct}
                            onChange={() => setCorrectOption(qIndex, oIndex)}
                            className="h-4 w-4 text-[var(--primary)] dark:text-[#FF8DA1] focus:ring-[#982040]"
                          />
                          <input
                            type="text"
                            value={opt.option_text}
                            onChange={(e) => updateOptionText(qIndex, oIndex, e.target.value)}
                            placeholder={`Pilihan ${String.fromCharCode(65 + oIndex)}`}
                            required
                            className={`block w-full rounded-lg border px-3 py-1.5 text-xs outline-none ${
                              opt.is_correct ? "border-emerald-500 bg-[var(--success-bg)] font-semibold text-emerald-900" : "border-[var(--border-subtle)] bg-[var(--bg-card)]"
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3">
                <input
                  type="checkbox"
                  id="is_published_asm"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-[var(--primary)] dark:text-[#FF8DA1] focus:ring-[#982040]"
                />
                <label htmlFor="is_published_asm" className="cursor-pointer text-xs font-medium text-[var(--text-primary)]">
                  Terbitkan Langsung (Siswa hanya dapat mengerjakan pada waktu mulai & aktif)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-app)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#982040] px-4 py-2 text-xs font-semibold text-white hover:bg-[#801B36] disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* Student Results Modal */}
      {isResultsModalOpen && selectedAsmForResults && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]">
              <div>
                <h3 className="font-bold text-[var(--text-primary)]">Hasil Assessment Siswa</h3>
                <p className="text-xs text-[var(--text-muted)]">{selectedAsmForResults.Title}</p>
              </div>
              <button onClick={() => setIsResultsModalOpen(false)} className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-card)]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {isLoadingResults ? (
                <div className="flex h-48 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] dark:text-[#FF8DA1]" />
                </div>
              ) : results.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--text-muted)]">Belum ada siswa yang mengerjakan assessment ini.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[var(--bg-app)] text-[var(--text-muted)] uppercase font-semibold">
                      <tr>
                        <th className="px-4 py-3">Nama Siswa</th>
                        <th className="px-4 py-3">NISN</th>
                        <th className="px-4 py-3">Waktu Selesai</th>
                        <th className="px-4 py-3 text-right">Nilai Otomatis</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {results.map((res) => (
                        <tr key={res.ID} className="hover:bg-[var(--bg-app)]">
                          <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">{res.Student?.Name}</td>
                          <td className="px-4 py-3 text-[var(--text-muted)]">{res.Student?.NISN}</td>
                          <td className="px-4 py-3 text-[var(--text-muted)]">{new Date(res.SubmittedAt).toLocaleString("id-ID")}</td>
                          <td className="px-4 py-3 text-right">
                            <span className="inline-flex rounded-full bg-[var(--success-bg)] px-3 py-1 text-xs font-bold text-[var(--success-text)]">
                              {res.Score ?? 0} / 100
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* Quick Schedule Modal */}
      {isScheduleModalOpen && selectedAsmForSchedule && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] shadow-2xl overflow-hidden border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]">
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-[#FDF8EE] border border-[#E5B869]/40 px-2.5 py-0.5 text-[10px] font-bold text-[#A8791E] mb-1">
                  <Clock className="h-3 w-3 text-[#C59B27]" />
                  <span>Aksi Cepat Jadwal</span>
                </div>
                <h3 className="font-extrabold text-base text-[var(--text-primary)]">Atur / Perpanjang Waktu Ujian</h3>
                <p className="text-xs text-[var(--text-secondary)] truncate max-w-[280px]">
                  {selectedAsmForSchedule.Title}
                </p>
              </div>
              <button
                onClick={() => setIsScheduleModalOpen(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveSchedule(e)} className="p-6 space-y-4">
              {/* Presets */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Tombol Pintas Preset Waktu
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyPreset("h1")}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[#982040] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-all cursor-pointer shadow-2xs"
                  >
                    <span>★ Besok (07:00 - 14:00)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset("h3")}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[#982040] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-all cursor-pointer shadow-2xs"
                  >
                    <span>+3 Hari (07:00 - 14:00)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset("now")}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[#982040] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-all cursor-pointer shadow-2xs"
                  >
                    <span>Buka Sekarang</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset("extend2h")}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E5B869] bg-[#FDF8EE] px-2.5 py-2 text-xs font-bold text-[#A8791E] hover:border-[#982040] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-all cursor-pointer shadow-2xs"
                  >
                    <span>+2 Jam dari Selesai</span>
                  </button>
                </div>
              </div>

              {/* Start & End Inputs */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Waktu Mulai Ujian <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduleForm.start_time}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, start_time: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Waktu Selesai Ujian <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduleForm.end_time}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, end_time: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Durasi Pengerjaan Siswa (Menit)
                </label>
                <input
                  type="number"
                  min={5}
                  max={300}
                  required
                  value={scheduleForm.duration_minutes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, duration_minutes: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-app)] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingSchedule}
                  className="btn btn-primary text-xs cursor-pointer shadow-sm disabled:opacity-60"
                >
                  {isSavingSchedule && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Perubahan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalPortal>
      )}
      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        isOpen={!!deleteTarget}
        itemName={deleteTarget?.Title}
        isDeleting={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
