"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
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
  Upload,
  X,
  ExternalLink,
} from "lucide-react";
import { apiRequest, ApiResponse, fileUrl } from "@/lib/api";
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

  // Form State
  const [formData, setFormData] = useState({
    class_subject_id: filterCsId || "",
    title: "",
    content: "",
    attachment_url: "",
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
      attachment_url: "",
      is_published: false,
    });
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
      attachment_url: m.AttachmentURL || "",
      is_published: m.IsPublished,
    });
    setNotice("");
    setError("");
    setIsFormOpen(true);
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

      setFormData((prev) => ({ ...prev, attachment_url: payload.url }));
      setNotice(`File "${file.name}" berhasil diunggah!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.class_subject_id || !formData.title) {
      setError("Harap lengkapi semua kolom wajib!");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      if (editingMaterial) {
        await apiRequest(`/teacher/materials/${editingMaterial.ID}`, {
          method: "PUT",
          body: JSON.stringify({
            title: formData.title,
            content: formData.content,
            attachment_url: formData.attachment_url,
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
            attachment_url: formData.attachment_url,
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
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Kelola Materi</h1>
          <p className="text-sm text-[#475569]">
            Buat, unggah lampiran (hingga 25 MB), simpan sebagai draf, dan terbitkan materi pembelajaran.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#982040] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#801B36] transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" /> Tambah Materi Baru
        </button>
      </div>

      {/* Alert Notices */}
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
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition-all hover:border-[#982040] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#FFF0F3] px-2.5 py-1 text-xs font-semibold text-[#982040]">
                    {m.ClassSubject?.Class?.Name} • {m.ClassSubject?.Subject?.Name}
                  </span>
                  <button
                    onClick={() => void togglePublishStatus(m)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                      m.IsPublished
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                    }`}
                    title="Klik untuk mengubah status publikasi"
                  >
                    {m.IsPublished ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {m.IsPublished ? "Terbit" : "Draf"}
                  </button>
                </div>

                <h3 className="mt-4 text-base font-bold text-[#0F172A]">{m.Title}</h3>
                <p className="mt-2 line-clamp-3 text-xs text-[#475569]">
                  {m.Content || "Tidak ada deskripsi teks."}
                </p>

                {m.AttachmentURL && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#F8FAFC] p-2.5 border border-[#E2E8F0]">
                    <FileText className="h-4 w-4 text-[#982040] shrink-0" />
                    <a
                      href={fileUrl(m.AttachmentURL)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate text-xs font-medium text-[#982040] hover:underline flex items-center gap-1"
                    >
                      Buka Lampiran File <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#94A3B8]">
                <span>{new Date(m.CreatedAt).toLocaleDateString("id-ID")}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(m)}
                    className="rounded-md p-1.5 text-[#982040] hover:bg-[#FFF0F3]"
                    title="Ubah Materi"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(m)}
                    className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h3 className="font-bold text-[#0F172A]">
                {editingMaterial ? "Ubah Materi" : "Tambah Materi Baru"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="rounded-md p-1 text-[#475569] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Kelas & Mata Pelajaran <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.class_subject_id}
                  onChange={(e) => setFormData({ ...formData, class_subject_id: e.target.value })}
                  required
                  disabled={!!editingMaterial}
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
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
                <label className="block text-xs font-semibold text-[#334155]">
                  Judul Materi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Pengenalan HTML & CSS Dasar"
                  required
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">Isi / Konten Materi</label>
                <textarea
                  rows={4}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Tuliskan materi penjelasan lengkap di sini..."
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Lampiran File (PDF, Office, Gambar, Audio, Video max 25 MB)
                </label>
                <div className="mt-1 flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-[#FFF0F3] transition-colors">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {isUploading ? "Mengunggah..." : "Pilih File"}
                    <input
                      type="file"
                      className="sr-only"
                      onChange={(e) => void handleFileUpload(e)}
                      disabled={isUploading}
                    />
                  </label>
                  {formData.attachment_url && (
                    <span className="truncate text-xs font-medium text-emerald-600">File Terlampir ✓</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <input
                  type="checkbox"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-[#982040] focus:ring-[#982040]"
                />
                <label htmlFor="is_published" className="cursor-pointer text-xs font-medium text-[#0F172A]">
                  Terbitkan Langsung (Jika tidak dicentang, materi disimpan sebagai Draf)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#982040] px-4 py-2 text-xs font-semibold text-white hover:bg-[#801B36] disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Materi
                </button>
              </div>
            </form>
          </div>
        </div>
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
