"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  User,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import { apiRequest, ApiResponse, fileUrl } from "@/lib/api";
import { parseAttachments, MaterialAttachment } from "@/lib/attachments";

type MaterialDetail = {
  ID: number;
  Title: string;
  Content: string;
  AttachmentURL?: string;
  ClassSubject?: {
    Subject?: { Name: string; Code: string };
    Teacher?: { Name: string };
    Class?: { Name: string };
  };
  CreatedAt: string;
};

export default function DetailMateriPage() {
  const params = useParams();
  const materialId = params?.id as string;

  const [material, setMaterial] = useState<MaterialDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (!materialId) return;
    let ignore = false;

    async function loadDetail() {
      setIsLoading(true);
      setError("");
      try {
        const res = await apiRequest<ApiResponse<MaterialDetail>>(`/student/materials/${materialId}`);
        if (!ignore && res.data) {
          setMaterial(res.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Materi tidak dapat dimuat.");
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadDetail();
    return () => {
      ignore = true;
    };
  }, [materialId]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] dark:text-[#FF8DA1] mb-2" />
        <p className="text-xs text-[var(--text-secondary)] font-semibold">Memuat rincian materi...</p>
      </div>
    );
  }

  if (error || !material) {
    return (
      <div className="max-w-2xl mx-auto my-12 text-center p-8 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-[var(--text-primary)]">Materi Tidak Ditemukan</h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1 mb-6">
          {error || "Materi mungkin belum diterbitkan atau tidak tersedia untuk kelas Anda."}
        </p>
        <Link
          href="/dashboard/siswa/materi"
          className="btn btn-primary text-xs inline-flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Materi
        </Link>
      </div>
    );
  }

  const attachments: MaterialAttachment[] = parseAttachments(material.AttachmentURL);
  const imageAttachments = attachments.filter((a) => a.file_type === "image");
  const docAttachments = attachments.filter((a) => a.file_type !== "image");

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
      {/* Back button */}
      <div>
        <Link
          href="/dashboard/siswa/materi"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Materi
        </Link>
      </div>

      {/* Main Material Card */}
      <div className="card overflow-hidden">
        {/* Header Bar */}
        <div className="border-b border-[var(--border-subtle)] p-6 sm:p-8 bg-[var(--bg-app)]/40">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="badge badge-primary text-xs">
              <BookOpen className="mr-1 h-3.5 w-3.5" />
              {material.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
            </span>
            <span className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1]" />
              Diterbitkan: {new Date(material.CreatedAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
            {material.Title}
          </h1>

          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
            <User className="h-4 w-4 text-[var(--primary)] dark:text-[#FF8DA1]" />
            <span>Guru Pengampu: <strong>{material.ClassSubject?.Teacher?.Name || "Pendidik"}</strong></span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
            {material.Content || "Tidak ada deskripsi teks pada materi ini."}
          </div>

          {/* Screenshot Gallery (Inline Image Preview) */}
          {imageAttachments.length > 0 && (
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4 text-[#A8791E]" />
                  Tangkapan Layar & Gambar ({imageAttachments.length})
                </h3>
                <span className="text-[11px] text-[#A8791E] font-semibold">Klik gambar untuk memperbesar</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {imageAttachments.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedImage(fileUrl(img.url))}
                    className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] shadow-2xs hover:border-[#E5B869] hover:shadow-md transition-all"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-black/5 dark:bg-black/30 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fileUrl(img.url)}
                        alt={img.filename}
                        className="h-full w-full object-contain group-hover:scale-102 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3 bg-[var(--bg-card)] border-t border-[var(--border-subtle)] flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-bold text-[var(--text-primary)]">{img.filename}</p>
                        <span className="badge badge-gold text-[9px] py-0 px-1.5 mt-0.5">Screenshot</span>
                      </div>
                      <a
                        href={fileUrl(img.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-[#982040] hover:bg-[#FFF0F3] dark:hover:bg-[#982040]/20 transition-colors"
                        title="Unduh / Buka di tab baru"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Document Attachments */}
          {docAttachments.length > 0 && (
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <Paperclip className="h-4 w-4 text-[var(--primary)] dark:text-[#FF8DA1]" />
                Dokumen & Modul Lampiran ({docAttachments.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {docAttachments.map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3.5 hover:bg-[var(--bg-card)] hover:border-[#982040] transition-colors shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF0F3] dark:bg-[#982040]/20 text-[#982040]">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[var(--text-primary)]">{doc.filename}</p>
                        <p className="text-[10px] text-[var(--text-muted)]">Dokumen Pendukung</p>
                      </div>
                    </div>
                    <a
                      href={fileUrl(doc.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#982040] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#801B36] transition-colors shrink-0 shadow-2xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Unduh</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal for Image Fullscreen */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in"
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-[var(--bg-card)] p-2 shadow-2xl border border-[var(--border-subtle)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedImage}
              alt="Preview Screenshot"
              className="max-h-[85vh] w-auto max-w-full rounded-xl object-contain mx-auto"
            />
            <p className="text-center text-xs text-[var(--text-secondary)] pt-2 font-semibold">
              Klik di mana saja untuk menutup pratinjau
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
