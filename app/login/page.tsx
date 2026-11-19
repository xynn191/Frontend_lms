import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Award, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  const highlights = [
    "Akses terpusat 5 Peran (Admin, Guru, Siswa, Kurikulum, Kepsek)",
    "Manajemen materi, tugas, dan ujian terintegrasi",
    "Transparansi rekapitulasi nilai dan pengawasan akademik",
  ];

  return (
    <main className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC]">
      {/* LEFT PANEL: Deep Wine Brand Showcase (Desktop) */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#260D14] via-[#28191D] to-[#3D1421] p-8 sm:p-12 lg:p-16 text-white lg:w-1/2 xl:w-5/12 flex flex-col justify-between shrink-0">
        {/* Decorative Glow Mesh */}
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#982040]/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#E5B869]/15 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/3 h-64 w-64 rounded-full bg-[#982040]/15 blur-2xl pointer-events-none" />

        {/* Top: Back Link & Brand Logo */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-rose-200/80 hover:text-white transition-colors mb-8 group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-2 shadow-inner">
              <Image
                src="/logo.png"
                alt="Veyora Logo"
                width={40}
                height={40}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-tight text-white">Veyora</span>
                <span className="rounded-full bg-gradient-to-r from-[#FDF8EE] to-[#FFF5E6] px-2.5 py-0.5 text-[10px] font-black text-[#A8791E] border border-[#E5B869]/50 shadow-2xs">
                  ★ 2.0 Gold Edition
                </span>
              </div>
              <p className="text-xs text-rose-200/80 font-semibold tracking-wide">Smart Learning Hub</p>
            </div>
          </div>
        </div>

        {/* Center: Educational Value Pitch */}
        <div className="relative z-10 my-10 lg:my-0 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-rose-200 border border-[#E5B869]/30 backdrop-blur-sm ring-1 ring-[#E5B869]/20">
            <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
            <span>Ekosistem Akademik Sekolah Terpadu</span>
          </div>

          <h1 className="text-2xl sm:text-3xl xl:text-4xl font-extrabold tracking-tight leading-snug text-white">
            Transformasi Digital Pembelajaran yang Aman, Tertib, dan Cerdas.
          </h1>

          <div className="space-y-3 pt-2">
            {highlights.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-rose-100/90 font-medium">
                <CheckCircle2 className="h-4 w-4 text-[#E5B869] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* Social Proof Mini Card */}
          <div className="rounded-2xl border border-[#E5B869]/25 bg-white/10 p-4 backdrop-blur-md shadow-lg ring-1 ring-[#E5B869]/15">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Role-Based Access Control</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#E5B869]">
                <Award className="h-3.5 w-3.5" />
                <span>99.9% Uptime</span>
              </div>
            </div>
            <p className="mt-1.5 text-[11px] text-rose-200/80 leading-relaxed">
              Setiap pengguna hanya mengakses data dan fitur yang relevan dengan tugas akademiknya.
            </p>
          </div>
        </div>

        {/* Bottom Footer Note */}
        <div className="relative z-10 text-xs text-rose-200/60 pt-6 border-t border-white/10 flex items-center justify-between">
          <span>&copy; {new Date().getFullYear()} Veyora Learning Hub</span>
          <span className="text-[#E5B869] font-medium">Versi Produksi</span>
        </div>
      </div>

      {/* RIGHT PANEL: Clean Login Form Container */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 lg:p-16 relative">
        <div className="w-full max-w-md">
          {/* Mobile Back Link (Visible only on mobile) */}
          <div className="lg:hidden mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#982040]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>

          {/* Login Card */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-10 shadow-xl shadow-slate-200/50">
            <LoginForm />
          </div>

          {/* Bottom Help Text */}
          <p className="mt-8 text-center text-xs text-[#64748B]">
            Bukan bagian dari sekolah ini?{" "}
            <Link
              href="/#kontak"
              className="font-bold text-[#982040] hover:text-[#801B36] transition-colors"
            >
              Hubungi Administrator
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
