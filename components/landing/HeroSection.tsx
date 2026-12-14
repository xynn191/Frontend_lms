"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, PlayCircle, Sparkles, TrendingUp, Users, Award, ShieldCheck } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { motion } from "motion/react";

gsap.registerPlugin(useGSAP);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-hero-stagger]", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "all",
      });

      gsap.utils.toArray<HTMLElement>("[data-kpi-counter]").forEach((el) => {
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || "";
        const decimals = Number(el.dataset.decimals || 0);
        const useGrouping = el.dataset.grouping === "true";
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 1.4,
          delay: 0.35,
          ease: "power2.out",
          onUpdate: () => {
            const formatted =
              decimals > 0
                ? obj.val.toFixed(decimals)
                : useGrouping
                ? Math.round(obj.val).toLocaleString("id-ID")
                : String(Math.round(obj.val));
            el.textContent = `${formatted}${suffix}`;
          },
        });
      });
    },
    { scope: sectionRef }
  );

  const stats = [
    { value: "500+", target: 500, suffix: "+", decimals: 0, grouping: false, label: "Sekolah Terdaftar", icon: Award, isGold: true },
    { value: "45.000+", target: 45000, suffix: "+", decimals: 0, grouping: true, label: "Siswa & Guru Aktif", icon: Users, isGold: false },
    { value: "5 Role", target: 5, suffix: " Role", decimals: 0, grouping: false, label: "RBAC Terintegrasi", icon: ShieldCheck, isGold: false },
    { value: "99.9%", target: 99.9, suffix: "%", decimals: 1, grouping: false, label: "Uptime Sistem", icon: TrendingUp, isGold: false },
  ];

  return (
    <section ref={sectionRef} id="tentang" className="relative overflow-hidden bg-gradient-to-b from-[#FAF7F8] via-white to-[#FAF7F8] dark:from-transparent dark:via-transparent dark:to-transparent dark:bg-none dark:bg-transparent pt-16 pb-28 md:pt-24 md:pb-36 transition-colors duration-300">
      {/* Background Decorative Mesh & Glows (Adaptive to Light & Dark) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 h-[34rem] w-[34rem] rounded-full bg-[#982040]/10 dark:bg-[#982040]/20 blur-3xl opacity-75 transition-all duration-300" />
        <div className="absolute top-1/4 right-0 h-[36rem] w-[36rem] -translate-y-1/2 translate-x-1/3 rounded-full bg-[#260D14]/8 dark:bg-[#3D1421]/30 blur-3xl transition-all duration-300" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-[#E5B869]/10 blur-3xl transition-all duration-300" />
        <div className="absolute bottom-10 left-1/3 h-72 w-72 rounded-full bg-[#FECDD6]/25 dark:bg-[#982040]/15 blur-2xl transition-all duration-300" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 md:px-8 text-center">
        {/* Pill Badge with Gold Accent */}
        <div data-hero-stagger className="inline-flex items-center gap-2 rounded-full border border-[#E5B869]/40 bg-gradient-to-r from-white via-[#FFFDF9] to-[#FFF5F7] dark:from-transparent dark:via-transparent dark:to-transparent dark:bg-none dark:bg-white/5 dark:backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-[#260D14] dark:text-white mb-8 shadow-xs ring-1 ring-[#E5B869]/25">
          <Sparkles className="h-3.5 w-3.5 text-[#C59B27] dark:text-[#E5B869]" />
          <span className="font-extrabold text-[#982040] dark:text-[#FFA5B5]">Veyora 2.0</span>
          <span className="text-[#574A4F] dark:text-[var(--text-secondary)] font-medium hidden sm:inline">— Platform LMS Unggulan untuk Sekolah</span>
          <span className="rounded-full bg-[#FDF6E9] dark:bg-[#E5B869]/20 border border-[#E5B869]/40 px-2 py-0.5 text-[10px] font-bold text-[#A8791E] dark:text-[#F3CA7E] uppercase tracking-wider ml-1">
            Gold Edition
          </span>
        </div>

        {/* Hero Title */}
        <h1 data-hero-stagger className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-[#260D14] dark:text-white sm:text-5xl md:text-6xl lg:text-7xl leading-[1.1] font-display">
          Sistem Manajemen Pembelajaran{" "}
          <span className="bg-gradient-to-r from-[#C59B27] via-[#982040] to-[#260D14] dark:from-[#FFFFFF] dark:via-[#F5E6CC] dark:to-[#FFA5B5] bg-clip-text text-transparent block sm:inline mt-1 sm:mt-0 font-black">
            Terpadu & Cerdas
          </span>
        </h1>

        {/* Subtitle */}
        <p data-hero-stagger className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#574A4F] dark:text-[var(--text-secondary)]">
          Kelola master data akademik, materi interaktif, tugas, dan ujian dalam satu ekosistem
          terpusat dengan Role-Based Access Control yang aman, presisi, dan elegan.
        </p>

        {/* CTA Actions */}
        <div data-hero-stagger className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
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
            className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-xl border border-[#E8E2E4] dark:border-white/15 bg-white/85 dark:bg-white/5 px-8 text-base font-semibold text-[#260D14] dark:text-white shadow-xs backdrop-blur-sm transition-all hover:bg-white hover:border-[#982040] hover:text-[#982040] dark:hover:text-[#FFA5B5]"
          >
            <PlayCircle className="mr-2 h-5 w-5 text-[#982040] dark:text-[#E5B869]" />
            <span>Lihat Fitur Utama</span>
          </Link>
        </div>

        {/* Stats Counter Bar with Luxury Gold Highlight */}
        <div data-hero-stagger className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className={`flex items-center gap-3.5 rounded-2xl p-4 text-left transition-all ${
                  s.isGold
                    ? "card-gold-glass ring-1 ring-[#E5B869]/30"
                    : "border border-[#E8E2E4] dark:border-white/10 bg-white/90 dark:bg-[rgba(26,9,14,0.55)] backdrop-blur-md shadow-xs hover:border-[#982040]/40 dark:hover:border-white/25"
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.isGold
                    ? "bg-[#FDF6E9] dark:bg-[#E5B869]/20 text-[#C59B27] dark:text-[#F3CA7E] border border-[#E5B869]/40 shadow-xs"
                    : "bg-[#FFF0F3] dark:bg-[#982040]/25 text-[#982040] dark:text-[#FF8DA1] border border-[#FECDD6] dark:border-[#982040]/40"
                    }`}
                >
                  <Icon className="h-5 w-5 stroke-[2]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p
                      data-kpi-counter
                      data-target={s.target}
                      data-suffix={s.suffix}
                      data-decimals={s.decimals}
                      data-grouping={s.grouping}
                      className="text-xl sm:text-2xl font-black text-[#260D14] dark:text-white leading-tight kpi-number tracking-tight"
                    >
                      {s.value}
                    </p>
                    {s.isGold && (
                      <span className="text-[10px] font-bold text-[#A8791E] dark:text-[#F3CA7E] bg-[#FDF6E9] dark:bg-[#E5B869]/20 px-1.5 py-0.2 rounded-sm border border-[#E5B869]/40">
                        Top
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#574A4F] dark:text-[var(--text-muted)] mt-0.5">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dashboard Preview Mockup */}
      <motion.div
        initial={{ y: 20, scale: 0.99 }}
        whileInView={{ y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="container relative z-10 mx-auto max-w-6xl px-4 sm:px-6 mt-16 md:mt-24"
      >
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-[#18080C]/70 p-2 sm:p-3 shadow-xl shadow-rose-950/5 dark:shadow-2xl backdrop-blur-2xl">
          {/* Mock Browser Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0] dark:border-white/10 bg-[#FAF7F8] dark:bg-[#0A0306] rounded-t-xl">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500 inline-block shadow-xs" />
              <span className="h-3 w-3 rounded-full bg-amber-400 inline-block shadow-xs" />
              <span className="h-3 w-3 rounded-full bg-emerald-400 inline-block shadow-xs" />
            </div>
            <div className="rounded-lg bg-white dark:bg-white/5 border border-[#E2E8F0] dark:border-white/10 px-4 py-1 text-[11px] font-medium text-[#64748B] dark:text-[var(--text-muted)] shadow-xs">
              https://veyora.sch.id/dashboard/admin
            </div>
            <div className="w-12" />
          </div>

          {/* Mock LMS Screen */}
          <div className="rounded-b-xl border border-[#E2E8F0] dark:border-white/10 bg-slate-50/70 dark:bg-[#0A0306] overflow-hidden flex min-h-[380px] md:h-[480px]">
            {/* Mock Sidebar (Deep Wine Noir in both themes) */}
            <div className="hidden w-56 flex-col border-r border-[#3D1421] dark:border-white/10 bg-[#260D14] p-4 text-white sm:flex justify-between">
              <div>
                <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                  <div className="h-7 w-7 rounded-lg bg-[#982040] flex items-center justify-center font-bold text-xs text-white ring-1 ring-[#E5B869]/40">
                    V
                  </div>
                  <div>
                    <span className="font-bold text-sm tracking-tight text-white block">Veyora</span>
                    <span className="text-[9px] text-[#E5B869] uppercase tracking-widest block font-semibold">Admin Console</span>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center gap-2.5 rounded-lg bg-gradient-to-r from-[#982040] to-[#B0284D] px-3 py-2 text-xs font-semibold shadow-xs text-white">
                    <span className="h-2 w-2 rounded-full bg-white shadow-xs" />
                    <span>Dashboard</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-100/70 hover:bg-white/5 hover:text-white">
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span>Master Data Siswa</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-100/70 hover:bg-white/5 hover:text-white">
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span>Mata Pelajaran</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-100/70 hover:bg-white/5 hover:text-white">
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span>Laporan Nilai</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white/5 p-2.5 border border-white/10">
                <span className="text-[10px] text-rose-200/60 block font-medium">Semester Ganjil</span>
                <span className="text-xs font-bold text-white block">T.A 2026/2027</span>
              </div>
            </div>

            {/* Mock Dashboard Content */}
            <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden bg-slate-50/70 dark:bg-[#120509]/60">
              {/* Mock Header Topbar */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E2E8F0] dark:border-white/10">
                <div>
                  <h3 className="font-extrabold text-base text-[#260D14] dark:text-white font-display">Ringkasan Eksekutif</h3>
                  <p className="text-[11px] text-[#574A4F] dark:text-[#E2D9DC]/70">Monitoring aktivitas sekolah secara real-time</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-success text-[10px]">● Server Online</span>
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-[#982040] to-[#E5B869] text-white flex items-center justify-center font-bold text-xs ring-1 ring-white/20">
                    AD
                  </div>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="rounded-xl bg-gradient-to-tr from-[#982040] to-[#801B36] p-3 text-white shadow-xs">
                  <span className="text-[10px] uppercase font-bold text-white/80 block">Total Siswa</span>
                  <span className="text-xl font-extrabold block mt-0.5">1,248</span>
                  <span className="text-[9px] text-emerald-300 font-semibold">↑ 12% bulan ini</span>
                </div>
                <div className="rounded-xl bg-gradient-to-tr from-[#260D14] to-[#28191D] p-3 text-white shadow-xs">
                  <span className="text-[10px] uppercase font-bold text-white/80 block">Total Guru</span>
                  <span className="text-xl font-extrabold block mt-0.5">86</span>
                  <span className="text-[9px] text-[#F3CA7E] font-semibold">100% Mengajar</span>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-white/5 p-3 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] dark:text-rose-200/70 block">Rombel Kelas</span>
                  <span className="text-xl font-extrabold text-[#260D14] dark:text-white block mt-0.5">36</span>
                  <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">Semua Aktif</span>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-white/5 p-3 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] dark:text-rose-200/70 block">Mata Pelajaran</span>
                  <span className="text-xl font-extrabold text-[#260D14] dark:text-white block mt-0.5">48</span>
                  <span className="text-[9px] text-[#982040] dark:text-rose-300 font-semibold">Merdeka</span>
                </div>
              </div>

              {/* Chart Mockup with real SVG */}
              <div className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-white/5 p-4 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#0F172A] dark:text-white">Aktivitas Pembelajaran Bulanan</span>
                  <span className="text-[10px] font-semibold text-[#982040] dark:text-[#FFA5B5] bg-[#FFF0F3] dark:bg-[#982040]/30 px-2 py-0.5 rounded-full border border-[#FECDD6] dark:border-[#982040]/40">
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
                        className={`w-full max-w-[32px] rounded-t-md transition-all duration-300 ${i === 5
                          ? "bg-gradient-to-t from-[#260D14] via-[#982040] to-[#E5B869] border-t-2 border-[#E5B869] shadow-sm shadow-[#E5B869]/30"
                          : "bg-[#FFF0F3] dark:bg-gradient-to-t dark:from-[rgba(152,32,64,0.3)] dark:to-[rgba(229,184,105,0.4)] border-t-2 border-[#FECDD6] dark:border-white/20"
                          }`}
                        style={{
                          height: `${bar.val}%`,
                        }}
                      />
                      <span className="text-[9px] font-medium text-[#64748B] dark:text-[#E2D9DC]/60">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
