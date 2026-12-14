"use client";

import { FormEvent, useEffect, useState } from "react";
import { ModalPortal } from "@/components/ui/ModalPortal";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Lock,
  Plus,
  Trash2,
  UploadCloud,
  UserCheck,
  X,
} from "lucide-react";
import { apiRequest, ApiResponse, fileUrl } from "@/lib/api";
import { DeleteDialog } from "@/components/ui/DeleteDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { parseAttachments, serializeAttachments, MaterialAttachment } from "@/lib/attachments";

type ClassSubject = {
  ID: number;
  Class: { Name: string };
  Subject: { Code: string; Name: string };
};

type Task = {
  ID: number;
  ClassSubjectID: number;
  ClassSubject?: ClassSubject;
  Title: string;
  Description: string;
  AttachmentURL?: string;
  AttachmentLink?: string;
  DueDate: string;
  IsPublished: boolean;
  CreatedAt: string;
};

type TaskSubmission = {
  ID: number;
  TaskID: number;
  StudentID: number;
  Student: { Name: string; NISN: string };
  FileURL?: string;
  LinkURL?: string;
  Score?: number | null;
  Feedback?: string;
  SubmittedAt: string;
};

export default function GuruTugasPage() {
  const searchParams = useSearchParams();
  const filterCsId = searchParams.get("class_subject_id");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [attachments, setAttachments] = useState<MaterialAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
  const [selectedTaskForSub, setSelectedTaskForSub] = useState<Task | null>(null);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);

  // Grading form
  const [gradingSubId, setGradingSubId] = useState<number | null>(null);
  const [gradeScore, setGradeScore] = useState<number | string>("");
  const [gradeFeedback, setGradeFeedback] = useState("");

  // Task Form State
  const [formData, setFormData] = useState({
    class_subject_id: filterCsId || "",
    title: "",
    description: "",
    due_date: "",
    attachment_url: "",
    attachment_link: "",
    is_published: false,
  });

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      setError("");
      try {
        const url = filterCsId ? `/teacher/tasks?class_subject_id=${filterCsId}` : "/teacher/tasks";
        const [taskRes, csRes] = await Promise.all([
          apiRequest<ApiResponse<Task[]>>(url),
          apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
        ]);
        if (!ignore) {
          setTasks(taskRes.data || []);
          setClassSubjects(csRes.data || []);
        }
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat tugas.");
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
      const url = filterCsId ? `/teacher/tasks?class_subject_id=${filterCsId}` : "/teacher/tasks";
      const [taskRes, csRes] = await Promise.all([
        apiRequest<ApiResponse<Task[]>>(url),
        apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects"),
      ]);
      setTasks(taskRes.data);
      setClassSubjects(csRes.data);
    } catch {
      // Ignore background refresh errors
    }
  };

  const openCreateTaskModal = () => {
    setEditingTask(null);
    setAttachments([]);
    setFormData({
      class_subject_id: filterCsId || (classSubjects[0] ? String(classSubjects[0].ID) : ""),
      title: "",
      description: "",
      due_date: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 16),
      attachment_url: "",
      attachment_link: "",
      is_published: false,
    });
    setNotice("");
    setError("");
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (t: Task) => {
    setEditingTask(t);
    setAttachments(parseAttachments(t.AttachmentURL));
    setFormData({
      class_subject_id: String(t.ClassSubjectID),
      title: t.Title,
      description: t.Description || "",
      due_date: t.DueDate ? new Date(t.DueDate).toISOString().slice(0, 16) : "",
      attachment_url: t.AttachmentURL || "",
      attachment_link: t.AttachmentLink || "",
      is_published: t.IsPublished,
    });
    setNotice("");
    setError("");
    setIsTaskModalOpen(true);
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
          const namedFile = new File([file], `screenshot_tugas_${timestamp}.${ext}`, {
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

  const handleSubmitTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.class_subject_id || !formData.title || !formData.due_date) {
      setError("Harap lengkapi judul, kelas, dan tenggat waktu!");
      return;
    }

    setIsSubmitting(true);
    setError("");
    const serialized = serializeAttachments(attachments);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        due_date: new Date(formData.due_date).toISOString(),
        attachment_url: serialized,
        attachment_link: formData.attachment_link,
        is_published: formData.is_published,
      };

      if (editingTask) {
        await apiRequest(`/teacher/tasks/${editingTask.ID}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice("Tugas berhasil diperbarui!");
      } else {
        await apiRequest("/teacher/tasks", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            class_subject_id: Number(formData.class_subject_id),
          }),
        });
        setNotice("Tugas berhasil dibuat!");
      }
      setIsTaskModalOpen(false);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan tugas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePublishStatus = async (t: Task) => {
    const newStatus = !t.IsPublished;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/teacher/tasks/${t.ID}/publish`, {
        method: "PATCH",
        body: JSON.stringify({ is_published: newStatus }),
      });
      setNotice(`Tugas "${t.Title}" berhasil ${newStatus ? "diterbitkan" : "dijadikan draf"}.`);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui status publikasi.");
    }
  };

  const confirmDeleteTask = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/teacher/tasks/${deleteTarget.ID}`, { method: "DELETE" });
      setNotice("Tugas berhasil dihapus.");
      setDeleteTarget(null);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus tugas.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Submissions & Grading
  const openSubmissionsModal = async (t: Task) => {
    setSelectedTaskForSub(t);
    setIsSubmissionModalOpen(true);
    setIsLoadingSubmissions(true);
    setGradingSubId(null);
    try {
      const res = await apiRequest<ApiResponse<TaskSubmission[]>>(`/teacher/tasks/${t.ID}/submissions`);
      setSubmissions(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengumpulan tugas.");
    } finally {
      setIsLoadingSubmissions(false);
    }
  };

  const startGrading = (sub: TaskSubmission) => {
    setGradingSubId(sub.ID);
    setGradeScore(sub.Score !== null && sub.Score !== undefined ? sub.Score : 85);
    setGradeFeedback(sub.Feedback || "");
  };

  const handleSaveGrade = async (subID: number) => {
    const numScore = Number(gradeScore);
    if (isNaN(numScore) || numScore < 0 || numScore > 100) {
      setError("Nilai harus angka dari 0 sampai 100!");
      return;
    }

    try {
      await apiRequest(`/teacher/submissions/${subID}/grade`, {
        method: "PUT",
        body: JSON.stringify({
          score: numScore,
          feedback: gradeFeedback,
        }),
      });

      setSubmissions((prev) =>
        prev.map((item) =>
          item.ID === subID ? { ...item, Score: numScore, Feedback: gradeFeedback } : item
        )
      );
      setGradingSubId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan nilai.");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Tugas & Penilaian</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Kelola penugasan siswa, periksa pengumpulan file & tautan, dan berikan nilai skala 0–100.
          </p>
        </div>
        <button
          onClick={openCreateTaskModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#982040] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#801B36] transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Buat Tugas Baru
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

      {/* Task List */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum Ada Tugas Dibuat"
          description="Belum ada penugasan yang dibuat. Klik tombol di atas untuk membuat tugas pertama Anda."
          action={{
            label: "Buat Tugas Baru",
            onClick: openCreateTaskModal,
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((t) => (
            <div
              key={t.ID}
              className="card rounded-2xl p-5 flex flex-col justify-between transition-all hover:border-[#E5B869]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
                    {t.ClassSubject?.Class?.Name} • {t.ClassSubject?.Subject?.Name}
                  </span>
                  <button
                    onClick={() => void togglePublishStatus(t)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                      t.IsPublished
                        ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {t.IsPublished ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {t.IsPublished ? "Terbit" : "Draf"}
                  </button>
                </div>

                <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">{t.Title}</h3>
                <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">{t.Description || "Tidak ada deskripsi."}</p>

                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-rose-500 dark:text-rose-400">
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>Tenggat: {new Date(t.DueDate).toLocaleString("id-ID")}</span>
                </div>

                {(() => {
                  const atts = parseAttachments(t.AttachmentURL);
                  if (atts.length === 0 && !t.AttachmentLink) return null;
                  return (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {atts.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] border border-[var(--primary-border)]">
                          <FileText className="h-3 w-3" /> {atts.length} Lampiran {atts.some((a) => a.file_type === "image") ? "(Screenshot)" : ""}
                        </span>
                      )}
                      {t.AttachmentLink && (
                        <a
                          href={t.AttachmentLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-app)] px-2.5 py-1 text-[11px] font-medium text-[var(--primary)] hover:underline border border-[var(--border-subtle)]"
                        >
                          <ExternalLink className="h-3 w-3" /> Tautan Instruksi
                        </a>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                <button
                  onClick={() => void openSubmissionsModal(t)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary-border)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-hover)]/10 transition-colors cursor-pointer"
                >
                  <UserCheck className="h-4 w-4" /> Pengumpulan & Nilai
                </button>

                <div className="flex gap-1">
                  <button
                    onClick={() => openEditTaskModal(t)}
                    className="rounded-md p-1.5 text-[var(--primary)] dark:text-[#FF8DA1] hover:bg-[var(--primary-soft)]"
                    title="Ubah Tugas"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(t)}
                    className="rounded-md p-1.5 text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                    title="Hapus Tugas"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Task Modal */}
      {isTaskModalOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div
            className="w-full max-w-2xl rounded-2xl bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-[var(--border-subtle)]"
            onPaste={(e) => void handlePaste(e)}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]">
              <div>
                <h3 className="font-extrabold text-base text-[var(--text-primary)]">
                  {editingTask ? "Ubah Tugas Pembelajaran" : "Tambah Tugas Pembelajaran Baru"}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Lengkapi data tugas beserta tenggat waktu dan lampiran file atau tangkapan layar (screenshot).
                </p>
              </div>
              <button
                onClick={() => setIsTaskModalOpen(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] dark:text-[#FF8DA1] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmitTask(e)} className="space-y-4 p-6 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Kelas & Mata Pelajaran <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.class_subject_id}
                  onChange={(e) => setFormData({ ...formData, class_subject_id: e.target.value })}
                  required
                  disabled={!!editingTask}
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
                  Judul Tugas <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Tugas Mandiri Layout Responsive"
                  required
                  className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Deskripsi & Petunjuk Tugas
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tuliskan instruksi pengerjaan tugas, format pengumpulan, atau kriteria penilaian..."
                  className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Tenggat Waktu (Due Date) <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  required
                  className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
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

                {/* Attachments Preview Grid */}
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
                              <span className="text-[10px] text-[var(--text-secondary)] font-semibold">Dokumen</span>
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

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Tautan / URL Tambahan (Opsional)
                </label>
                <input
                  type="url"
                  value={formData.attachment_link}
                  onChange={(e) => setFormData({ ...formData, attachment_link: e.target.value })}
                  placeholder="https://github.com/..."
                  className="mt-1 block w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3.5">
                <input
                  type="checkbox"
                  id="is_published_task"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="h-4 w-4 rounded border-[var(--border-subtle)] text-[var(--primary)] dark:text-[#FF8DA1] focus:ring-[#982040]"
                />
                <label htmlFor="is_published_task" className="cursor-pointer text-xs font-semibold text-[var(--text-primary)]">
                  Terbitkan Langsung (Jika tidak dicentang, tugas disimpan sebagai Draf)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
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
                  Simpan Tugas
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* Submissions & Grading Drawer/Modal */}
      {isSubmissionModalOpen && selectedTaskForSub && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-3xl rounded-2xl bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 bg-[var(--bg-app)]">
              <div>
                <h3 className="font-bold text-[var(--text-primary)]">Pengumpulan & Penilaian Tugas</h3>
                <p className="text-xs text-[#9C8E93]">{selectedTaskForSub.Title}</p>
              </div>
              <button onClick={() => setIsSubmissionModalOpen(false)} className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-card)]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {isLoadingSubmissions ? (
                <div className="flex h-48 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)] dark:text-[#FF8DA1]" />
                </div>
              ) : submissions.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#9C8E93]">Belum ada siswa yang mengumpulkan tugas ini.</div>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {submissions.map((sub) => (
                    <div key={sub.ID} className="py-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm text-[var(--text-primary)]">{sub.Student?.Name}</p>
                          <p className="text-xs text-[#94A3B8]">NISN: {sub.Student?.NISN} • Dikumpulkan: {new Date(sub.SubmittedAt).toLocaleString("id-ID")}</p>
                        </div>
                        <div>
                          {sub.Score !== null && sub.Score !== undefined ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-bg)] px-3 py-1 text-xs font-bold text-[var(--success-text)]">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Nilai: {sub.Score}/100
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[var(--warning-bg)] px-3 py-1 text-xs font-bold text-[var(--warning-text)]">
                              Belum Dinilai
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Jawaban Siswa */}
                      <div className="flex flex-wrap gap-2 text-xs">
                        {sub.FileURL && (
                          <a
                            href={fileUrl(sub.FileURL)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded bg-[var(--primary-soft)] px-2.5 py-1 font-semibold text-[var(--primary)] dark:text-[#FF8DA1] hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" /> Unduh File Jawaban
                          </a>
                        )}
                        {sub.LinkURL && (
                          <a
                            href={sub.LinkURL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded bg-[var(--primary-soft)] px-2.5 py-1 font-semibold text-[var(--primary)] dark:text-[#FF8DA1] hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Buka Tautan Jawaban
                          </a>
                        )}
                      </div>

                      {/* Penilaian Section */}
                      {gradingSubId === sub.ID ? (
                        <div className="mt-3 space-y-3 rounded-xl border border-[#982040] bg-[var(--primary-soft)] p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Nilai (0 - 100)</label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={gradeScore}
                                onChange={(e) => setGradeScore(e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)] outline-none focus:border-[#982040]"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Catatan / Umpan Balik (Opsional)</label>
                              <input
                                type="text"
                                value={gradeFeedback}
                                onChange={(e) => setGradeFeedback(e.target.value)}
                                placeholder="Contoh: Penjelasan bagus, pertahankan!"
                                className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-sm outline-none focus:border-[#982040]"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setGradingSubId(null)}
                              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-card)]"
                            >
                              Batal
                            </button>
                            <button
                              onClick={() => void handleSaveGrade(sub.ID)}
                              className="rounded-lg bg-[#982040] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#801B36]"
                            >
                              Simpan Nilai
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between pt-1">
                          {sub.Feedback && <p className="text-xs italic text-[#9C8E93]">Umpan balik: &quot;{sub.Feedback}&quot;</p>}
                          <button
                            onClick={() => startGrading(sub)}
                            className="ml-auto text-xs font-semibold text-[var(--primary)] dark:text-[#FF8DA1] hover:underline"
                          >
                            {sub.Score !== null && sub.Score !== undefined ? "Ubah Nilai" : "Beri Nilai"}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        isOpen={!!deleteTarget}
        itemName={deleteTarget?.Title}
        isDeleting={isDeleting}
        onConfirm={() => void confirmDeleteTask()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
