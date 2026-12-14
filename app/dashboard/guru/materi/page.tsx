"use client";

import { FormEvent, useEffect, useState } from "react";
import { ModalPortal } from "@/components/ui/ModalPortal";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  Edit3,
  FileText,
  Globe,
  Loader2,
  Lock,
  Plus,
  Trash2,
  X,
  ExternalLink,
  Image as ImageIcon,
  Paperclip,
  UploadCloud,
} from "lucide-react";
import { apiRequest, ApiResponse, fileUrl } from "@/lib/api";
import { parseAttachments, serializeAttachments, MaterialAttachment } from "@/lib/attachments";
import { DeleteDialog } from "@/components/ui/DeleteDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";

type ClassSubject = {
  ID: number;
  Class: { Name: string };
  Subject: { Code: string; Name: string };
};

type Material = {
  ID: number;
  ClassSubjectID: number;
  ClassSubject?: ClassSubject;
  Title: string;
  Content: string;
  AttachmentURL?: string;
  IsPublished: boolean;
  CreatedAt: string;
};

export default function GuruMateriPage() {
  const searchParams = useSearchParams();
  const filterCsId = searchParams.get("class_subject_id");

  const [materials, setMaterials] = useState<Material[]>([]);
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Material | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Attachments State (Multi-file & Screenshot Paste)
  const [attachments, setAttachments] = useState<MaterialAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    class_subject_id: filterCsId || "",
    title: "",
    content: "",
    is_published: false,
  });

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      setError("");
      try {
        const url = filterCsId ? `/teacher/materials?class_subject_id=${filterCsId}` : "/teacher/materials";
        const [matRes, csRes] = await Promise.all([
          apiRequest<ApiResponse<Material[]>>(url),
          apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
        ]);
        if (!ignore) {
          setMaterials(matRes.data || []);
          setClassSubjects(csRes.data || []);
        }
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat materi.");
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
      const url = filterCsId ? `/teacher/materials?class_subject_id=${filterCsId}` : "/teacher/materials";
      const [matRes, csRes] = await Promise.all([
        apiRequest<ApiResponse<Material[]>>(url),
        apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
      ]);
      setMaterials(matRes.data);
      setClassSubjects(csRes.data);
    } catch {
      // Ignore background refresh errors
    }
  };

  const openCreateModal = () => {
    setEditingMaterial(null);
    setFormData({
      class_subject_id: filterCsId || (classSubjects[0] ? String(classSubjects[0].ID) : ""),
      title: "",
      content: "",
      is_published: false,
    });
    setAttachments([]);
    setNotice("");
    setError("");
    setIsFormOpen(true);
  };

  const openEditModal = (m: Material) => {
    setEditingMaterial(m);
    setFormData({
      class_subject_id: String(m.ClassSubjectID),
      title: m.Title,
      content: m.Content || "",
      is_published: m.IsPublished,
    });
    setAttachments(parseAttachments(m.AttachmentURL));
    setNotice("");
    setError("");
    setIsFormOpen(true);
  };

  const uploadSingleFile = async (file: File): Promise<MaterialAttachment | null> => {
    if (file.size > 25 * 1024 * 1024) {
      setError(`File "${file.name}" melebihi batas ukuran 25 MB!`);
      return null;
    }
    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    const payload = await apiRequest<{ url: string; filename?: string }>("/upload", {
      method: "POST",
      body: uploadFormData,
    });

    const isImg = file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name);
    return {
      url: payload.url,
      filename: payload.filename || file.name,
      file_type: isImg ? "image" : "document",
      size: file.size,
    };
  };

  const handleFiles = async (files: FileList | File[]) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    setIsUploading(true);
    setError("");
    try {
      const uploadedItems: MaterialAttachment[] = [];
      for (const file of fileList) {
        const item = await uploadSingleFile(file);
        if (item) uploadedItems.push(item);
      }
      if (uploadedItems.length > 0) {
        setAttachments((prev) => [...prev, ...uploadedItems]);
        setNotice(`${uploadedItems.length} lampiran berhasil diunggah!`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const imageFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          const timestamp = new Date().toISOString().replace(/[-:T.]/g, "").slice(0, 14);
          const ext = item.type.split("/")[1] || "png";
          const namedFile = new File([file], `screenshot_${timestamp}.${ext}`, {
            type: file.type,
          });
          imageFiles.push(namedFile);
        }
      }
    }

    if (imageFiles.length > 0) {
      e.preventDefault();
      await handleFiles(imageFiles);
    }
  };

  const removeAttachment = (indexToRemove: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.class_subject_id || !formData.title) {
      setError("Harap lengkapi semua kolom wajib!");
      return;
    }

    setIsSubmitting(true);
    setError("");
    const serialized = serializeAttachments(attachments);
    try {
      if (editingMaterial) {
        await apiRequest(`/teacher/materials/${editingMaterial.ID}`, {
          method: "PUT",
          body: JSON.stringify({
            title: formData.title,
            content: formData.content,
            attachment_url: serialized,
            is_published: formData.is_published,
          }),
        });
        setNotice("Materi berhasil diperbarui!");
      } else {
        await apiRequest("/teacher/materials", {
          method: "POST",
          body: JSON.stringify({
            class_subject_id: Number(formData.class_subject_id),
            title: formData.title,
            content: formData.content,
            attachment_url: serialized,
            is_published: formData.is_published,
          }),
        });
        setNotice("Materi berhasil dibuat!");
      }
      setIsFormOpen(false);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan materi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePublishStatus = async (m: Material) => {
    const newStatus = !m.IsPublished;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/teacher/materials/${m.ID}/publish`, {
        method: "PATCH",
        body: JSON.stringify({ is_published: newStatus }),
      });
      setNotice(`Materi "${m.Title}" berhasil ${newStatus ? "diterbitkan" : "dijadikan draf"}.`);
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
      await apiRequest(`/teacher/materials/${deleteTarget.ID}`, { method: "DELETE" });
      setNotice("Materi berhasil dihapus.");
      setDeleteTarget(null);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus materi.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Kelola Materi</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Buat, unggah lampiran (hingga 25 MB), simpan sebagai draf, dan terbitkan materi pembelajaran.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#982040] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#801B36] transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Tambah Materi Baru
        </button>
      </div>

      {/* Alert Notices */}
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

      {/* Material List */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : materials.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum Ada Materi Pembelajaran"
          description="Belum ada materi pembelajaran yang dibuat. Klik tombol di atas untuk membuat materi pertama Anda."
          action={{
            label: "Tambah Materi Baru",
            onClick: openCreateModal,
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {materials.map((m) => (
            <div
              key={m.ID}
              className="card rounded-2xl p-5 flex flex-col justify-between transition-all hover:border-[#E5B869]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
                    {m.ClassSubject?.Class?.Name} • {m.ClassSubject?.Subject?.Name}
                  </span>
                  <button
                    onClick={() => void togglePublishStatus(m)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                      m.IsPublished
                        ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400"
                    }`}
                    title="Klik untuk mengubah status publikasi"
                  >
                    {m.IsPublished ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {m.IsPublished ? "Terbit" : "Draf"}
                  </button>
                </div>

                <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">{m.Title}</h3>
                <p className="mt-2 line-clamp-3 text-xs text-[var(--text-secondary)]">
                  {m.Content || "Tidak ada deskripsi teks."}
                </p>

                {m.AttachmentURL && (() => {
                  const atts = parseAttachments(m.AttachmentURL);
                  if (atts.length === 0) return null;
                  return (
                    <div className="mt-4 rounded-xl bg-[var(--bg-app)] p-3 border border-[var(--border-subtle)] space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                        <span className="flex items-center gap-1.5">
                          <Paperclip className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1]" />
                          <span>{atts.length} Lampiran Terpasang</span>
                        </span>
                        {atts.some((a) => a.file_type === "image") && (
                          <span className="badge badge-gold text-[10px] py-0 px-1.5">Ada Screenshot</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {atts.map((att, aIdx) => (
                          <a
                            key={aIdx}
                            href={fileUrl(att.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[#E5B869] transition-colors truncate max-w-[200px]"
                            title={att.filename}
                          >
                            {att.file_type === "image" ? (
                              <ImageIcon className="h-3.5 w-3.5 text-[#A8791E] shrink-0" />
                            ) : (
                              <FileText className="h-3.5 w-3.5 text-[var(--primary)] dark:text-[#FF8DA1] shrink-0" />
                            )}
                            <span className="truncate">{att.filename}</span>
                            <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                <span>{new Date(m.CreatedAt).toLocaleDateString("id-ID")}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(m)}
                    className="rounded-md p-1.5 text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
                    title="Ubah Materi"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(m)}
                    className="rounded-md p-1.5 text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                    title="Hapus Materi"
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
      {isFormOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div
            className="w-full max-w-2xl rounded-2xl bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-[var(--border-subtle)]"
            onPaste={(e) => void handlePaste(e)}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]/50">
              <div>
                <h3 className="font-extrabold text-base text-[var(--text-primary)]">
                  {editingMaterial ? "Ubah Materi Pembelajaran" : "Tambah Materi Pembelajaran Baru"}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Lengkapi data materi beserta lampiran modul atau tangkapan layar (screenshot).
                </p>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-6 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Kelas & Mata Pelajaran <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.class_subject_id}
                  onChange={(e) => setFormData({ ...formData, class_subject_id: e.target.value })}
                  required
                  disabled={!!editingMaterial}
                  className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Judul Materi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Modul 3 — Logika Pemrograman & Algoritma"
                  required
                  className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Isi / Konten Materi
                </label>
                <textarea
                  rows={4}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Tuliskan materi penjelasan lengkap, ringkasan, atau instruksi belajar di sini..."
                  className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              {/* Multi-File & Screenshot Paste Dropzone */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Lampiran File & Screenshot ({attachments.length})
                  </label>
                  <span className="text-[11px] text-[#A8791E] font-semibold flex items-center gap-1">
                    <span className="badge badge-gold py-0 px-1.5 text-[10px]">Ctrl+V</span> Siap paste dari clipboard
                  </span>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files) void handleFiles(e.dataTransfer.files);
                  }}
                  className={`relative rounded-xl border-2 border-dashed p-5 text-center transition-all ${
                    isDragging
                      ? "border-[#982040] bg-[var(--primary-soft)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-app)] hover:bg-[var(--bg-card)] hover:border-[#982040]/50"
                  }`}
                >
                  <input
                    type="file"
                    multiple
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    disabled={isUploading || isSubmitting}
                    onChange={(e) => {
                      if (e.target.files) void handleFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  {isUploading ? (
                    <div className="flex flex-col items-center justify-center py-2">
                      <Loader2 className="h-7 w-7 animate-spin text-[var(--primary)] dark:text-[#FF8DA1] mb-2" />
                      <p className="text-xs text-[var(--primary)] dark:text-[#FF8DA1] font-semibold">Mengunggah file ke server...</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <UploadCloud className="h-8 w-8 text-[var(--primary)] dark:text-[#FF8DA1] mx-auto mb-1" />
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        Tarik & lepas file ke sini, atau <span className="text-[var(--primary)] dark:text-[#FF8DA1] underline cursor-pointer">pilih dari perangkat</span>
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Mendukung Gambar/Screenshot (PNG, JPG, WebP), PDF, Word, Excel, ZIP (Maks 25 MB/file)
                      </p>
                      <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#A8791E]">
                        <span>💡 Ambil screenshot lalu tekan <strong>Ctrl+V</strong> (atau <strong>Cmd+V</strong>) langsung di form ini.</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Attachments List */}
                {attachments.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="group relative flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 shadow-2xs hover:border-[#E5B869] transition-all"
                      >
                        {att.file_type === "image" ? (
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-black/5 dark:bg-white/10 border border-[var(--border-subtle)]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={fileUrl(att.url)}
                              alt={att.filename}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] dark:text-[#FF8DA1]">
                            <FileText className="h-6 w-6" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 pr-6">
                          <p className="truncate text-xs font-bold text-[var(--text-primary)]" title={att.filename}>
                            {att.filename}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {att.file_type === "image" ? (
                              <span className="badge badge-gold text-[9px] py-0 px-1 font-semibold">Screenshot</span>
                            ) : (
                              <span className="text-[10px] text-[var(--text-muted)] font-semibold">Dokumen</span>
                            )}
                            <a
                              href={fileUrl(att.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-[var(--primary)] dark:text-[#FF8DA1] hover:underline inline-flex items-center gap-0.5"
                            >
                              Lihat <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="absolute right-2 top-2 rounded-lg p-1 text-[#9C8E93] hover:text-red-600 hover:bg-[var(--danger-bg)] transition-colors cursor-pointer"
                          title="Hapus lampiran ini"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3.5">
                <input
                  type="checkbox"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="h-4 w-4 rounded border-[var(--border-subtle)] text-[var(--primary)] dark:text-[#FF8DA1] focus:ring-[#982040]"
                />
                <label htmlFor="is_published" className="cursor-pointer text-xs font-semibold text-[var(--text-primary)]">
                  Terbitkan Langsung (Jika tidak dicentang, materi disimpan sebagai Draf)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-app)] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading}
                  className="btn btn-primary text-xs cursor-pointer shadow-sm disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Materi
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
