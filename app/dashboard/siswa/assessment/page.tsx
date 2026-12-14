"use client";

import { FormEvent, useEffect, useState } from "react";
import { ModalPortal } from "@/components/ui/ModalPortal";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Lock,
  PlayCircle,
  X,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";

type Option = {
  ID: number;
  OptionText: string;
};

type Question = {
  ID: number;
  QuestionText: string;
  Options: Option[];
};

type Assessment = {
  ID: number;
  Title: string;
  Description: string;
  StartTime: string;
  EndTime: string;
  DurationMinutes: number;
  Questions?: Question[];
  ClassSubject?: {
    Subject?: { Name: string };
    Teacher?: { Name: string };
  };
};

type StudentAssessmentItem = {
  ID?: number;
  Title?: string;
  Description?: string;
  StartTime?: string;
  EndTime?: string;
  DurationMinutes?: number;
  Questions?: Question[];
  ClassSubject?: {
    Subject?: { Name: string };
    Teacher?: { Name: string };
  };
  Assessment?: Assessment;
  assessment?: Assessment;
  submission?: {
    ID: number;
    Score?: number | null;
    SubmittedAt: string;
  };
};

function getAssessmentData(item?: StudentAssessmentItem | null): Assessment {
  if (!item) {
    return {
      ID: 0,
      Title: "Assessment",
      Description: "",
      StartTime: new Date().toISOString(),
      EndTime: new Date(Date.now() + 86400000).toISOString(),
      DurationMinutes: 60,
    };
  }
  const nested = item.Assessment || item.assessment;
  if (nested) {
    return {
      ID: nested.ID || 0,
      Title: nested.Title || "Assessment",
      Description: nested.Description || "",
      StartTime: nested.StartTime || new Date().toISOString(),
      EndTime: nested.EndTime || new Date(Date.now() + 86400000).toISOString(),
      DurationMinutes: nested.DurationMinutes || 60,
      Questions: nested.Questions,
      ClassSubject: nested.ClassSubject,
    };
  }
  return {
    ID: item.ID || 0,
    Title: item.Title || "Assessment",
    Description: item.Description || "",
    StartTime: item.StartTime || new Date().toISOString(),
    EndTime: item.EndTime || new Date(Date.now() + 86400000).toISOString(),
    DurationMinutes: item.DurationMinutes || 60,
    Questions: item.Questions,
    ClassSubject: item.ClassSubject,
  };
}

