"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { ModalPortal } from "@/components/ui/ModalPortal";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { apiRequest, ApiResponse } from "@/lib/api";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";

type StudentTaskItem = {
  ID: number;
  Title: string;
  Description: string;
  AttachmentURL?: string;
  AttachmentLink?: string;
  DueDate: string;
  ClassSubject?: {
    Subject?: { Name: string };
    Teacher?: { Name: string };
  };
  submission?: {
    ID: number;
    FileURL?: string;
    LinkURL?: string;
    Score?: number | null;
    Feedback?: string;
    SubmittedAt: string;
  };
};

export default function SiswaTugasPage() {
  const [tasks, setTasks] = useState<StudentTaskItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Submit Modal
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<StudentTaskItem | null>(null);
  const [fileUrl, setFileUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setError("");
      try {
        const res = await apiRequest<ApiResponse<StudentTaskItem[]>>("/student/tasks");
        if (!ignore) setTasks(res.data || []);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat tugas.");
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
      const res = await apiRequest<ApiResponse<StudentTaskItem[]>>("/student/tasks");
      setTasks(res.data);
    } catch {
      // ignore
    }
  };

  const openSubmitModal = (t: StudentTaskItem) => {
    setSelectedTask(t);
    setFileUrl(t.submission?.FileURL || "");
    setLinkUrl(t.submission?.LinkURL || "");
    setIsSubmitModalOpen(true);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setError("Ukuran file melebihi 25 MB!");
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const payload = await apiRequest<{ url: string }>("/upload", {
        method: "POST",
        body: uploadFormData,
      });

      setFileUrl(payload.url);
      setNotice(`File "${file.name}" berhasil diunggah!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmitTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    if (!fileUrl && !linkUrl) {
      setError("Harap sertakan lampiran file atau tautan jawaban!");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await apiRequest(`/student/tasks/${selectedTask.ID}/submit`, {
        method: "POST",
        body: JSON.stringify({
          file_url: fileUrl,
          link_url: linkUrl,
        }),
      });
      setNotice("Tugas berhasil dikumpulkan!");
      setIsSubmitModalOpen(false);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengumpulkan tugas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Tugas Saya</h2>
        <p className="text-sm text-[var(--text-secondary)]">Kerjakan dan kumpulkan tugas sesuai tenggat waktu.</p>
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
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum Ada Tugas Diterbitkan"
          description="Belum ada tugas yang diterbitkan untuk kelas Anda."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {tasks.map((t) => {
            const isSubmitted = !!t.submission;
            const score = t.submission?.Score;
            return (
              <div key={t.ID} className="card rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-border)] px-2.5 py-1 rounded-full text-xs font-semibold">
                      {t.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
                    </span>
                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Dikumpulkan
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                        Belum Dikumpulkan
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-[var(--primary-soft)] p-2.5 rounded-lg text-[var(--primary)] border border-[var(--primary-border)]">
                      <ClipboardList className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--text-primary)] leading-tight mb-1">{t.Title}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">Guru: {t.ClassSubject?.Teacher?.Name || "Guru Pengampu"}</p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs text-[var(--text-secondary)]">{t.Description || "Tidak ada petunjuk deskripsi."}</p>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-rose-500 dark:text-rose-400">
                    <Calendar className="h-4 w-4 shrink-0" />
                    <span>Tenggat: {new Date(t.DueDate).toLocaleString("id-ID")}</span>
                  </div>

                  {score !== null && score !== undefined && (
                    <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Nilai Guru: {score} / 100</p>
                      {t.submission?.Feedback && (
                        <p className="mt-0.5 text-xs italic text-emerald-600 dark:text-emerald-400">&quot;{t.submission.Feedback}&quot;</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex gap-2">
                  <Link
                    href={`/dashboard/siswa/tugas/${t.ID}`}
                    className="flex-1 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#E5B869] transition-colors"
                  >
                    Detail Tugas
                  </Link>
                  <button
                    onClick={() => openSubmitModal(t)}
                    className="flex-1 inline-flex items-center justify-center rounded-lg bg-[#982040] px-3 py-2 text-xs font-semibold text-white hover:bg-[#801B36] transition-colors cursor-pointer"
                  >
                    {isSubmitted ? "Ubah Kumpul" : "Kumpulkan"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submission Modal */}
      {isSubmitModalOpen && selectedTask && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <div>
                <h3 className="font-bold text-[var(--text-primary)]">Pengumpulan Tugas</h3>
                <p className="text-xs text-[var(--text-muted)]">{selectedTask.Title}</p>
              </div>
              <button onClick={() => setIsSubmitModalOpen(false)} className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmitTask(e)} className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Upload File Jawaban (Max 25 MB)</label>
                <div className="mt-1 flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] transition-colors">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {isUploading ? "Mengunggah..." : "Pilih File"}
                    <input type="file" className="sr-only" onChange={(e) => void handleFileUpload(e)} disabled={isUploading} />
                  </label>
                  {fileUrl && <span className="text-xs font-medium text-[var(--success-text)] truncate">File Terlampir ✓</span>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Tautan / URL Jawaban (Opsional)</label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm outline-none focus:border-[#982040]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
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
                  Kirim Jawaban
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
