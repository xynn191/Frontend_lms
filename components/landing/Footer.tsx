import Link from "next/link";
import { ArrowRight, Mail, Sparkles } from "lucide-react";

export function CtaSection() {
  return (
    <section id="kontak" className="relative overflow-hidden bg-gradient-to-tr from-[#260D14] via-[#28191D] to-[#3D1421] dark:from-[#14070A] dark:via-[#1D080E] dark:to-[#2B0B14] py-24 text-white">
      {/* Background Glow Accents */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 h-80 w-80 rounded-full bg-[#982040]/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-[#E5B869]/15 blur-3xl" />
      </div>

      <div className="container relative z-10 mx-auto max-w-4xl px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B869]/40 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white mb-6 backdrop-blur-md ring-1 ring-[#E5B869]/25">
          <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
          <span>Transformasi Digital Sekolah Anda Dimulai Hari Ini</span>
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl leading-tight font-display">
          Siap Meningkatkan Kualitas Ekosistem Akademik Sekolah?
        </h2>

        <p className="mt-5 text-base sm:text-lg text-slate-200/90 max-w-2xl mx-auto leading-relaxed">
          Tingkatkan efisiensi kerja guru, pantau capaian siswa secara transparan, dan kelola
          seluruh operasional pembelajaran dalam satu sistem modern.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="?login=true"
            scroll={false}
            className="inline-flex h-13 w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#982040] to-[#B0284D] px-8 text-base font-bold text-white shadow-xl shadow-[#982040]/30 ring-1 ring-[#E5B869]/30 hover:ring-[#E5B869] transition-all hover:from-[#801B36] hover:to-[#982040] hover:scale-[1.02] cursor-pointer"
          >
            <span>Masuk ke Portal Sekolah</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
          <a
            href="mailto:support@veyora.id"
            className="inline-flex h-13 w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-8 text-base font-bold text-white shadow-sm backdrop-blur-md transition-all hover:bg-white/20 cursor-pointer"
          >
            <Mail className="h-4 w-4 text-[#E5B869]" />
            <span>Hubungi Tim Support</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[#E8E2E4] dark:border-white/10 bg-white dark:bg-[#0A0306] py-8 transition-colors duration-300">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 md:px-8 text-center">
        <p className="text-xs sm:text-sm font-medium text-[#574A4F] dark:text-[#9C8E93]">
          © {new Date().getFullYear()} Veyora LMS Platform. Seluruh hak cipta dilindungi undang-undang.
        </p>
      </div>
    </footer>
  );
}
