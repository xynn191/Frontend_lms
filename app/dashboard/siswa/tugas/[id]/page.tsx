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
} from "lucide-react";
import { apiRequest, ApiResponse, fileUrl as getFileUrl } from "@/lib/api";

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
        <Loader2 className="h-8 w-8 animate-spin text-[#982040] mb-2" />
        <p className="text-sm text-[#475569]">Memuat detail tugas...</p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center">
        <h2 className="text-xl font-bold text-[#0F172A] mb-2">Tugas Tidak Ditemukan</h2>
        <p className="text-sm text-[#475569] mb-6">Tugas yang Anda cari tidak tersedia atau belum diterbitkan.</p>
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
        className="inline-flex items-center text-sm font-medium text-[#475569] hover:text-[#982040] transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Daftar Tugas
      </Link>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      {notice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden">
        {/* Header Tugas */}
        <div className="border-b border-[#E2E8F0] p-6 sm:p-8 bg-gradient-to-b from-[#F8FAFC] to-white">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="bg-[#FFF0F3] text-[#982040] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
              {task.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
            </span>

            {isSubmitted ? (
              <span className="flex items-center gap-1.5 bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4" /> Sudah Dikumpulkan
              </span>
            ) : isOverdue ? (
              <span className="flex items-center gap-1.5 bg-red-100 text-red-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Clock className="h-4 w-4" /> Lewat Batas Waktu
              </span>
            ) : (
              <span className="flex items-center gap-1.5 bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Clock className="h-4 w-4" /> Menunggu Pengumpulan
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#260D14] mb-3">
            {task.Title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569]">
            <span>Guru: <strong>{task.ClassSubject?.Teacher?.Name || "Guru Pengampu"}</strong></span>
            {dueDate && (
              <span className={`flex items-center gap-1 font-medium ${isOverdue ? "text-red-600" : "text-[#475569]"}`}>
                <Calendar className="h-3.5 w-3.5" />
                Batas Waktu: {dueDate.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </span>
            )}
          </div>
        </div>

        {/* Petunjuk / Deskripsi */}
        <div className="p-6 sm:p-8 border-b border-[#E2E8F0] space-y-4">
          <h3 className="font-bold text-[#0F172A] text-base">Instruksi & Petunjuk Tugas</h3>
          <div className="text-sm text-[#334155] leading-relaxed whitespace-pre-wrap bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0]">
            {task.Description || "Tidak ada petunjuk instruksi khusus."}
          </div>

          {/* Lampiran dari Guru */}
          {(task.AttachmentURL || task.AttachmentLink) && (
            <div className="pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">Lampiran Bahan dari Guru:</h4>
              <div className="flex flex-wrap gap-2">
                {task.AttachmentURL && (
                  <a
                    href={getFileUrl(task.AttachmentURL)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-medium text-[#982040] hover:bg-[#FFF0F3] transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" /> Unduh Dokumen Lampiran
                  </a>
                )}
                {task.AttachmentLink && (
                  <a
                    href={task.AttachmentLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-medium text-[#982040] hover:bg-[#FFF0F3] transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Buka Referensi Link Eksternal
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Section Pengumpulan */}
        <div className="p-6 sm:p-8 bg-[#F8FAFC]">
          <h3 className="font-bold text-[#0F172A] mb-4 text-base">Pengumpulan Tugas Siswa</h3>

          {isSubmitted && task.submission ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-emerald-900 font-bold text-base">Tugas Anda Sudah Dikumpulkan</h4>
                    <p className="text-emerald-700 text-xs mt-1">
                      Waktu submit: {new Date(task.submission.SubmittedAt).toLocaleString("id-ID")}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {task.submission.FileURL && (
                        <a
                          href={getFileUrl(task.submission.FileURL)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          <Paperclip className="h-3.5 w-3.5" /> Lihat File Lampiran
                        </a>
                      )}
                      {task.submission.LinkURL && (
                        <a
                          href={task.submission.LinkURL}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Buka Link Jawaban
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Nilai & Feedback Guru */}
                {task.submission.Score !== null && task.submission.Score !== undefined && (
                  <div className="mt-4 pt-4 border-t border-emerald-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-800">Nilai dari Guru:</span>
                      <span className="text-lg font-extrabold text-emerald-900">{task.submission.Score} / 100</span>
                    </div>
                    {task.submission.Feedback && (
                      <p className="mt-2 text-xs text-emerald-800 bg-white/70 p-3 rounded-lg border border-emerald-200">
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                  Upload File Tugas (Maks 25 MB)
                </label>
                <div className="border-2 border-dashed border-[#CBD5E1] rounded-xl p-6 text-center bg-white hover:bg-[#F8FAFC] transition-colors relative">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={isUploading || isSubmitting}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  {isUploading ? (
                    <div className="flex flex-col items-center justify-center py-2">
                      <Loader2 className="h-8 w-8 animate-spin text-[#982040] mb-2" />
                      <p className="text-xs text-[#982040] font-medium">Mengunggah file ke server...</p>
                    </div>
                  ) : fileUrl ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-700 py-2">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="text-xs font-semibold">File terunggah: {fileName || fileUrl}</span>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="h-8 w-8 text-[#94A3B8] mx-auto mb-2" />
                      <p className="text-xs font-medium text-[#0F172A]">Klik atau seret file ke sini untuk mengunggah</p>
                      <p className="text-[11px] text-[#94A3B8] mt-1">Mendukung PDF, DOC, DOCX, ZIP, XLS, JPG, PNG</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-px bg-[#E2E8F0] flex-1" />
                <span className="text-[11px] text-[#94A3B8] font-medium uppercase tracking-wider">ATAU SERTAKAN LINK</span>
                <div className="h-px bg-[#E2E8F0] flex-1" />
              </div>

              {/* Input Link */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                  Link Tautan Tugas
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#94A3B8]">
                    <LinkIcon className="h-4 w-4" />
                  </div>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://github.com/... atau https://drive.google.com/..."
                    className="block w-full rounded-xl border border-[#CBD5E1] pl-10 px-3 py-2.5 text-xs text-[#0F172A] focus:border-[#982040] focus:outline-none focus:ring-1 focus:ring-[#982040] bg-white"
                  />
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || isUploading || (!fileUrl && !linkUrl)}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-[#982040] text-white py-3 rounded-xl font-semibold text-sm hover:bg-[#801B36] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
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
    </div>
  );
}
