"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Shield,
  BookOpen,
  User,
  LineChart,
  GraduationCap,
  Database,
  Users2,
  LayoutDashboard,
  FileText,
  CheckCircle2,
  BarChart2,
  Sparkles,
  ClipboardList,
  Clock,
  Compass,
  FileCheck,
  TrendingUp,
  Landmark,
  Eye,
  PieChart,
} from "lucide-react";

const FEATURE_ROLES = [
  { id: "admin", label: "Administrator", icon: Shield },
  { id: "guru", label: "Guru Pengajar", icon: BookOpen },
  { id: "siswa", label: "Siswa", icon: User },
  { id: "kurikulum", label: "Tim Kurikulum", icon: LineChart },
  { id: "kepsek", label: "Kepala Sekolah", icon: GraduationCap },
];

export function FeaturesSection() {
  const [activeRole, setActiveRole] = useState("admin");
  const navContainerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isHoveredRef = useRef(false);
  const [timerKey, setTimerKey] = useState(0);

  const roles = FEATURE_ROLES;

  // Helper untuk auto-scroll button ke tengah container di mobile
  const scrollActiveButtonIntoView = useCallback((roleId: string) => {
    const btn = buttonRefs.current[roleId];
    const container = navContainerRef.current;
    if (btn && container) {
      const containerWidth = container.offsetWidth;
      const btnLeft = btn.offsetLeft;
      const btnWidth = btn.offsetWidth;
      const targetScroll = btnLeft - containerWidth / 2 + btnWidth / 2;

      container.scrollTo({
        left: Math.max(0, targetScroll),
        behavior: "smooth",
      });
    }
  }, []);

  // Handle klik manual pengguna
  const handleSelectRole = (roleId: string) => {
    setActiveRole(roleId);
    setTimerKey((prev) => prev + 1); // Reset timer 10 detik
    scrollActiveButtonIntoView(roleId);
  };

  // Auto-scroll saat activeRole berubah
  useEffect(() => {
    scrollActiveButtonIntoView(activeRole);
  }, [activeRole, scrollActiveButtonIntoView]);

  // Auto-rotate 10 detik
  useEffect(() => {
    const interval = setInterval(() => {
      if (isHoveredRef.current) return;

      setActiveRole((prevRole) => {
        const currentIndex = roles.findIndex((r) => r.id === prevRole);
        const nextIndex = (currentIndex + 1) % roles.length;
        const nextRole = roles[nextIndex].id;
        scrollActiveButtonIntoView(nextRole);
        return nextRole;
      });
      setTimerKey((prev) => prev + 1);
    }, 4000);

    return () => clearInterval(interval);
  }, [timerKey, roles, scrollActiveButtonIntoView]);

  const features = {
    admin: [
      {
        icon: Database,
        title: "Master Data Terpadu",
        desc: "Kelola tahun akademik, jurusan, rombongan belajar (kelas), dan master mata pelajaran secara terpusat tanpa duplikasi.",
      },
      {
        icon: Users2,
        title: "Manajemen Akun Terpusat",
        desc: "Kontrol akses penuh untuk Siswa, Guru, Kurikulum, dan Kepala Sekolah lengkap dengan import Excel massal.",
      },
      {
        icon: LayoutDashboard,
        title: "Dashboard Kontrol Penuh",
        desc: "Pantau kesehatan sistem, statistik total pengguna sekolah, dan aktivitas akademik terbaru dalam satu layar.",
      },
    ],
    guru: [
      {
        icon: FileText,
        title: "Manajemen Materi Multi-format",
        desc: "Unggah bahan ajar berbasis teks, dokumen PDF, link materi eksternal, hingga video pembelajaran terstruktur.",
      },
      {
        icon: CheckCircle2,
        title: "Assessment Pilihan Ganda",
        desc: "Buat bank soal ujian dengan sistem auto-grading instan begitu siswa selesai mengerjakan assessment.",
      },
      {
        icon: BarChart2,
        title: "Evaluasi & Rekap Nilai",
        desc: "Periksa pengumpulan tugas siswa, berikan umpan balik langsung, dan rekap penilaian akademik tiap kelas.",
      },
    ],
    siswa: [
      {
        icon: Sparkles,
        title: "Fokus Pembelajaran Murni",
        desc: "Akses materi pelajaran terstruktur tanpa distraksi menu yang tidak relevan demi kenyamanan fokus belajar.",
      },
      {
        icon: ClipboardList,
        title: "Manajemen Tugas Terjadwal",
        desc: "Pantau deadline tugas aktif, unggah jawaban file tugas, dan tinjau riwayat tugas yang telah dikumpulkan.",
      },
      {
        icon: Clock,
        title: "Ujian Online Terintegrasi",
        desc: "Ikuti assessment dan kuis kelas langsung dari dashboard siswa dengan timer otomatis dan countdown transparan.",
      },
    ],
    kurikulum: [
      {
        icon: Compass,
        title: "Monitoring Standar Kurikulum",
        desc: "Pantau distribusi jam ajar, kesesuaian penugasan mata pelajaran guru, dan kesiapan materi semester.",
      },
      {
        icon: TrendingUp,
        title: "Analitik Perkembangan Belajar",
        desc: "Akses analisis data nilai siswa lintas kelas dan angkatan untuk evaluasi mutu kurikulum sekolah.",
      },
      {
        icon: FileCheck,
        title: "Laporan Akademik Komprehensif",
        desc: "Hasilkan rangkuman capaian belajar dan progres penyelesaian silabus materi untuk bahan rapat dewan guru.",
      },
    ],
    kepsek: [
      {
        icon: Landmark,
        title: "Executive School Dashboard",
        desc: "Pantau denyut operasional sekolah dari level tertinggi dengan statistik keaktifan guru dan partisipasi siswa.",
      },
      {
        icon: Eye,
        title: "Supervisi Pembelajaran",
        desc: "Tinjau transparansi kegiatan belajar mengajar serta rekap capaian nilai siswa per tingkatan kelas.",
      },
      {
        icon: PieChart,
        title: "Laporan Strategis Sekolah",
        desc: "Dasar pengambilan keputusan berbasis data riil mengenai efektivitas proses pembelajaran sekolah.",
      },
    ],
  };

  return (
    <section
      id="fitur"
      className="py-24 bg-white dark:bg-transparent relative transition-colors duration-300"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-3xl mx-auto mb-12 sm:mb-14"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FFFDF9] via-white to-[#FFF0F3] dark:from-transparent dark:via-transparent dark:to-transparent dark:bg-none dark:bg-white/5 border border-[#E5B869]/40 px-3.5 py-1 text-xs font-bold text-[#260D14] dark:text-white mb-4 shadow-2xs ring-1 ring-[#E5B869]/15">
            <Sparkles className="h-3 w-3 text-[#C59B27] dark:text-[#E5B869]" />
            <span>Solusi Spesifik Peran</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#260D14] dark:text-white sm:text-4xl md:text-5xl font-display">
            Satu Sistem untuk{" "}
            <span className="bg-gradient-to-r from-[#982040] to-[#260D14] dark:from-[#FFFFFF] dark:via-[#FFA5B5] dark:to-[#E5B869] bg-clip-text text-transparent block sm:inline font-black">
              Semua Pemangku Kepentingan
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#574A4F] dark:text-[var(--text-secondary)] leading-relaxed">
            Veyora dirancang dengan Role-Based Access Control (RBAC) ketat agar setiap pengguna
            mendapatkan pengalaman kerja yang terfokus, rapi, dan sesuai wewenang.
          </p>
        </motion.div>

        {/* Role Pill Navigation (Horizontal swipeable on mobile with 10s auto-scroll) */}
        <div
          ref={navContainerRef}
          className="flex items-center justify-start sm:justify-center gap-2 mb-12 overflow-x-auto pb-3 sm:pb-0 px-1 sm:px-0 scrollbar-none scroll-smooth"
        >
          {roles.map((role) => {
            const Icon = role.icon;
            const isActive = activeRole === role.id;
            return (
              <button
                key={role.id}
                ref={(el) => {
                  buttonRefs.current[role.id] = el;
                }}
                onClick={() => handleSelectRole(role.id)}
                type="button"
                className={`relative overflow-hidden flex shrink-0 items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-[#260D14] text-white shadow-md shadow-[#260D14]/25 scale-[1.02] border border-[#E5B869]/40 ring-1 ring-[#E5B869]/25"
                    : "bg-[#F8FAFC] dark:bg-white/5 text-[#574A4F] dark:text-[#E2D9DC]/75 hover:bg-[#FFF0F3] dark:hover:bg-white/10 hover:text-[#982040] dark:hover:text-white border border-[#E2E8F0] dark:border-white/10"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-[#E5B869]" : "text-[#64748B] dark:text-[#9C8E93]"}`} />
                <span>{role.label}</span>
                {isActive && (
                  <span
                    key={timerKey}
                    className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-transparent via-[#E5B869] to-transparent w-full transition-all"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Feature Cards Grid (Auto changes with activeRole & Motion transition) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRole}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="grid md:grid-cols-3 gap-6 lg:gap-8"
          >
            {features[activeRole as keyof typeof features].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="group relative flex flex-col justify-between rounded-2xl border border-[#E2E8F0] dark:border-white/10 bg-[#F8FAFC]/50 dark:bg-[rgba(26,9,14,0.55)] p-7 transition-all duration-300 hover:border-[#E5B869]/50 hover:bg-white dark:hover:bg-[rgba(26,9,14,0.75)] hover:shadow-xl hover:shadow-[#E5B869]/10 dark:hover:shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_30px_rgba(152,32,64,0.25)] hover:-translate-y-1.5"
                >
                  <div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-white/5 text-[#982040] dark:text-[#FF8DA1] shadow-xs border border-[#E2E8F0] dark:border-white/10 mb-6 group-hover:bg-gradient-to-tr group-hover:from-[#982040] group-hover:to-[#B0284D] group-hover:text-white group-hover:border-transparent group-hover:ring-2 group-hover:ring-[#E5B869]/40 transition-all duration-300">
                      <Icon className="h-7 w-7 stroke-[1.75]" />
                    </div>
                    <h3 className="text-xl font-bold text-[#260D14] dark:text-white mb-3 group-hover:text-[#982040] dark:group-hover:text-[#FFA5B5] transition-colors font-display">
                      {feature.title}
                    </h3>
                    <p className="text-[#574A4F] dark:text-[var(--text-secondary)] text-sm leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#E2E8F0] dark:border-white/10 flex items-center gap-2 text-xs font-semibold text-[#982040] dark:text-[#E5B869]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#982040] dark:bg-[#E5B869] dark:shadow-[0_0_8px_#E5B869]" />
                    <span>Fitur Aktif di Veyora</span>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
