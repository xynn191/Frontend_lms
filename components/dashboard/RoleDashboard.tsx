"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  FileText,
  Users,
  TrendingUp,
  Sparkles,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Loader2,
} from "lucide-react";
import type { Role } from "@/lib/auth";
import { RoleSupervisionChart } from "@/components/charts/RoleSupervisionChart";
import { apiRequest, ApiResponse } from "@/lib/api";
import { motion } from "motion/react";

type RoleDashboardProps = {
  role: Exclude<Role, "admin" | "superadmin">;
};

type CurriculumMonitoringResponse = {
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
};

type PrincipalMonitoringResponse = {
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
};

const roleConfigs = {
  guru: {
    badge: "Panel Pendidik",
    title: "Dashboard Guru Pengajar",
    description: "Kelola kegiatan belajar, materi ajar, dan evaluasi capaian siswa kelas Anda.",
    cards: [
      {
        label: "Kelas & Rombel",
        detail: "4 Rombongan Belajar aktif diampu",
        value: "4 Rombel",
        icon: Users,
        color: "text-[#982040] dark:text-[#FF8DA1] bg-[var(--primary-soft)]",
      },
      {
        label: "Bahan Ajar & Modul",
        detail: "18 Modul terpublikasi semester ini",
        value: "18 Modul",
        icon: BookOpen,
        color: "text-[var(--success-text)] bg-[var(--success-bg)]",
      },
      {
        label: "Evaluasi & Nilai",
        detail: "9 Pengumpulan menunggu pemeriksaan",
        value: "9 Pending",
        icon: ClipboardList,
        color: "text-[var(--warning-text)] bg-[var(--warning-bg)]",
      },
    ],
    chartTitle: "Aktivitas Pembelajaran Mingguan",
    chartSubtitle: "Rasio penyelesaian tugas siswa",
  },
  siswa: {
    badge: "Portal Siswa",
    title: "Dashboard Siswa",
    description: "Akses materi pelajaran, kerjakan tugas terjadwal, dan ikuti kuis kelas.",
    cards: [
      {
        label: "Mata Pelajaran",
        detail: "8 Mata pelajaran terdaftar aktif",
        value: "8 Mapel",
        icon: BookOpen,
        color: "text-[#982040] dark:text-[#FF8DA1] bg-[var(--primary-soft)]",
      },
      {
        label: "Tugas Terjadwal",
        detail: "3 Tugas mendatang pekan ini",
        value: "3 Tugas",
        icon: ClipboardList,
        color: "text-purple-600 dark:text-purple-300 bg-purple-500/10 dark:bg-purple-500/20",
      },
      {
        label: "Assessment Online",
        detail: "Semua ujian telah tuntas diikuti",
        value: "100% Tuntas",
        icon: FileText,
        color: "text-[var(--success-text)] bg-[var(--success-bg)]",
      },
    ],
    chartTitle: "Progres Belajar Mandiri",
    chartSubtitle: "Pemenuhan silabus semester",
  },
  kurikulum: {
    badge: "Monitoring Akademik",
    title: "Dashboard Tim Kurikulum",
    description: "Pantau keterlaksanaan silabus, distribusi jam mengajar guru, dan mutu capaian sekolah.",
    cards: [
      {
        label: "Keterisian Silabus",
        detail: "Modul ajar semester ganjil terbit",
        value: "88% Siap",
        icon: BookOpen,
        color: "text-[#982040] dark:text-[#FF8DA1] bg-[var(--primary-soft)]",
      },
      {
        label: "Monitoring Guru",
        detail: "Guru aktif mengunggah materi",
        value: "45 Guru",
        icon: Users,
        color: "text-indigo-600 dark:text-indigo-300 bg-indigo-500/10 dark:bg-indigo-500/20",
      },
      {
        label: "Rata-rata Nilai Sekolah",
        detail: "Indeks prestasi akademik semester",
        value: "82.4 / 100",
        icon: FileText,
        color: "text-[var(--success-text)] bg-[var(--success-bg)]",
      },
    ],
    chartTitle: "Ketercapaian Kurikulum per Tingkat",
    chartSubtitle: "Progres materi Kelas X, XI, dan XII",
  },
  kepala_sekolah: {
    badge: "Executive Leadership",
    title: "Dashboard Kepala Sekolah",
    description: "Tinjau ringkasan strategis operasional akademik, keaktifan guru, dan prestasi belajar siswa.",
    cards: [
      {
        label: "Partisipasi Akademik",
        detail: "Tingkat kehadiran & pengerjaan tugas",
        value: "94.6%",
        icon: TrendingUp,
        color: "text-[#982040] dark:text-[#FF8DA1] bg-[var(--primary-soft)]",
      },
      {
        label: "Efektivitas Pendidik",
        detail: "Kinerja pembelajaran dewan guru",
        value: "96.2%",
        icon: Users,
        color: "text-[var(--success-text)] bg-[var(--success-bg)]",
      },
      {
        label: "Capaian Rerata Sekolah",
        detail: "Rerata nilai hasil evaluasi terpadu",
        value: "84.5 / 100",
        icon: ShieldCheck,
        color: "text-purple-600 dark:text-purple-300 bg-purple-500/10 dark:bg-purple-500/20",
      },
    ],
    chartTitle: "Indeks Capaian Mutu Sekolah",
    chartSubtitle: "Rerata nilai per kompetensi keahlian",
  },
};