export default function SiswaAssessmentPage() {
  const [assessments, setAssessments] = useState<StudentAssessmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Quiz Runner Modal
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [currentQuizItem, setCurrentQuizItem] = useState<StudentAssessmentItem | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [quizScoreResult, setQuizScoreResult] = useState<number | null>(null);
  const [showIncompleteConfirm, setShowIncompleteConfirm] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setError("");
      try {
        const res = await apiRequest<ApiResponse<StudentAssessmentItem[]>>("/student/assessments");
        if (!ignore) setAssessments(res.data || []);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat assessment.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    void load();
    return () => {
      ignore = true;
    };
  }, []);

  const refreshData = async () => {
    try {
      const res = await apiRequest<ApiResponse<StudentAssessmentItem[]>>("/student/assessments");
      setAssessments(res.data);
    } catch {
      // ignore
    }
  };

  const openQuizRunner = async (item: StudentAssessmentItem) => {
    setError("");
    setNotice("");

    const asm = getAssessmentData(item);
    const start = new Date(asm.StartTime);
    if (new Date() < start) {
      setError(`Assessment belum dibuka. Jadwal pelaksanaan: ${start.toLocaleString("id-ID")}`);
      return;
    }

    setQuizScoreResult(null);
    setUserAnswers({});
    setShowIncompleteConfirm(false);
    setCurrentQuizItem(item);
    setIsQuizModalOpen(true);

    try {
      const res = await apiRequest<ApiResponse<StudentAssessmentItem>>(`/student/assessments/${asm.ID}`);
      const detailAsm = getAssessmentData(res.data);
      setActiveQuestions(detailAsm.Questions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pertanyaan assessment.");
      setIsQuizModalOpen(false);
    }
  };

  const handleSelectOption = (questionID: number, optionID: number) => {
    setUserAnswers((prev) => ({ ...prev, [questionID]: optionID }));
  };

  const handleSubmitQuiz = async (e?: FormEvent, force = false) => {
    if (e) e.preventDefault();
    if (!currentQuizItem) return;

    const currentAsm = getAssessmentData(currentQuizItem);
    const answerArray = Object.entries(userAnswers).map(([qId, oId]) => ({
      question_id: Number(qId),
      selected_option_id: Number(oId),
    }));

    if (!force && answerArray.length < activeQuestions.length) {
      setShowIncompleteConfirm(true);
      return;
    }

    setShowIncompleteConfirm(false);
    setIsSubmittingQuiz(true);
    setError("");
    try {
      const res = await apiRequest<ApiResponse<{ Score: number }>>(`/student/assessments/${currentAsm.ID}/submit`, {
        method: "POST",
        body: JSON.stringify({ answers: answerArray }),
      });
      setQuizScoreResult(res.data.Score);
      setNotice("Assessment berhasil dikumpulkan!");
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengumpulkan assessment.");
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Assessment Pilihan Ganda</h2>
        <p className="text-sm text-[var(--text-secondary)]">Kerjakan kuis pilihan ganda sesuai dengan jadwal aktif yang ditentukan.</p>
      </div>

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

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : assessments.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum Ada Assessment Diterbitkan"
          description="Belum ada assessment pilihan ganda yang diterbitkan untuk kelas Anda."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {assessments.map((item, idx) => {
            const asm = getAssessmentData(item);
            const isSubmitted = !!item.submission;
            const now = new Date();
            const start = new Date(asm.StartTime);
            const end = new Date(asm.EndTime);
            const isActiveSchedule = now >= start && now <= end;

            return (
              <div key={asm.ID || idx} className="card rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-border)] px-2.5 py-1 rounded-full text-xs font-semibold">
                      {asm.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
                    </span>
                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Selesai
                      </span>
                    ) : isActiveSchedule ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] px-2.5 py-1 text-xs font-bold text-[var(--primary)] animate-pulse">
                        Jadwal Aktif
                      </span>
                    ) : now < start ? (
                      <span className="badge badge-gold text-xs font-bold shadow-2xs">
                        <Clock className="h-3 w-3 mr-1 text-[#C59B27]" /> Terjadwal
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                        Berakhir
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-[var(--primary-soft)] p-2.5 rounded-xl text-[var(--primary)] border border-[var(--primary-border)] shadow-2xs">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[var(--text-primary)] leading-tight mb-1">{asm.Title}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">Guru: {asm.ClassSubject?.Teacher?.Name || "Guru Pengampu"}</p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs text-[var(--text-secondary)]">{asm.Description || "Tidak ada petunjuk deskripsi."}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-[var(--text-muted)] rounded-xl bg-[var(--bg-app)] p-3 border border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1] shrink-0" />
                      <span className="font-medium text-[var(--text-primary)]">
                        {start.toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} s.d.{" "}
                        {end.toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1] shrink-0" />
                      <span>Durasi Pengerjaan: <strong>{asm.DurationMinutes} Menit</strong></span>
                    </div>
                  </div>

                  {item.submission?.Score !== null && item.submission?.Score !== undefined && (
                    <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Nilai Anda: {item.submission.Score} / 100</p>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">
                  {isSubmitted ? (
                    <div className="text-center text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 rounded-xl py-2.5 border border-emerald-500/30">
                      ✓ Ujian telah selesai dikumpulkan
                    </div>
                  ) : isActiveSchedule ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void openQuizRunner(item)}
                        className="flex-1 inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[#E5B869] transition-colors cursor-pointer shadow-2xs"
                      >
                        Mode Modal
                      </button>
                      <Link
                        href={`/dashboard/siswa/assessment/${asm.ID}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#982040] px-2.5 py-2 text-xs font-bold text-white hover:bg-[#801B36] transition-colors shadow-sm ring-1 ring-[#E5B869]/40 hover:ring-[#E5B869]"
                      >
                        <PlayCircle className="h-3.5 w-3.5" /> Halaman Ujian
                      </Link>
                    </div>
                  ) : now < start ? (
                    <button
                      disabled
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs font-bold text-[var(--text-muted)] cursor-not-allowed"
                    >
                      <Lock className="h-3.5 w-3.5" /> Belum Dimulai (Terjadwal)
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)]/50 px-3 py-2 text-xs font-semibold text-[var(--text-muted)] cursor-not-allowed"
                    >
                      Jadwal Telah Berakhir
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quiz Runner Modal */}
      {isQuizModalOpen && currentQuizItem && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]">
              <div>
                <h3 className="font-bold text-[var(--text-primary)]">{getAssessmentData(currentQuizItem).Title}</h3>
                <p className="text-xs text-[#9C8E93]">Durasi: {getAssessmentData(currentQuizItem).DurationMinutes} Menit</p>
              </div>
              <button onClick={() => setIsQuizModalOpen(false)} className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-card)]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {quizScoreResult !== null ? (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success-text)]">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)]">Assessment Berhasil Dikumpulkan!</h3>
                  <div className="inline-block rounded-xl border border-emerald-500/30 bg-[var(--success-bg)] px-6 py-3">
                    <p className="text-xs font-semibold text-[var(--success-text)]">NILAI ANDA</p>
                    <p className="text-3xl font-extrabold text-[var(--success-text)]">{quizScoreResult} / 100</p>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={() => setIsQuizModalOpen(false)}
                      className="rounded-lg bg-[#982040] px-5 py-2 text-xs font-semibold text-white hover:bg-[#801B36]"
                    >
                      Tutup Modal
                    </button>
                  </div>
                </div>
              ) : activeQuestions.length === 0 ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] dark:text-[#FF8DA1]" />
                </div>
              ) : (
                <form onSubmit={(e) => void handleSubmitQuiz(e)} className="space-y-6">
                  {activeQuestions.map((q, qIndex) => (
                    <div key={q.ID} className="rounded-xl border border-[var(--border-subtle)] p-4 bg-[var(--bg-app)] space-y-3">
                      <p className="font-bold text-sm text-[var(--text-primary)]">
                        {qIndex + 1}. {q.QuestionText}
                      </p>
                      <div className="space-y-2">
                        {q.Options.map((opt, oIndex) => {
                          const isSelected = userAnswers[q.ID] === opt.ID;
                          return (
                            <label
                              key={opt.ID}
                              className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer text-xs transition-colors ${
                                isSelected ? "border-[#982040] bg-[var(--primary-soft)] font-semibold text-[var(--primary)] dark:text-[#FF8DA1]" : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[#F1F5F9]"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q_${q.ID}`}
                                checked={isSelected}
                                onChange={() => handleSelectOption(q.ID, opt.ID)}
                                className="h-4 w-4 text-[var(--primary)] dark:text-[#FF8DA1] focus:ring-[#982040]"
                              />
                              <span>
                                <strong className="mr-1">{String.fromCharCode(65 + oIndex)}.</strong> {opt.OptionText}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {showIncompleteConfirm && (
                    <div className="rounded-xl border border-amber-500/30 bg-[var(--warning-bg)] p-4 space-y-2">
                      <div className="flex items-center gap-2 text-[var(--warning-text)] text-xs font-bold">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>Perhatian: Masih ada {activeQuestions.length - Object.keys(userAnswers).length} soal yang belum Anda jawab.</span>
                      </div>
                      <p className="text-[11px] text-[var(--warning-text)]">
                        Soal yang tidak dijawab akan bernilai 0. Yakin ingin mengumpulkan sekarang?
                      </p>
                      <div className="flex gap-2 justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setShowIncompleteConfirm(false)}
                          className="rounded-lg border border-amber-300 bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--warning-text)] hover:bg-[var(--warning-bg)]"
                        >
                          Periksa Kembali
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSubmitQuiz(undefined, true)}
                          className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                        >
                          Tetap Kumpulkan
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => setIsQuizModalOpen(false)}
                      className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-app)]"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingQuiz}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#982040] px-5 py-2 text-xs font-semibold text-white hover:bg-[#801B36] disabled:opacity-60"
                    >
                      {isSubmittingQuiz && <Loader2 className="h-4 w-4 animate-spin" />}
                      Kumpulkan Jawaban
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
