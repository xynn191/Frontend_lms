"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Clock,
  HelpCircle,
  Loader2,
  Send,
  X,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";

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

type StudentAssessmentDetail = {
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

function getAssessmentDetail(item?: StudentAssessmentDetail | null): Assessment {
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

export default function KerjakanAssessmentPage() {
  const params = useParams();
  const assessmentId = params?.id as string;

  const [assessmentData, setAssessmentData] = useState<StudentAssessmentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{ Score: number } | null>(null);
  const [isBeforeStart, setIsBeforeStart] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  // Timer state
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const hasAutoSubmitted = useRef(false);

  useEffect(() => {
    if (!assessmentId) return;
    let ignore = false;

    async function loadAssessment() {
      setIsLoading(true);
      setError("");
      try {
        const res = await apiRequest<ApiResponse<StudentAssessmentDetail>>(`/student/assessments/${assessmentId}`);
        if (!ignore && res.data) {
          setAssessmentData(res.data);

          const asm = getAssessmentDetail(res.data);
          if (!res.data.submission) {
            const now = Date.now();
            const start = new Date(asm.StartTime).getTime();
            const end = new Date(asm.EndTime).getTime();
            if (now < start) {
              setIsBeforeStart(true);
              setIsExpired(false);
            } else if (now > end) {
              setIsBeforeStart(false);
              setIsExpired(true);
              setRemainingSeconds(null);
            } else {
              setIsBeforeStart(false);
              setIsExpired(false);
              // Hitung countdown timer
              const maxDurationSec = (asm.DurationMinutes || 60) * 60;
              const diffToEndSec = Math.max(0, Math.floor((end - now) / 1000));
              const initialSec = Math.min(maxDurationSec, diffToEndSec);
              setRemainingSeconds(initialSec);
            }
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Gagal memuat ujian online.");
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadAssessment();
    return () => {
      ignore = true;
    };
  }, [assessmentId]);

  const questions = useMemo(() => {
    return getAssessmentDetail(assessmentData).Questions || [];
  }, [assessmentData]);

  // Countdown Interval
  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0 || assessmentData?.submission || submissionResult) {
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingSeconds, assessmentData?.submission, submissionResult]);

  const handleSubmit = useCallback(
    async (isAuto = false) => {
      if (isSubmitting || hasAutoSubmitted.current) return;
      if (isAuto) {
        hasAutoSubmitted.current = true;
      } else {
        const answeredCount = Object.keys(selectedAnswers).length;
        if (answeredCount < questions.length) {
          const confirmed = window.confirm(
            `Anda baru menjawab ${answeredCount} dari ${questions.length} soal. Yakin ingin mengumpulkan sekarang?`
          );
          if (!confirmed) return;
        }
      }

      setIsSubmitting(true);
      setError("");

      try {
        const answerPayload = Object.entries(selectedAnswers).map(([qId, oId]) => ({
          question_id: Number(qId),
          selected_option_id: Number(oId),
        }));

        const res = await apiRequest<ApiResponse<{ Score: number }>>(
          `/student/assessments/${assessmentId}/submit`,
          {
            method: "POST",
            body: JSON.stringify({ answers: answerPayload }),
          }
        );

        setSubmissionResult(res.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal mengirimkan jawaban ujian.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [assessmentId, isSubmitting, questions.length, selectedAnswers]
  );

  // Auto-submit when timer reaches 0
  useEffect(() => {
    if (
      remainingSeconds === 0 &&
      !isBeforeStart &&
      !isExpired &&
      !hasAutoSubmitted.current &&
      !assessmentData?.submission &&
      !submissionResult
    ) {
      void handleSubmit(true);
    }
  }, [remainingSeconds, isBeforeStart, isExpired, assessmentData?.submission, submissionResult, handleSubmit]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] dark:text-[#FF8DA1] mb-2" />
        <p className="text-sm text-[var(--text-secondary)]">Memuat lembar ujian online...</p>
      </div>
    );
  }

  if (error || !assessmentData) {
    const isScheduled = error?.toLowerCase().includes("belum dimulai");
    return (
      <div className="max-w-2xl mx-auto my-12 animate-fade-in text-center">
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl shadow-sm p-8 sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FDF8EE] text-[#A8791E] border border-[#E5B869]/50 mb-5 shadow-2xs">
            {isScheduled ? <Clock className="h-10 w-10 text-[#C59B27]" /> : <AlertCircle className="h-10 w-10 text-red-500" />}
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-2">
            {isScheduled ? "Ujian Belum Dimulai" : "Ujian Tidak Tersedia"}
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
            {error || "Ujian tidak ditemukan, belum dipublikasikan, atau jadwalnya telah berakhir."}
          </p>

          <div>
            <Link
              href="/dashboard/siswa/assessment"
              className="btn btn-primary text-xs inline-flex items-center gap-2 shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Ujian
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Jika waktu ujian belum tiba
  if (isBeforeStart && assessmentData) {
    const asm = getAssessmentDetail(assessmentData);
    const start = new Date(asm.StartTime);
    return (
      <div className="max-w-2xl mx-auto my-12 animate-fade-in text-center">
        <div className="card rounded-3xl shadow-sm p-8 sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FDF8EE] dark:bg-[#E5B869]/10 text-[#A8791E] border border-[#E5B869]/50 mb-4 shadow-2xs">
            <Clock className="h-10 w-10 text-[#C59B27]" />
          </div>

          <span className="badge badge-gold text-xs font-bold mb-3">★ Jadwal Belum Terbuka</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-2">
            Ujian Belum Dimulai
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mb-3 max-w-md mx-auto">
            Assessment ini dijadwalkan dibuka oleh guru pengampu pada:
          </p>
          <div className="inline-block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] mb-6 shadow-2xs">
            {start.toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })} WIB
          </div>

          <div>
            <Link
              href="/dashboard/siswa/assessment"
              className="btn btn-primary text-xs inline-flex items-center gap-2 shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Ujian
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Jika jadwal ujian telah berakhir dan siswa belum mengumpulkan
  if (isExpired && assessmentData && !assessmentData.submission) {
    const asm = getAssessmentDetail(assessmentData);
    const end = new Date(asm.EndTime);
    return (
      <div className="max-w-2xl mx-auto my-12 animate-fade-in text-center">
        <div className="card rounded-3xl shadow-sm p-8 sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--danger-bg)] text-[var(--danger-text)] border border-red-500/30 mb-4 shadow-2xs">
            <AlertCircle className="h-10 w-10" />
          </div>

          <span className="badge bg-[var(--danger-bg)] text-[var(--danger-text)] text-xs font-bold mb-3">
            Jadwal Berakhir
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-2">
            Jadwal Ujian Telah Berakhir
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mb-3 max-w-md mx-auto">
            Batas waktu pengerjaan ujian ini telah berakhir dan tidak dapat dikerjakan lagi:
          </p>
          <div className="inline-block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] mb-6 shadow-2xs">
            {end.toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            WIB
          </div>

          <div>
            <Link
              href="/dashboard/siswa/assessment"
              className="btn btn-primary text-xs inline-flex items-center gap-2 shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Ujian
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Jika sudah dikumpulkan sebelumnya atau baru saja dikumpulkan
  const finalScore = submissionResult?.Score ?? assessmentData.submission?.Score;
  if (assessmentData.submission || submissionResult) {
    return (
      <div className="max-w-2xl mx-auto my-12 animate-fade-in text-center">
        <div className="card rounded-3xl shadow-sm p-8 sm:p-12">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 mb-6 ring-8 ring-emerald-50 dark:ring-emerald-950/20">
            <Award className="h-12 w-12" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-2">
            Ujian Telah Tuntas!
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Jawaban Anda telah tersimpan dan dievaluasi secara otomatis oleh sistem LMS Veyora.
          </p>

          <div className="inline-flex flex-col items-center justify-center rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] p-6 mb-8 min-w-[200px]">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] dark:text-[#FF8DA1]">Nilai Akhir Anda</span>
            <span className="text-5xl font-black text-[var(--text-primary)] mt-1">
              {finalScore !== null && finalScore !== undefined ? finalScore : "—"}
            </span>
            <span className="text-[11px] text-[var(--text-muted)] mt-1">Skala Maksimal 100</span>
          </div>

          <div>
            <Link
              href="/dashboard/siswa/assessment"
              className="inline-flex items-center gap-2 bg-[#982040] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#801B36] transition-colors shadow-sm text-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Ujian
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center card rounded-2xl p-8">
        <HelpCircle className="h-12 w-12 text-amber-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">Belum Ada Soal</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-6">Guru pengampu belum mengunggah butir pertanyaan untuk ujian ini.</p>
        <Link
          href="/dashboard/siswa/assessment"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#982040] text-white rounded-lg text-sm font-medium hover:bg-[#801B36]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali
        </Link>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const formatTimer = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const isLowTime = remainingSeconds !== null && remainingSeconds < 300; // < 5 mins

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Top Bar Ujian */}
      <div className="card rounded-2xl shadow-sm p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-4 z-20">
        <div>
          <span className="bg-[#FFF0F3] dark:bg-[#982040]/20 text-[#982040] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
            {getAssessmentDetail(assessmentData).ClassSubject?.Subject?.Name || "Ujian Online"}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1">
            {getAssessmentDetail(assessmentData).Title}
          </h1>
        </div>

        {remainingSeconds !== null && (
          <div
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-base font-extrabold border shadow-sm ${
              isLowTime
                ? "bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 animate-pulse"
                : "bg-[#FFF0F3] dark:bg-[#982040]/20 border-[#CBD5E1] dark:border-[var(--border-subtle)] text-[#982040]"
            }`}
          >
            <Clock className="h-5 w-5" />
            <span>Sisa Waktu: {formatTimer(remainingSeconds)}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Grid: Lembar Soal & Navigasi Nomor */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Kolom Soal (3 Cols) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="card rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-[var(--bg-app)]/50 border-b border-[var(--border-subtle)] px-6 py-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] dark:text-[#FF8DA1]">
                Soal Nomor {currentIndex + 1} dari {questions.length}
              </span>
              <span className="text-xs text-[var(--text-muted)] bg-[var(--bg-card)] px-3 py-1 rounded-md border border-[var(--border-subtle)]">
                Pilihan Ganda
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-base sm:text-lg font-medium text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                {currentQuestion.QuestionText}
              </p>

              <div className="space-y-3 pt-2">
                {currentQuestion.Options.map((opt, idx) => {
                  const isSelected = selectedAnswers[currentQuestion.ID] === opt.ID;
                  const letter = String.fromCharCode(65 + idx);

                  return (
                    <button
                      key={opt.ID}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.ID]: opt.ID,
                        }))
                      }
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? "border-[#982040] bg-[#FFF0F3] dark:bg-[#982040]/20 text-[var(--text-primary)] shadow-sm font-medium"
                          : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--text-muted)] text-[var(--text-primary)]"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          isSelected
                            ? "bg-[#982040] text-white"
                            : "bg-[var(--bg-app)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm pt-0.5 leading-relaxed">{opt.OptionText}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigasi Prev / Next */}
            <div className="bg-[var(--bg-app)]/50 border-t border-[var(--border-subtle)] px-6 py-4 flex items-center justify-between">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((c) => c - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-app)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" /> Soal Sebelumnya
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((c) => c + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-[#982040] text-white hover:bg-[#801B36] transition-colors shadow-sm cursor-pointer"
                >
                  Soal Berikutnya <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSubmit(false)}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Mengumpulkan...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Selesai & Kumpulkan</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Kolom Lembar Nomor Soal (1 Col) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card rounded-2xl shadow-sm p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Daftar Nomor Soal
            </h4>

            <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = selectedAnswers[q.ID] !== undefined;
                const isCurrent = idx === currentIndex;

                return (
                  <button
                    key={q.ID}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-xl text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${
                      isCurrent
                        ? "ring-2 ring-offset-2 ring-[#982040] bg-[#982040] text-white shadow-md"
                        : isAnswered
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700"
                        : "bg-[var(--bg-app)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:border-[var(--text-muted)]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2 text-[11px] text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                <span>Sudah Dijawab ({Object.keys(selectedAnswers).length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[var(--border-subtle)]" />
                <span>Belum Dijawab ({questions.length - Object.keys(selectedAnswers).length})</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleSubmit(false)}
              disabled={isSubmitting}
              className="w-full mt-4 flex items-center justify-center gap-2 bg-emerald-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Kumpulkan Ujian</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