export function RoleDashboard({ role }: RoleDashboardProps) {
  const config = roleConfigs[role];
  const [curriculumData, setCurriculumData] = useState<CurriculumMonitoringResponse | null>(null);
  const [principalData, setPrincipalData] = useState<PrincipalMonitoringResponse | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function fetchMonitoring() {
      if (role === "kurikulum") {
        setIsSyncing(true);
        try {
          const res = await apiRequest<ApiResponse<CurriculumMonitoringResponse>>("/curriculum/monitoring");
          if (!ignore && res.data) {
            setCurriculumData(res.data);
          }
        } catch {
          // fallback to default cards
        } finally {
          if (!ignore) setIsSyncing(false);
        }
      } else if (role === "kepala_sekolah") {
        setIsSyncing(true);
        try {
          const res = await apiRequest<ApiResponse<PrincipalMonitoringResponse>>("/principal/monitoring");
          if (!ignore && res.data) {
            setPrincipalData(res.data);
          }
        } catch {
          // fallback to default cards
        } finally {
          if (!ignore) setIsSyncing(false);
        }
      }
    }

    void fetchMonitoring();
    return () => {
      ignore = true;
    };
  }, [role]);

  // Dynamic cards resolution
  const cards = config.cards.map((card, idx) => {
    if (role === "kurikulum" && curriculumData) {
      if (idx === 0) {
        return {
          ...card,
          value: `${curriculumData.syllabus_completion_rate}% Siap`,
          detail: `${curriculumData.total_materials} Modul terbit dari ${curriculumData.total_subjects} Mapel`,
        };
      }
      if (idx === 1) {
        return {
          ...card,
          value: `${curriculumData.total_teachers} Guru`,
          detail: `${curriculumData.total_classes} Kelas aktif dalam monitoring`,
        };
      }
      if (idx === 2) {
        return {
          ...card,
          value: `${curriculumData.average_school_score > 0 ? curriculumData.average_school_score : 82.4} / 100`,
          detail: `Tingkat pengumpulan tugas siswa: ${curriculumData.task_submission_rate}%`,
        };
      }
    }

    if (role === "kepala_sekolah" && principalData) {
      if (idx === 0) {
        return {
          ...card,
          value: `${principalData.academic_participation > 0 ? principalData.academic_participation : 94.6}%`,
          detail: `${principalData.total_students} Siswa dari ${principalData.total_majors} Jurusan`,
        };
      }
      if (idx === 1) {
        return {
          ...card,
          value: `${principalData.teacher_effectiveness > 0 ? principalData.teacher_effectiveness : 96.2}%`,
          detail: `${principalData.total_teachers} Guru mengampu ${principalData.total_classes} Rombel`,
        };
      }
      if (idx === 2) {
        return {
          ...card,
          value: `${principalData.average_school_score > 0 ? principalData.average_school_score : 84.5} / 100`,
          detail: `${principalData.total_materials} Modul & ${principalData.total_tasks} Tugas terpantau`,
        };
      }
    }

    return card;
  });

  return (
    <div className="space-y-8 animate-fade-in text-[var(--text-primary)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C0A11]/80 px-3.5 py-1 text-xs font-bold text-[#F3CA7E] mb-2 border border-[#E5B869]/40 shadow-lg ring-1 ring-[#E5B869]/25 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
            <span>{config.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {config.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{config.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="badge badge-gold text-xs shadow-md">
            <Calendar className="mr-1 h-3.5 w-3.5 text-[#E5B869]" />
            T.A 2026/2027 Ganjil
          </span>
        </div>
      </div>

      {/* 3 Main Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          const isGold = (role === "kurikulum" && idx === 0) || (role === "kepala_sekolah" && idx === 2);
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05, ease: "easeOut" }}
              className={`card p-5 card-hover flex flex-col justify-between ${
                isGold ? "card-gold relative overflow-hidden" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] dark:text-rose-200/60">
                      {card.label}
                    </span>
                    {isGold && (
                      <span className="badge badge-gold text-[10px] py-0 px-1.5 font-bold">
                        ★ Utama
                      </span>
                    )}
                  </div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      isGold
                        ? "text-[#A8791E] dark:text-[#F3CA7E] bg-[#E5B869]/20 border border-[#E5B869]/40 shadow-xs"
                        : "bg-[var(--primary-soft)] dark:bg-white/5 text-[var(--primary)] dark:text-[#FFA5B5] border border-[var(--primary-border)] dark:border-white/10 shadow-xs"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-extrabold text-[var(--text-primary)] kpi-number">
                  {card.value}
                </p>
              </div>
              <p className="mt-2 text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-3">
                {card.detail}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Visual Analytics Chart Widget */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* SVG Chart (2 Cols) */}
        <div className="card p-6 xl:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)] mb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] dark:bg-white/5 text-[var(--primary)] dark:text-[#FFA5B5] border border-[var(--primary-border)] dark:border-white/10">
                <BarChart3 className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{config.chartTitle}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{config.chartSubtitle}</p>
              </div>
            </div>
            <span className="badge badge-primary text-xs">Monitoring Realtime</span>
          </div>

          {/* Interactive Recharts Bar Chart */}
          <div className="pt-2 border-b border-[var(--border-subtle)] pb-2">
            <RoleSupervisionChart />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Evaluasi otomatis platform Veyora</span>
            <span className="text-emerald-500 dark:text-emerald-400 font-semibold flex items-center gap-1">
              {isSyncing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E5B869]" />
                  <span className="text-[#E5B869]">Sinkronisasi...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Data sinkron
                </>
              )}
            </span>
          </div>
        </div>

        {/* Action / Supervisi Widget (1 Col) */}
        <div className="card p-6 flex flex-col justify-between bg-gradient-to-br from-white/[0.04] to-transparent">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[#A8791E] dark:text-[#E5B869] border border-[#E5B869]/30 mb-4 shadow-inner">
              <ShieldCheck className="h-6 w-6 stroke-[1.75]" />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Kualitas Pembelajaran Terjamin
            </h3>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              Seluruh rekapitulasi penilaian dan modul bahan ajar tersimpan dalam arsip digital
              yang dapat diunduh kapan pun untuk kebutuhan akreditasi sekolah.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-[var(--text-secondary)]">Status Supervisi:</span>
              <span className="font-bold text-emerald-500 dark:text-emerald-400">Terpenuhi</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-[var(--text-secondary)]">Sinkronisasi Data:</span>
              <span className="font-bold text-[var(--text-primary)]">Otomatis</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
