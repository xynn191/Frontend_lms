"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Link as LinkIcon,
  Loader2,
  Paperclip,
  UploadCloud,
  X,
  Eye,
} from "lucide-react";
import { apiRequest, ApiResponse, fileUrl as getFileUrl } from "@/lib/api";
import { parseAttachments } from "@/lib/attachments";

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

export default function DetailTugasPage() {
  const params = useParams();
  const taskId = params?.id as string;

  const [task, setTask] = useState<StudentTaskItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId) return;
    let ignore = false;

    async function loadTask() {
      setIsLoading(true);
      setError("");
      try {
        const res = await apiRequest<ApiResponse<StudentTaskItem>>(`/student/tasks/${taskId}`);
        if (!ignore && res.data) {
          setTask(res.data);
          if (res.data.submission) {
            setFileUrl(res.data.submission.FileURL || "");
            setLinkUrl(res.data.submission.LinkURL || "");
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Gagal memuat detail tugas.");
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadTask();
    return () => {
      ignore = true;
    };
  }, [taskId]);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setError("Ukuran file melebihi batas 25 MB!");
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await apiRequest<{ url: string; filename: string }>("/upload", {
        method: "POST",
        body: formData,
      });

      setFileUrl(res.url);
      setFileName(res.filename);
      setNotice("File berhasil diunggah.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!fileUrl && !linkUrl) {
      setError("Silakan unggah file lampiran atau masukkan link tugas!");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setNotice("");
    try {
      await apiRequest<ApiResponse<unknown>>(`/student/tasks/${taskId}/submit`, {
        method: "POST",
        body: JSON.stringify({
          file_url: fileUrl,
          link_url: linkUrl,
        }),
      });

      setNotice("Tugas berhasil dikumpulkan!");
      // Reload task data
      const updated = await apiRequest<ApiResponse<StudentTaskItem>>(`/student/tasks/${taskId}`);
      if (updated.data) {
        setTask(updated.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengumpulkan tugas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] dark:text-[#FF8DA1] mb-2" />
        <p className="text-sm text-[var(--text-secondary)]">Memuat detail tugas...</p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center">
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">Tugas Tidak Ditemukan</h2>
        <p className="text-sm text-[var(--text-secondary)] mb-6">Tugas yang Anda cari tidak tersedia atau belum diterbitkan.</p>
        <Link
          href="/dashboard/siswa/tugas"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#982040] text-white rounded-lg text-sm font-medium hover:bg-[#801B36]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Tugas
        </Link>
      </div>
    );
  }

  const isSubmitted = Boolean(task.submission);
  const dueDate = task.DueDate ? new Date(task.DueDate) : null;
  const isOverdue = dueDate ? new Date() > dueDate : false;

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
      <Link
        href="/dashboard/siswa/tugas"
        className="inline-flex items-center text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Daftar Tugas
      </Link>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      {notice && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="card rounded-2xl shadow-xs overflow-hidden">
        {/* Header Tugas */}
        <div className="border-b border-[var(--border-subtle)] p-6 sm:p-8 bg-[var(--bg-app)]/40">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="bg-[#FFF0F3] dark:bg-[#982040]/20 text-[#982040] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
              {task.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
            </span>

            {isSubmitted ? (
              <span className="flex items-center gap-1.5 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-full text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4" /> Sudah Dikumpulkan
              </span>
            ) : isOverdue ? (
              <span className="flex items-center gap-1.5 bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Clock className="h-4 w-4" /> Lewat Batas Waktu
              </span>
            ) : (
              <span className="flex items-center gap-1.5 bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Clock className="h-4 w-4" /> Menunggu Pengumpulan
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-3">
            {task.Title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span>Guru: <strong>{task.ClassSubject?.Teacher?.Name || "Guru Pengampu"}</strong></span>
            {dueDate && (
              <span className={`flex items-center gap-1 font-medium ${isOverdue ? "text-red-600 dark:text-red-400" : "text-[var(--text-secondary)]"}`}>
                <Calendar className="h-3.5 w-3.5" />
                Batas Waktu: {dueDate.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </span>
            )}
          </div>
        </div>

        {/* Petunjuk / Deskripsi */}
        <div className="p-6 sm:p-8 border-b border-[var(--border-subtle)] space-y-4">
          <h3 className="font-bold text-[var(--text-primary)] text-base">Instruksi & Petunjuk Tugas</h3>
          <div className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap bg-[var(--bg-app)] p-4 rounded-xl border border-[var(--border-subtle)]">
            {task.Description || "Tidak ada petunjuk instruksi khusus."}
          </div>

          {/* Lampiran dari Guru (Multi-file & Screenshot) */}
          {(() => {
            const atts = parseAttachments(task.AttachmentURL);
            if (atts.length === 0 && !task.AttachmentLink) return null;

            const imageAtts = atts.filter((a) => a.file_type === "image");
            const docAtts = atts.filter((a) => a.file_type !== "image");

            return (
              <div className="pt-2 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Lampiran Bahan & Screenshot ({atts.length}):
                </h4>

                {/* Inline Screenshot Gallery */}
                {imageAtts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {imageAtts.map((img, idx) => (
                      <div
                        key={idx}
                        className="group relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer"
                        onClick={() => setPreviewImage(getFileUrl(img.url))}
                      >
                        <div className="aspect-video w-full overflow-hidden bg-black/5 dark:bg-black/30 flex items-center justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getFileUrl(img.url)}
                            alt={img.filename}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-2.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)]">
                          <span className="truncate text-xs font-semibold text-[var(--text-primary)]" title={img.filename}>
                            {img.filename}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--primary)] dark:text-[#FF8DA1] shrink-0">
                            <Eye className="h-3.5 w-3.5" /> Perbesar
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Documents and External Links */}
                {(docAtts.length > 0 || task.AttachmentLink) && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {docAtts.map((doc, idx) => (
                      <a
                        key={idx}
                        href={getFileUrl(doc.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] text-xs font-bold text-[#982040] hover:bg-[#FFF0F3] dark:hover:bg-[#982040]/20 transition-colors shadow-2xs"
                      >
                        <Download className="h-3.5 w-3.5" /> {doc.filename}
                      </a>
                    ))}
                    {task.AttachmentLink && (
                      <a
                        href={task.AttachmentLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] text-xs font-bold text-[#982040] hover:bg-[#FFF0F3] dark:hover:bg-[#982040]/20 transition-colors shadow-2xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Buka Referensi Link Eksternal
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Section Pengumpulan */}
        <div className="p-6 sm:p-8 bg-[var(--bg-app)]/30">
          <h3 className="font-bold text-[var(--text-primary)] mb-4 text-base">Pengumpulan Tugas Siswa</h3>

          {isSubmitted && task.submission ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-emerald-900 dark:text-emerald-200 font-bold text-base">Tugas Anda Sudah Dikumpulkan</h4>
                    <p className="text-emerald-700 dark:text-emerald-300 text-xs mt-1">
                      Waktu submit: {new Date(task.submission.SubmittedAt).toLocaleString("id-ID")}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {task.submission.FileURL && (
                        <a
                          href={getFileUrl(task.submission.FileURL)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                        >
                          <Paperclip className="h-3.5 w-3.5" /> Lihat File Lampiran
                        </a>
                      )}
                      {task.submission.LinkURL && (
                        <a
                          href={task.submission.LinkURL}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Buka Link Jawaban
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Nilai & Feedback Guru */}
                {task.submission.Score !== null && task.submission.Score !== undefined && (
                  <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Nilai dari Guru:</span>
                      <span className="text-lg font-extrabold text-emerald-900 dark:text-emerald-100">{task.submission.Score} / 100</span>
                    </div>
                    {task.submission.Feedback && (
                      <p className="mt-2 text-xs text-emerald-800 dark:text-emerald-200 bg-[var(--bg-card)] p-3 rounded-lg border border-emerald-200 dark:border-emerald-800/50">
                        <strong>Catatan Guru:</strong> {task.submission.Feedback}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Upload File */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  Upload File Tugas (Maks 25 MB)
                </label>
                <div className="border-2 border-dashed border-[var(--border-subtle)] rounded-xl p-6 text-center bg-[var(--bg-card)] hover:bg-[var(--bg-app)] transition-colors relative">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={isUploading || isSubmitting}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  {isUploading ? (
                    <div className="flex flex-col items-center justify-center py-2">
                      <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] dark:text-[#FF8DA1] mb-2" />
                      <p className="text-xs text-[var(--primary)] dark:text-[#FF8DA1] font-medium">Mengunggah file ke server...</p>
                    </div>
                  ) : fileUrl ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-400 py-2">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="text-xs font-semibold">File terunggah: {fileName || fileUrl}</span>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="h-8 w-8 text-[var(--text-muted)] mx-auto mb-2" />
                      <p className="text-xs font-medium text-[var(--text-primary)]">Klik atau seret file ke sini untuk mengunggah</p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1">Mendukung PDF, DOC, DOCX, ZIP, XLS, JPG, PNG</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-px bg-[var(--border-subtle)] flex-1" />
                <span className="text-[11px] text-[var(--text-muted)] font-medium uppercase tracking-wider">ATAU SERTAKAN LINK</span>
                <div className="h-px bg-[var(--border-subtle)] flex-1" />
              </div>

              {/* Input Link */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  Link Tautan Tugas
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--text-muted)]">
                    <LinkIcon className="h-4 w-4" />
                  </div>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://github.com/... atau https://drive.google.com/..."
                    className="block w-full rounded-xl border border-[var(--border-subtle)] pl-10 px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[#982040] focus:outline-none focus:ring-1 focus:ring-[#982040] bg-[var(--bg-card)]"
                  />
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || isUploading || (!fileUrl && !linkUrl)}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-[#982040] text-white py-3 rounded-xl font-semibold text-sm hover:bg-[#801B36] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan Pengumpulan...</span>
                  </>
                ) : (
                  <span>Kumpulkan Jawaban Sekarang</span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Screenshot Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-black border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 rounded-full bg-black/60 p-2 text-white hover:bg-black/90 transition-colors z-10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage}
              alt="Screenshot Lampiran"
              className="max-h-[85vh] w-auto object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
}
