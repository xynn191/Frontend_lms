"use client";

import { useEffect, useState } from "react";
import {
  Printer,
  AlertCircle,
  School,
  Calendar,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard, SkeletonTable } from "@/components/ui/Skeleton";

type MajorStat = {
  major_id: number;
  major_name: string;
  class_count: number;
  student_count: number;
  average_score: number;
};

type SubjectTeacher = {
  teacher_id: number;
  teacher_name: string;
  nip: string;
};

type SubjectStat = {
  subject_id: number;
  subject_code: string;
  subject_name: string;
  teacher_count: number;
  teachers?: SubjectTeacher[];
  material_count: number;
  task_count: number;
  average_score: number;
};

type TeacherActivity = {
  teacher_id: number;
  teacher_name: string;
  nip: string;
  subject_count: number;
  material_count: number;
  task_count: number;
};

type PrincipalData = {
  total_students: number;
  total_teachers: number;
  total_classes: number;
  total_majors: number;
  total_materials: number;
  total_tasks: number;
  total_assessments: number;
  academic_participation: number;
  teacher_effectiveness: number;
  average_school_score: number;
  major_distribution: MajorStat[];
  subject_stats?: SubjectStat[];
  top_teacher_activity: TeacherActivity[];
};

export default function KepsekLaporanPage() {
  const [data, setData] = useState<PrincipalData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const currentDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError("");
      try {
        const res = await apiRequest<ApiResponse<PrincipalData>>("/principal/monitoring");
        setData(res.data || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat laporan eksekutif.");
      } finally {
        setIsLoading(false);
      }
    }
    void load();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonTable rows={8} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header (Hidden on Print) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 print:hidden">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#FDF8EE] dark:bg-[#E5B869]/10 px-3 py-1 text-[11px] font-bold text-[#A8791E] shadow-2xs mb-2">
            <span>★</span>
            <span>Laporan Eksekutif Pimpinan</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Laporan Kinerja & Mutu Sekolah
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
            Dokumen resmi evaluasi manajerial, daya serap kurikulum, dan rapor kinerja akademik terpadu.
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="btn btn-primary text-xs flex items-center gap-2 cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Printer className="h-4 w-4" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-800/50 p-4 text-xs font-semibold text-red-700 dark:text-red-300 print:hidden">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Printable Report Document Container */}
      <div className="card rounded-2xl p-6 sm:p-10 shadow-xs print:border-none print:shadow-none print:p-0 print:bg-transparent space-y-8">
        {/* Kop Surat Header */}
        <div className="border-b-2 border-[var(--border-subtle)] pb-6 text-center space-y-1.5">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#982040] uppercase tracking-widest">
            <School className="h-4 w-4" />
            <span>Veyora Learning Management System</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight">
            LAPORAN EKSEKUTIF KINERJA & MUTU PENDIDIKAN SEKOLAH
          </h2>
          <div className="flex items-center justify-center gap-4 text-xs text-[var(--text-secondary)] pt-1">
            <span className="flex items-center gap-1 font-semibold">
              <Calendar className="h-3.5 w-3.5 text-[#982040]" />
              Tahun Ajaran: 2026/2027 (Semester Ganjil)
            </span>
            <span>•</span>
            <span>Diterbitkan: {currentDate}</span>
          </div>
        </div>

        {/* Section I: Executive Summary */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
            I. Ringkasan Eksekutif & Indikator Makro
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 text-center">
              <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Peserta Didik</span>
              <p className="text-xl font-extrabold text-[var(--text-primary)] mt-1">{data?.total_students ?? 0} Siswa</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 text-center">
              <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Dewan Guru</span>
              <p className="text-xl font-extrabold text-[#982040] mt-1">{data?.total_teachers ?? 0} Pengajar</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 text-center">
              <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Rerata Prestasi</span>
              <p className="text-xl font-extrabold text-[var(--text-primary)] mt-1">{data?.average_school_score ?? 0} / 100</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 text-center">
              <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Partisipasi Belajar</span>
              <p className="text-xl font-extrabold text-[var(--text-primary)] mt-1">{data?.academic_participation ?? 0}%</p>
            </div>
          </div>
        </div>

        {/* Section II: Capaian per Jurusan */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
            II. Capaian Mutu per Konsentrasi Keahlian (Jurusan)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-app)] border-b border-[var(--border-subtle)] font-bold text-[var(--text-secondary)]">
                  <th className="px-4 py-3">Jurusan</th>
                  <th className="px-4 py-3">Rombel Aktif</th>
                  <th className="px-4 py-3">Siswa Terdaftar</th>
                  <th className="px-4 py-3">Rerata Nilai</th>
                  <th className="px-4 py-3">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
                {data?.major_distribution?.map((m) => (
                  <tr key={m.major_id} className="hover:bg-black/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-bold text-[var(--text-primary)]">{m.major_name}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{m.class_count} Rombel</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{m.student_count} Siswa</td>
                    <td className="px-4 py-3 font-extrabold text-[#982040]">{m.average_score}</td>
                    {m.student_count === 0 || m.average_score === 0 ? (
                      <td className="px-4 py-3 text-[var(--text-muted)] font-semibold">Belum Ada Data</td>
                    ) : m.average_score >= 75 ? (
                      <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400 font-semibold">Tuntas Sesuai Standar</td>
                    ) : (
                      <td className="px-4 py-3 text-[var(--danger-text)] font-semibold">Di Bawah KKM</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section III: Rekapitulasi Pembelajaran per Mata Pelajaran & Guru Pengampu */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
            III. Rekapitulasi Pembelajaran per Mata Pelajaran & Pendidik Pengampu
          </h3>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-app)] border-b border-[var(--border-subtle)] font-bold text-[var(--text-secondary)]">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Mata Pelajaran</th>
                  <th className="px-4 py-3">Guru Pengampu</th>
                  <th className="px-4 py-3">Materi Terbit</th>
                  <th className="px-4 py-3">Tugas Dibuat</th>
                  <th className="px-4 py-3">Rerata Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
                {data?.subject_stats?.map((s) => (
                  <tr key={s.subject_id} className="hover:bg-black/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--text-secondary)]">{s.subject_code}</td>
                    <td className="px-4 py-3 font-bold text-[var(--text-primary)]">{s.subject_name}</td>
                    <td className="px-4 py-3">
                      {(() => {
                        const activeTeachers = (s.teachers || []).filter((t) => t.teacher_name?.trim());
                        if (activeTeachers.length === 0) {
                          return (
                            <span className="text-xs text-[var(--text-secondary)] italic">
                              — Belum Ditugaskan
                            </span>
                          );
                        }
                        return (
                          <div className="flex flex-col gap-1 py-0.5">
                            {activeTeachers.map((t) => (
                              <span key={t.teacher_id} className="font-semibold text-xs text-[var(--text-primary)]">
                                {activeTeachers.length > 1 ? `• ${t.teacher_name}` : t.teacher_name}
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#982040]">{s.material_count} Modul</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{s.task_count} Tugas</td>
                    <td className="px-4 py-3 font-bold text-[var(--text-primary)]">{s.average_score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section IV: Supervisi Kinerja Pengajaran Guru */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
            IV. Supervisi Kinerja Pengajaran Guru
          </h3>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-app)] border-b border-[var(--border-subtle)] font-bold text-[var(--text-secondary)]">
                  <th className="px-4 py-3">NIP</th>
                  <th className="px-4 py-3">Nama Pengajar</th>
                  <th className="px-4 py-3">Mapel Diampu</th>
                  <th className="px-4 py-3">Materi Ajar</th>
                  <th className="px-4 py-3">Tugas Dibuat</th>
                  <th className="px-4 py-3">Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
                {data?.top_teacher_activity?.map((t) => (
                  <tr key={t.teacher_id} className="hover:bg-black/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--text-secondary)]">{t.nip || "—"}</td>
                    <td className="px-4 py-3 font-bold text-[var(--text-primary)]">{t.teacher_name}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{t.subject_count} Mapel</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{t.material_count} Modul</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{t.task_count} Tugas</td>
                    {t.material_count === 0 && t.task_count === 0 ? (
                      <td className="px-4 py-3 text-[var(--warning-text)] font-semibold">Belum Aktif</td>
                    ) : (
                      <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400 font-semibold">Memenuhi Target</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Signature Box */}
        <div className="pt-8 border-t border-[var(--border-subtle)] flex justify-end text-xs text-[var(--text-primary)]">
          <div className="space-y-1 text-center w-64">
            <p className="font-semibold text-[var(--text-secondary)]">Mengetahui & Mengesahkan,</p>
            <p className="font-bold">Kepala Sekolah Veyora LMS</p>
            <div className="h-20 flex items-center justify-center">
              <div className="border border-dashed border-[var(--border-subtle)] rounded px-3 py-1 text-[10px] text-[var(--text-muted)]">
                Stempel & Tanda Tangan Resmi
              </div>
            </div>
            <p className="font-bold underline text-sm">Dr. Hendra Gunawan, M.Pd.</p>
            <p className="text-[11px] text-[var(--text-secondary)]">NIP. 197508122002121003</p>
          </div>
        </div>
      </div>
    </div>
  );
}
