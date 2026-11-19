import Link from "next/link";
import { ArrowRight, PlayCircle, Sparkles, TrendingUp, Users, Award, ShieldCheck } from "lucide-react";

export function HeroSection() {
  const stats = [
    { value: "500+", label: "Sekolah Terdaftar", icon: Award, isGold: true },
    { value: "45.000+", label: "Siswa & Guru Aktif", icon: Users, isGold: false },
    { value: "5 Role", label: "RBAC Terintegrasi", icon: ShieldCheck, isGold: false },
    { value: "99.9%", label: "Uptime Sistem", icon: TrendingUp, isGold: false },
  ];

  return (
    <section id="tentang" className="relative overflow-hidden bg-gradient-to-b from-[#FAF7F8] via-white to-[#FAF7F8] pt-20 pb-28 md:pt-28 md:pb-36">
      {/* Background Decorative Mesh & Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 h-[32rem] w-[32rem] rounded-full bg-[#982040]/10 blur-3xl opacity-70" />
        <div className="absolute top-1/4 right-0 h-[36rem] w-[36rem] -translate-y-1/2 translate-x-1/3 rounded-full bg-[#260D14]/8 blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-[#E5B869]/10 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 h-72 w-72 rounded-full bg-[#FECDD6]/25 blur-2xl" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 md:px-8 text-center">
        {/* Animated Pill Badge with Gold Accent */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B869]/40 bg-gradient-to-r from-white via-[#FFFDF9] to-[#FFF5F7] px-4 py-1.5 text-xs font-semibold text-[#260D14] mb-8 shadow-xs backdrop-blur-sm animate-fade-in ring-1 ring-[#E5B869]/20">
          <span className="flex h-2 w-2 rounded-full bg-[#E5B869] animate-ping" />
          <span className="relative flex h-2 w-2 rounded-full bg-[#E5B869] -ml-4" />
          <Sparkles className="h-3.5 w-3.5 text-[#C59B27]" />
          <span className="font-extrabold text-[#982040]">Veyora 2.0</span>
          <span className="text-[#845314] font-medium hidden sm:inline">— Platform LMS Unggulan untuk Sekolah</span>
          <span className="rounded-full bg-[#FDF6E9] border border-[#E5B869]/40 px-2 py-0.5 text-[10px] font-bold text-[#A8791E] uppercase tracking-wider ml-1">
            Gold Edition
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-[#260D14] sm:text-5xl md:text-6xl lg:text-7xl leading-[1.1] animate-fade-in">
          Sistem Manajemen Pembelajaran{" "}
          <span className="bg-gradient-to-r from-[#C59B27] via-[#982040] to-[#260D14] bg-clip-text text-transparent">
            Terpadu & Cerdas
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#475569] animate-fade-in">
          Kelola master data akademik, materi interaktif, tugas, dan ujian dalam satu ekosistem
          terpusat dengan Role-Based Access Control yang aman dan elegan.
        </p>

        {/* CTA Actions */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-in">
          <Link
            href="?login=true"
            scroll={false}
            className="flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#982040] to-[#B0284D] px-8 text-base font-bold text-white shadow-md shadow-[#982040]/25 hover:shadow-lg hover:from-[#801B36] hover:to-[#982040] ring-1 ring-[#E5B869]/30 hover:ring-[#E5B869] transition-all cursor-pointer"
          >
            <span>Mulai Sekarang</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="#fitur"
            className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-xl border border-[#CBD5E1] bg-white/80 px-8 text-base font-semibold text-[#0F172A] shadow-xs backdrop-blur-sm transition-all hover:bg-white hover:border-[#982040] hover:text-[#982040]"
          >
            <PlayCircle className="mr-2 h-5 w-5 text-[#982040]" />
            <span>Lihat Fitur Utama</span>
          </Link>
        </div>

        {/* Stats Counter Bar with Luxury Gold Highlight */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className={`flex items-center gap-3.5 rounded-2xl border p-4 shadow-xs backdrop-blur-sm card-hover text-left transition-all ${
                  s.isGold
                    ? "border-[#E5B869]/50 bg-gradient-to-br from-white via-[#FFFDF9] to-[#FDF8EE] ring-1 ring-[#E5B869]/25 shadow-amber-900/5"
                    : "border-[#E2E8F0] bg-white/80"
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    s.isGold
                      ? "bg-[#FDF6E9] text-[#C59B27] border border-[#E5B869]/40 shadow-xs"
                      : "bg-[#FFF0F3] text-[#982040]"
                  }`}
                >
                  <Icon className="h-5 w-5 stroke-[2]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-xl sm:text-2xl font-extrabold text-[#260D14] leading-tight">
                      {s.value}
                    </p>
                    {s.isGold && (
                      <span className="text-[10px] font-bold text-[#A8791E] bg-[#FDF6E9] px-1.5 py-0.2 rounded-sm border border-[#E5B869]/30">
                        Top
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#64748B] mt-0.5">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dashboard Preview Mockup */}
      <div className="container relative z-10 mx-auto max-w-6xl px-4 sm:px-6 mt-16 md:mt-24">
        <div className="rounded-2xl border border-[#CBD5E1]/80 bg-white p-2 sm:p-3 shadow-2xl ring-1 ring-slate-900/5 backdrop-blur-sm">
          {/* Mock Browser Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] rounded-t-xl">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-400 inline-block" />
              <span className="h-3 w-3 rounded-full bg-amber-400 inline-block" />
              <span className="h-3 w-3 rounded-full bg-emerald-400 inline-block" />
            </div>
            <div className="rounded-lg bg-white border border-[#E2E8F0] px-4 py-1 text-[11px] font-medium text-[#64748B] shadow-2xs">
              https://veyora.sch.id/dashboard/admin
            </div>
            <div className="w-12" />
          </div>

          {/* Mock LMS Screen */}
          <div className="rounded-b-xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden flex min-h-[380px] md:h-[480px]">
            {/* Mock Sidebar */}
            <div className="hidden w-56 flex-col border-r border-[#28191D] bg-[#260D14] p-4 text-white sm:flex justify-between">
              <div>
                <div className="flex items-center gap-2.5 pb-4 border-b border-[#28191D]">
                  <div className="h-7 w-7 rounded-lg bg-[#982040] flex items-center justify-center font-bold text-xs text-white">
                    V
                  </div>
                  <div>
                    <span className="font-bold text-sm tracking-tight text-white block">Veyora</span>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Admin Console</span>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center gap-2.5 rounded-lg bg-[#982040] px-3 py-2 text-xs font-semibold shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-white" />
                    <span>Dashboard</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-[#28191D]">
                    <span className="h-2 w-2 rounded-full bg-slate-500" />
                    <span>Master Data Siswa</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-[#28191D]">
                    <span className="h-2 w-2 rounded-full bg-slate-500" />
                    <span>Mata Pelajaran</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-[#28191D]">
                    <span className="h-2 w-2 rounded-full bg-slate-500" />
                    <span>Laporan Nilai</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-[#28191D]/80 p-2.5 border border-white/5">
                <span className="text-[10px] text-slate-400 block font-medium">Semester Ganjil</span>
                <span className="text-xs font-bold text-white block">T.A 2026/2027</span>
              </div>
            </div>

            {/* Mock Dashboard Content */}
            <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden bg-slate-50/70">
              {/* Mock Header Topbar */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="font-extrabold text-base text-[#260D14]">Ringkasan Eksekutif</h3>
                  <p className="text-[11px] text-[#64748B]">Monitoring aktivitas sekolah secara real-time</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-success text-[10px]">● Server Online</span>
                  <div className="h-8 w-8 rounded-full bg-[#982040] text-white flex items-center justify-center font-bold text-xs">
                    AD
                  </div>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="rounded-xl bg-gradient-to-tr from-[#982040] to-[#801B36] p-3 text-white shadow-xs">
                  <span className="text-[10px] uppercase font-bold text-white/80 block">Total Siswa</span>
                  <span className="text-xl font-extrabold block mt-0.5">1,248</span>
                  <span className="text-[9px] text-white/90">↑ 12% dari bulan lalu</span>
                </div>
                <div className="rounded-xl bg-gradient-to-tr from-[#260D14] to-[#28191D] p-3 text-white shadow-xs">
                  <span className="text-[10px] uppercase font-bold text-white/80 block">Total Guru</span>
                  <span className="text-xl font-extrabold block mt-0.5">86</span>
                  <span className="text-[9px] text-white/90">100% Mengajar</span>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">Rombel Kelas</span>
                  <span className="text-xl font-extrabold text-[#260D14] block mt-0.5">36</span>
                  <span className="text-[9px] text-emerald-700 font-bold">Semua Aktif</span>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">Mata Pelajaran</span>
                  <span className="text-xl font-extrabold text-[#260D14] block mt-0.5">48</span>
                  <span className="text-[9px] text-[#982040] font-semibold">Kurikulum Merdeka</span>
                </div>
              </div>

              {/* Chart Mockup with real SVG */}
              <div className="flex-1 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#0F172A]">Aktivitas Pembelajaran Bulanan</span>
                  <span className="text-[10px] font-semibold text-[#982040] bg-[#FFF0F3] px-2 py-0.5 rounded-full">
                    Tahun 2026
                  </span>
                </div>

                {/* SVG Visual Bars */}
                <div className="h-28 flex items-end justify-between gap-3 pt-2">
                  {[
                    { label: "Jan", val: 55 },
                    { label: "Feb", val: 70 },
                    { label: "Mar", val: 92 },
                    { label: "Apr", val: 65 },
                    { label: "Mei", val: 88 },
                    { label: "Jun", val: 98 },
                    { label: "Jul", val: 78 },
                    { label: "Agu", val: 85 },
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        className="w-full max-w-[32px] rounded-t-md transition-all duration-300"
                        style={{
                          height: `${bar.val}%`,
                          background:
                            i === 5
                              ? "linear-gradient(to top, #260D14, #982040 80%, #E5B869 100%)"
                              : "#FFF0F3",
                          borderTop: i === 5 ? "2px solid #E5B869" : "2px solid #FECDD6",
                        }}
                      />
                      <span className="text-[9px] font-medium text-[#64748B]">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
