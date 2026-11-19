"use client";

import { useState } from "react";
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

export function FeaturesSection() {
  const [activeRole, setActiveRole] = useState("admin");

  const roles = [
    { id: "admin", label: "Administrator", icon: Shield },
    { id: "guru", label: "Guru Pengajar", icon: BookOpen },
    { id: "siswa", label: "Siswa", icon: User },
    { id: "kurikulum", label: "Tim Kurikulum", icon: LineChart },
    { id: "kepsek", label: "Kepala Sekolah", icon: GraduationCap },
  ];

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
    <section id="fitur" className="py-24 bg-white relative">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FFFDF9] via-white to-[#FFF0F3] border border-[#E5B869]/40 px-3.5 py-1 text-xs font-bold text-[#260D14] mb-4 shadow-2xs ring-1 ring-[#E5B869]/15">
            <Sparkles className="h-3 w-3 text-[#C59B27]" />
            <span>Solusi Spesifik Peran</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#260D14] sm:text-4xl md:text-5xl">
            Satu Sistem untuk{" "}
            <span className="bg-gradient-to-r from-[#982040] to-[#260D14] bg-clip-text text-transparent">
              Semua Pemangku Kepentingan
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#475569] leading-relaxed">
            Veyora dirancang dengan Role-Based Access Control (RBAC) ketat agar setiap pengguna
            mendapatkan pengalaman kerja yang terfokus, rapi, dan sesuai wewenang.
          </p>
        </div>

        {/* Role Pill Navigation (Horizontal swipeable on mobile) */}
        <div className="flex items-center justify-start sm:justify-center gap-2 mb-12 overflow-x-auto pb-3 sm:pb-0 px-1 sm:px-0 scrollbar-none">
          {roles.map((role) => {
            const Icon = role.icon;
            const isActive = activeRole === role.id;
            return (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id)}
                type="button"
                className={`flex shrink-0 items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#260D14] text-white shadow-md shadow-[#260D14]/25 scale-[1.02] border border-[#E5B869]/40 ring-1 ring-[#E5B869]/25"
                    : "bg-[#F8FAFC] text-[#475569] hover:bg-[#FFF0F3] hover:text-[#982040] border border-[#E2E8F0]"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-[#E5B869]" : "text-[#64748B]"}`} />
                <span>{role.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feature Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {features[activeRole as keyof typeof features].map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="group relative flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/50 p-7 transition-all duration-300 hover:border-[#E5B869]/50 hover:bg-white hover:shadow-xl hover:shadow-[#E5B869]/5 hover:-translate-y-1.5"
              >
                <div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#982040] shadow-xs border border-[#E2E8F0] mb-6 group-hover:bg-gradient-to-tr group-hover:from-[#982040] group-hover:to-[#B0284D] group-hover:text-white group-hover:border-transparent group-hover:ring-2 group-hover:ring-[#E5B869]/40 transition-all duration-300">
                    <Icon className="h-7 w-7 stroke-[1.75]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#260D14] mb-3 group-hover:text-[#982040] transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-[#475569] text-sm leading-relaxed">
                    {feature.desc}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-200/60 flex items-center gap-2 text-xs font-semibold text-[#982040]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#982040]" />
                  <span>Fitur Aktif di Veyora</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
