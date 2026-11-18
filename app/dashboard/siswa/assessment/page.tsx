"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  PlayCircle,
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

type StudentAssessmentItem = {
  Assessment: Assessment;
  submission?: {
    ID: number;
    Score?: number | null;
    SubmittedAt: string;
  };
};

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
    setQuizScoreResult(null);
    setUserAnswers({});
    setCurrentQuizItem(item);
    setIsQuizModalOpen(true);

    try {
      const res = await apiRequest<ApiResponse<StudentAssessmentItem>>(`/student/assessments/${item.Assessment.ID}`);
      setActiveQuestions(res.data.Assessment.Questions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pertanyaan assessment.");
      setIsQuizModalOpen(false);
    }
  };

  const handleSelectOption = (questionID: number, optionID: number) => {
    setUserAnswers((prev) => ({ ...prev, [questionID]: optionID }));
  };

  const handleSubmitQuiz = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentQuizItem) return;

    const answerArray = Object.entries(userAnswers).map(([qId, oId]) => ({
      question_id: Number(qId),
      selected_option_id: Number(oId),
    }));

    if (answerArray.length < activeQuestions.length) {
      if (!window.confirm("Ada pertanyaan yang belum dijawab. Yakin ingin mengumpulkan?")) return;
    }

    setIsSubmittingQuiz(true);
    setError("");
    try {
      const res = await apiRequest<ApiResponse<{ Score: number }>>(`/student/assessments/${currentQuizItem.Assessment.ID}/submit`, {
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
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Assessment Pilihan Ganda</h2>
        <p className="text-sm text-[#475569]">Kerjakan kuis pilihan ganda sesuai dengan jadwal aktif yang ditentukan.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <Check className="h-5 w-5 shrink-0" />
          {notice}
        </div>
      )}

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#006ADB]" />
        </div>
      ) : assessments.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-12 text-center text-sm text-[#64748B]">
          Belum ada assessment yang diterbitkan untuk kelas Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {assessments.map((item) => {
            const asm = item.Assessment;
            const isSubmitted = !!item.submission;
            const now = new Date();
            const start = new Date(asm.StartTime);
            const end = new Date(asm.EndTime);
            const isActiveSchedule = now >= start && now <= end;

            return (
              <div key={asm.ID} className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="bg-[#EBF3FC] text-[#006ADB] px-2.5 py-1 rounded-full text-xs font-semibold">
                      {asm.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
                    </span>
                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" /> Selesai
                      </span>
                    ) : isActiveSchedule ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800 animate-pulse">
                        Jadwal Aktif
                      </span>
                    ) : now < start ? (
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-600">
                        Belum Dimulai
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800">
                        Berakhir
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-[#F4F6FB] p-2.5 rounded-lg text-[#006ADB]">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#0F172A] leading-tight mb-1">{asm.Title}</h3>
                      <p className="text-xs text-[#475569]">Guru: {asm.ClassSubject?.Teacher?.Name || "Guru Pengampu"}</p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs text-[#334155]">{asm.Description || "Tidak ada petunjuk deskripsi."}</p>

                  <div className="mt-4 space-y-1 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#006ADB]" />
                      <span>{start.toLocaleDateString("id-ID")} - {end.toLocaleDateString("id-ID")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#006ADB]" />
                      <span>Durasi: {asm.DurationMinutes} Menit</span>
                    </div>
                  </div>

                  {item.submission?.Score !== null && item.submission?.Score !== undefined && (
                    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center">
                      <p className="text-xs font-bold text-emerald-900">Nilai Anda: {item.submission.Score} / 100</p>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
                  {isSubmitted ? (
                    <div className="text-center text-xs font-semibold text-emerald-600">
                      Anda telah mengumpulkan assessment ini.
                    </div>
                  ) : isActiveSchedule ? (
                    <button
                      onClick={() => void openQuizRunner(item)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#006ADB] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0058B6] transition-colors shadow-sm"
                    >
                      <PlayCircle className="h-4 w-4" /> Kerjakan Assessment Sekarang
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full inline-flex items-center justify-center rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-400 cursor-not-allowed"
                    >
                      {now < start ? "Belum Dibuka" : "Jadwal Telah Berakhir"}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4 bg-[#F8FAFC]">
              <div>
                <h3 className="font-bold text-[#0F172A]">{currentQuizItem.Assessment.Title}</h3>
                <p className="text-xs text-[#64748B]">Durasi: {currentQuizItem.Assessment.DurationMinutes} Menit</p>
              </div>
              <button onClick={() => setIsQuizModalOpen(false)} className="rounded-md p-1 text-[#475569] hover:bg-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {quizScoreResult !== null ? (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A]">Assessment Berhasil Dikumpulkan!</h3>
                  <div className="inline-block rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-3">
                    <p className="text-xs font-semibold text-emerald-800">NILAI ANDA</p>
                    <p className="text-3xl font-extrabold text-emerald-700">{quizScoreResult} / 100</p>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={() => setIsQuizModalOpen(false)}
                      className="rounded-lg bg-[#006ADB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0058B6]"
                    >
                      Tutup Modal
                    </button>
                  </div>
                </div>
              ) : activeQuestions.length === 0 ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[#006ADB]" />
                </div>
              ) : (
                <form onSubmit={(e) => void handleSubmitQuiz(e)} className="space-y-6">
                  {activeQuestions.map((q, qIndex) => (
                    <div key={q.ID} className="rounded-xl border border-[#E2E8F0] p-4 bg-[#F8FAFC] space-y-3">
                      <p className="font-bold text-sm text-[#0F172A]">
                        {qIndex + 1}. {q.QuestionText}
                      </p>
                      <div className="space-y-2">
                        {q.Options.map((opt, oIndex) => {
                          const isSelected = userAnswers[q.ID] === opt.ID;
                          return (
                            <label
                              key={opt.ID}
                              className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer text-xs transition-colors ${
                                isSelected ? "border-[#006ADB] bg-[#EBF3FC] font-semibold text-[#006ADB]" : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9]"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q_${q.ID}`}
                                checked={isSelected}
                                onChange={() => handleSelectOption(q.ID, opt.ID)}
                                className="h-4 w-4 text-[#006ADB] focus:ring-[#006ADB]"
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

                  <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
                    <button
                      type="button"
                      onClick={() => setIsQuizModalOpen(false)}
                      className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingQuiz}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#006ADB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0058B6] disabled:opacity-60"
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
      )}
    </div>
  );
}
