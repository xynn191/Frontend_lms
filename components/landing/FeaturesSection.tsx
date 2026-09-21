"use client";

import { useState } from "react";
import { Shield, BookOpen, User, LineChart, GraduationCap } from "lucide-react";

export function FeaturesSection() {
  const [activeRole, setActiveRole] = useState("admin");

  const roles = [
    { id: "admin", label: "Admin", icon: Shield },
    { id: "guru", label: "Guru", icon: BookOpen },
    { id: "siswa", label: "Siswa", icon: User },
    { id: "kurikulum", label: "Kurikulum", icon: LineChart },
    { id: "kepsek", label: "Kepala Sekolah", icon: GraduationCap },
  ];

  const features = {
    admin: [
      { title: "Master Data", desc: "Kelola data jurusan, kelas, dan mata pelajaran secara terpusat." },
      { title: "Manajemen User", desc: "Kontrol akses penuh untuk Siswa, Guru, Kurikulum, dan Kepala Sekolah." },
      { title: "Dashboard Overview", desc: "Pantau total pengguna dan aktivitas terbaru dalam satu layar." },
    ],
    guru: [
      { title: "Mata Pelajaran", desc: "Kelola materi belajar dengan dukungan text, file, PDF, video, dan link." },
      { title: "Assessment (MC)", desc: "Buat soal pilihan ganda yang otomatis dinilai oleh sistem." },
      { title: "Rekap Nilai", desc: "Akses penuh ke nilai siswa, tugas, dan ujian untuk kelas yang diajar." },
    ],
    siswa: [
      { title: "Pembelajaran Fokus", desc: "Akses materi, tugas, dan ujian tanpa distraksi. Tidak ada akses nilai untuk menjaga fokus." },
      { title: "Progress Belajar", desc: "Pantau tugas aktif, tugas mendatang, dan riwayat pengumpulan dengan mudah." },
      { title: "Assessment Online", desc: "Kerjakan ujian langsung dari dashboard dengan sistem timer dan auto-submit." },
    ],
    kurikulum: [
      { title: "Monitoring Akademik", desc: "Akses penuh ke data nilai seluruh siswa, kelas, dan mata pelajaran." },
      { title: "Aktivitas Guru", desc: "Pantau progress pembelajaran dan keaktifan guru di platform." },
      { title: "Laporan Komprehensif", desc: "Generate laporan akademik untuk evaluasi kurikulum." },
    ],
    kepsek: [
      { title: "Monitoring Sekolah", desc: "Pantau aktivitas guru dan siswa dari level tertinggi." },
      { title: "Akses Data Nilai", desc: "Lihat ringkasan nilai siswa untuk pengambilan keputusan strategis." },
      { title: "Laporan Eksekutif", desc: "Export laporan komprehensif terkait kinerja sekolah." },
    ],
  };

  return (
    <section id="fitur" className="py-24 bg-white">
      <div className="container mx-auto max-w-7xl px-4 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Solusi Spesifik untuk <span className="text-[#004CCD]">Setiap Peran</span>
          </h2>
          <p className="mt-4 text-lg text-[#475569]">
            EduLMS menggunakan Role-Based Access Control (RBAC) yang memastikan setiap pengguna hanya melihat fitur yang relevan dengan tugasnya.
          </p>
        </div>

        {/* Role Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {roles.map((role) => {
            const Icon = role.icon;
            const isActive = activeRole === role.id;
            return (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${isActive
                    ? "bg-[#004CCD] text-white shadow-md"
                    : "bg-[#F8FAFC] text-[#475569] hover:bg-[#EEF4FF] hover:text-[#004CCD]"
                  }`}
              >
                <Icon className="h-5 w-5" />
                {role.label}
              </button>
            )
          })}
        </div>

        {/* Feature Cards for Active Role */}
        <div className="grid md:grid-cols-3 gap-8">
          {features[activeRole as keyof typeof features].map((feature, idx) => (
            <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 transition-shadow hover:shadow-lg">
              <div className="h-12 w-12 rounded-lg bg-[#EEF4FF] text-[#004CCD] flex items-center justify-center mb-6">
                <div className="h-6 w-6 rounded-full bg-[#004CCD]/20 flex items-center justify-center">
                  <div className="h-2 w-2 rounded-full bg-[#004CCD]"></div>
                </div>
              </div>
              <h3 className="text-xl font-semibold text-[#0F172A] mb-3">{feature.title}</h3>
              <p className="text-[#475569] leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

