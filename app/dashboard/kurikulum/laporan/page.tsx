"use client";

import { useEffect, useState } from "react";
import {
  Printer,
  Sparkles,
  AlertCircle,
  School,
  Calendar,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import { SkeletonCard, SkeletonTable } from "@/components/ui/Skeleton";

type ClassProgress = {
  class_id: number;
  class_name: string;
  major_name: string;
  student_count: number;
  material_count: number;
  task_count: number;
  submission_count: number;
  average_score: number;
};

type SubjectStat = {
  subject_id: number;
  subject_code: string;
  subject_name: string;
  teacher_count: number;
  material_count: number;
  task_count: number;
  average_score: number;
};

type CurriculumData = {
  total_classes: number;
  total_subjects: number;
  total_teachers: number;
  total_materials: number;
  total_tasks: number;
  total_assessments: number;
  total_submissions: number;
  syllabus_completion_rate: number;
  task_submission_rate: number;
  average_school_score: number;
  class_progress: ClassProgress[];
  subject_stats: SubjectStat[];
};

export default function KurikulumLaporanPage() {
  const [data, setData] = useState<CurriculumData | null>(null);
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
        const res = await apiRequest<ApiResponse<CurriculumData>>("/curriculum/monitoring");
        setData(res.data || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat laporan kurikulum.");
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
      {/* Header (Hidden on Print if needed, but styled cleanly) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E2E4] pb-5 print:hidden">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#A8791E] shadow-2xs mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Laporan Resmi Akademik</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#260D14]">
            Laporan Capaian Kurikulum
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#574A4F]">
            Rekapitulasi ketercapaian silabus, pemenuhan modul ajar, dan statistik evaluasi pembelajaran.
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
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 print:hidden">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Printable Report Document Container */}
      <div className="rounded-2xl border border-[#E8E2E4] bg-white p-6 sm:p-10 shadow-xs print:border-none print:shadow-none print:p-0 space-y-8">
        {/* Kop Surat Header (Tampil jelas saat print & preview) */}
        <div className="border-b-2 border-[#260D14] pb-6 text-center space-y-1.5">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#982040] uppercase tracking-widest">
            <School className="h-4 w-4" />
            <span>Veyora Learning Management System</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#260D14] tracking-tight">
            LAPORAN EVALUASI & MUTU KURIKULUM AKADEMIK
          </h2>
          <div className="flex items-center justify-center gap-4 text-xs text-[#574A4F] pt-1">
            <span className="flex items-center gap-1 font-semibold">
              <Calendar className="h-3.5 w-3.5 text-[#982040]" />
              Periode: T.A 2026/2027 (Ganjil)
            </span>
            <span>•</span>
            <span>Tanggal Cetak: {currentDate}</span>
          </div>
        </div>

        {/* KPI Summary Grid */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#9C8E93] mb-3">
            I. Indikator Kinerja Utama (Key Performance Indicators)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#E8E2E4] bg-[#FAF7F8] p-4 text-center">
              <span className="text-[10px] font-bold text-[#574A4F] uppercase">Kesiapan Silabus</span>
              <p className="text-xl font-extrabold text-[#260D14] mt-1">{data?.syllabus_completion_rate ?? 0}%</p>
            </div>
            <div className="rounded-xl border border-[#E8E2E4] bg-[#FAF7F8] p-4 text-center">
              <span className="text-[10px] font-bold text-[#574A4F] uppercase">Kepatuhan Tugas</span>
              <p className="text-xl font-extrabold text-[#982040] mt-1">{data?.task_submission_rate ?? 0}%</p>
            </div>
            <div className="rounded-xl border border-[#E8E2E4] bg-[#FAF7F8] p-4 text-center">
              <span className="text-[10px] font-bold text-[#574A4F] uppercase">Rata-rata Sekolah</span>
              <p className="text-xl font-extrabold text-[#260D14] mt-1">{data?.average_school_score ?? 0} / 100</p>
            </div>
            <div className="rounded-xl border border-[#E8E2E4] bg-[#FAF7F8] p-4 text-center">
              <span className="text-[10px] font-bold text-[#574A4F] uppercase">Total Modul Ajar</span>
              <p className="text-xl font-extrabold text-[#260D14] mt-1">{data?.total_materials ?? 0} Modul</p>
            </div>
          </div>
        </div>

        {/* Section II: Rekapitulasi per Mata Pelajaran */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#9C8E93] mb-3">
            II. Rekapitulasi Pembelajaran per Mata Pelajaran
          </h3>
          <div className="overflow-x-auto rounded-xl border border-[#E8E2E4]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF7F8] border-b border-[#E8E2E4] font-bold text-[#574A4F]">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Mata Pelajaran</th>
                  <th className="px-4 py-3">Jumlah Guru</th>
                  <th className="px-4 py-3">Materi Terbit</th>
                  <th className="px-4 py-3">Tugas</th>
                  <th className="px-4 py-3">Rerata Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2E4]">
                {data?.subject_stats?.map((s) => (
                  <tr key={s.subject_id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-mono font-semibold text-[#574A4F]">{s.subject_code}</td>
                    <td className="px-4 py-3 font-bold text-[#260D14]">{s.subject_name}</td>
                    <td className="px-4 py-3 text-[#574A4F]">{s.teacher_count} Orang</td>
                    <td className="px-4 py-3 font-semibold text-[#982040]">{s.material_count} Modul</td>
                    <td className="px-4 py-3 text-[#574A4F]">{s.task_count}</td>
                    <td className="px-4 py-3 font-bold text-[#260D14]">{s.average_score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section III: Rekapitulasi per Rombel Kelas */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#9C8E93] mb-3">
            III. Status Ketercapaian per Rombongan Belajar (Kelas)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-[#E8E2E4]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF7F8] border-b border-[#E8E2E4] font-bold text-[#574A4F]">
                  <th className="px-4 py-3">Rombel</th>
                  <th className="px-4 py-3">Konsentrasi Keahlian</th>
                  <th className="px-4 py-3">Siswa</th>
                  <th className="px-4 py-3">Materi</th>
                  <th className="px-4 py-3">Tugas</th>
                  <th className="px-4 py-3">Rerata Kelas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2E4]">
                {data?.class_progress?.map((c) => (
                  <tr key={c.class_id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-bold text-[#260D14]">{c.class_name}</td>
                    <td className="px-4 py-3 text-[#574A4F]">{c.major_name}</td>
                    <td className="px-4 py-3 text-[#574A4F]">{c.student_count} Siswa</td>
                    <td className="px-4 py-3 text-[#574A4F]">{c.material_count}</td>
                    <td className="px-4 py-3 text-[#574A4F]">{c.task_count}</td>
                    <td className="px-4 py-3 font-extrabold text-[#982040]">{c.average_score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Signature Box (Tampil saat cetak & di akhir laporan) */}
        <div className="pt-8 border-t border-[#E8E2E4] flex justify-between items-end text-xs text-[#260D14]">
          <div className="space-y-1">
            <p className="font-semibold text-[#574A4F]">Mengetahui,</p>
            <p className="font-bold">Kepala Sekolah Veyora LMS</p>
            <div className="h-16" />
            <p className="font-bold underline">Dr. Hendra Gunawan, M.Pd.</p>
            <p className="text-[11px] text-[#574A4F]">NIP. 197508122002121003</p>
          </div>

          <div className="space-y-1 text-right">
            <p className="font-semibold text-[#574A4F]">Disusun Oleh,</p>
            <p className="font-bold">Koordinator Tim Kurikulum</p>
            <div className="h-16" />
            <p className="font-bold underline">Siti Nurhaliza, S.Pd., M.Ed.</p>
            <p className="text-[11px] text-[#574A4F]">NIP. 198203152008012009</p>
          </div>
        </div>
      </div>
    </div>
  );
}
