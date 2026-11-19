"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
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
  Upload,
  UserCheck,
  X,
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

  const handleSubmitTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.class_subject_id || !formData.title || !formData.due_date) {
      setError("Harap lengkapi judul, kelas, dan tenggat waktu!");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        due_date: new Date(formData.due_date).toISOString(),
        attachment_url: formData.attachment_url,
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
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Tugas & Penilaian</h1>
          <p className="text-sm text-[#475569]">
            Kelola penugasan siswa, periksa pengumpulan file & tautan, dan berikan nilai skala 0–100.
          </p>
        </div>
        <button
          onClick={openCreateTaskModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#982040] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#801B36] transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" /> Buat Tugas Baru
        </button>
      </div>

      {/* Notices */}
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
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition-all hover:border-[#982040] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#FFF0F3] px-2.5 py-1 text-xs font-semibold text-[#982040]">
                    {t.ClassSubject?.Class?.Name} • {t.ClassSubject?.Subject?.Name}
                  </span>
                  <button
                    onClick={() => void togglePublishStatus(t)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                      t.IsPublished
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                    }`}
                  >
                    {t.IsPublished ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {t.IsPublished ? "Terbit" : "Draf"}
                  </button>
                </div>

                <h3 className="mt-4 text-base font-bold text-[#0F172A]">{t.Title}</h3>
                <p className="mt-2 line-clamp-2 text-xs text-[#475569]">{t.Description || "Tidak ada deskripsi."}</p>

                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-rose-600">
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>Tenggat: {new Date(t.DueDate).toLocaleString("id-ID")}</span>
                </div>

                {(t.AttachmentURL || t.AttachmentLink) && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {t.AttachmentURL && (
                      <a
                        href={fileUrl(t.AttachmentURL)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#982040] hover:underline border border-[#E2E8F0]"
                      >
                        <FileText className="h-3 w-3" /> Lampiran File
                      </a>
                    )}
                    {t.AttachmentLink && (
                      <a
                        href={t.AttachmentLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#982040] hover:underline border border-[#E2E8F0]"
                      >
                        <ExternalLink className="h-3 w-3" /> Tautan Instruksi
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                <button
                  onClick={() => void openSubmissionsModal(t)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF0F3] px-3 py-1.5 text-xs font-semibold text-[#982040] hover:bg-[#FCE7EC] transition-colors"
                >
                  <UserCheck className="h-4 w-4" /> Pengumpulan & Nilai
                </button>

                <div className="flex gap-1">
                  <button
                    onClick={() => openEditTaskModal(t)}
                    className="rounded-md p-1.5 text-[#982040] hover:bg-[#FFF0F3]"
                    title="Ubah Tugas"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(t)}
                    className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h3 className="font-bold text-[#0F172A]">{editingTask ? "Ubah Tugas" : "Buat Tugas Baru"}</h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="rounded-md p-1 text-[#475569] hover:bg-[#F8FAFC]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmitTask(e)} className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Kelas & Mata Pelajaran <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.class_subject_id}
                  onChange={(e) => setFormData({ ...formData, class_subject_id: e.target.value })}
                  required
                  disabled={!!editingTask}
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
                  Judul Tugas <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Tugas Mandiri Layout Responsive"
                  required
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">Deskripsi & Petunjuk Tugas</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Instruksi pengerjaan tugas..."
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Tenggat Waktu (Due Date) <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  required
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Lampiran File Tugas (PDF, Office, Gambar max 25 MB)
                </label>
                <div className="mt-1 flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-[#FFF0F3] transition-colors">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {isUploading ? "Mengunggah..." : "Pilih File"}
                    <input type="file" className="sr-only" onChange={(e) => void handleFileUpload(e)} disabled={isUploading} />
                  </label>
                  {formData.attachment_url && <span className="text-xs font-medium text-emerald-600">File Terlampir ✓</span>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">Tautan / URL Tambahan (Opsional)</label>
                <input
                  type="url"
                  value={formData.attachment_link}
                  onChange={(e) => setFormData({ ...formData, attachment_link: e.target.value })}
                  placeholder="https://github.com/..."
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]"
                />
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <input
                  type="checkbox"
                  id="is_published_task"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-[#982040] focus:ring-[#982040]"
                />
                <label htmlFor="is_published_task" className="cursor-pointer text-xs font-medium text-[#0F172A]">
                  Terbitkan Langsung (Disimpan sebagai Draf jika tidak dicentang)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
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
                  Simpan Tugas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions & Grading Drawer/Modal */}
      {isSubmissionModalOpen && selectedTaskForSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 animate-in fade-in">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4 bg-[#F8FAFC]">
              <div>
                <h3 className="font-bold text-[#0F172A]">Pengumpulan & Penilaian Tugas</h3>
                <p className="text-xs text-[#64748B]">{selectedTaskForSub.Title}</p>
              </div>
              <button onClick={() => setIsSubmissionModalOpen(false)} className="rounded-md p-1 text-[#475569] hover:bg-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {isLoadingSubmissions ? (
                <div className="flex h-48 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[#982040]" />
                </div>
              ) : submissions.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#64748B]">Belum ada siswa yang mengumpulkan tugas ini.</div>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {submissions.map((sub) => (
                    <div key={sub.ID} className="py-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm text-[#0F172A]">{sub.Student?.Name}</p>
                          <p className="text-xs text-[#94A3B8]">NISN: {sub.Student?.NISN} • Dikumpulkan: {new Date(sub.SubmittedAt).toLocaleString("id-ID")}</p>
                        </div>
                        <div>
                          {sub.Score !== null && sub.Score !== undefined ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Nilai: {sub.Score}/100
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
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
                            className="inline-flex items-center gap-1 rounded bg-[#FFF0F3] px-2.5 py-1 font-semibold text-[#982040] hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" /> Unduh File Jawaban
                          </a>
                        )}
                        {sub.LinkURL && (
                          <a
                            href={sub.LinkURL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded bg-[#FFF0F3] px-2.5 py-1 font-semibold text-[#982040] hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Buka Tautan Jawaban
                          </a>
                        )}
                      </div>

                      {/* Penilaian Section */}
                      {gradingSubId === sub.ID ? (
                        <div className="mt-3 space-y-3 rounded-xl border border-[#982040] bg-[#FFF0F3]/30 p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[#334155]">Nilai (0 - 100)</label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={gradeScore}
                                onChange={(e) => setGradeScore(e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#982040]"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-semibold text-[#334155]">Catatan / Umpan Balik (Opsional)</label>
                              <input
                                type="text"
                                value={gradeFeedback}
                                onChange={(e) => setGradeFeedback(e.target.value)}
                                placeholder="Contoh: Penjelasan bagus, pertahankan!"
                                className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#982040]"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setGradingSubId(null)}
                              className="rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-white"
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
                          {sub.Feedback && <p className="text-xs italic text-[#64748B]">Umpan balik: &quot;{sub.Feedback}&quot;</p>}
                          <button
                            onClick={() => startGrading(sub)}
                            className="ml-auto text-xs font-semibold text-[#982040] hover:underline"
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
