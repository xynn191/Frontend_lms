"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export function FaqSection() {
  const faqs = [
    {
      q: "Siapa saja yang dapat memiliki akses akun ke dalam platform Veyora?",
      a: "Veyora mendukung 5 tingkatan peran (RBAC): Administrator (mengelola master akademik & pengguna), Guru (mengatur materi, tugas, dan kuis), Siswa (mengakses pembelajaran & ujian), Tim Kurikulum (monitoring proses akademik), dan Kepala Sekolah (monitoring eksekutif mutu pembelajaran).",
    },
    {
      q: "Mengapa siswa tidak memiliki akses ke menu rekapan nilai?",
      a: "Berdasarkan prinsip rancangan sistem Veyora, siswa difokuskan pada pemahaman materi, pengerjaan tugas, dan penyelesaian ujian tanpa distraksi perbandingan angka. Akses rekapan nilai komprehensif dikhususkan untuk Guru Pengajar, Kurikulum, dan Kepala Sekolah.",
    },
    {
      q: "Format soal dan ujian apa yang didukung untuk Assessment?",
      a: "Veyora mendukung format soal Pilihan Ganda (Multiple Choice) dengan opsi jawaban fleksibel (A sampai E). Sistem dilengkapi penilaian otomatis (auto-grading) instan sehingga guru tidak perlu memeriksa lembar jawaban satu per satu.",
    },
    {
      q: "Apakah master data pengguna dan siswa dapat diimpor langsung via file Excel?",
      a: "Ya! Pada menu manajemen Admin, tersedia fitur 'Template Excel' yang dapat diunduh langsung sesuai format kolom yang valid, dan tombol 'Import Excel' untuk memasukkan ratusan akun siswa maupun guru dalam sekali klik.",
    },
    {
      q: "Apakah platform ini dapat diakses dengan baik melalui perangkat tablet atau smartphone?",
      a: "Tentu. Seluruh dashboard dan antarmuka Veyora dibangun secara responsif dengan pendekatan modern, sehingga siswa maupun guru dapat mengakses materi atau tugas dari perangkat tablet maupun ponsel secara lancar.",
    },
  ];

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-[#F8FAFC] dark:bg-transparent relative transition-colors duration-300">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ y: 14 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F3] dark:bg-white/5 border border-[#FECDD6] dark:border-[#E5B869]/40 px-3.5 py-1 text-xs font-semibold text-[#982040] dark:text-[#FFA5B5] mb-4 shadow-2xs">
            <HelpCircle className="h-3.5 w-3.5 text-[#982040] dark:text-[#E5B869]" />
            <span>Pusat Informasi</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#260D14] dark:text-white sm:text-4xl md:text-5xl font-display">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#574A4F] dark:text-[var(--text-secondary)]">
            Temukan jawaban cepat seputar fitur, hak akses, dan kemudahan penggunaan Veyora.
          </p>
        </motion.div>

        {/* FAQs List */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <motion.div
                key={idx}
                initial={{ y: 12 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.35, delay: idx * 0.06, ease: "easeOut" }}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? "border-[#982040] bg-white dark:bg-[rgba(26,9,14,0.7)] shadow-lg shadow-[#982040]/5 ring-1 ring-[#982040]/20 dark:ring-[#982040]/40"
                    : "border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-[rgba(26,9,14,0.5)] hover:border-[#CBD5E1] dark:hover:border-white/20"
                }`}
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus:outline-none cursor-pointer"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                        isOpen
                          ? "bg-[#982040] text-white shadow-md shadow-[#982040]/40"
                          : "bg-[#F1F5F9] dark:bg-white/5 text-[#334155] dark:text-[var(--text-muted)] border border-[#E2E8F0] dark:border-white/10"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`text-base sm:text-lg font-bold font-display transition-colors ${
                        isOpen ? "text-[#982040] dark:text-[#FFA5B5]" : "text-[#260D14] dark:text-white"
                      }`}
                    >
                      {faq.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[#982040] dark:text-[#E5B869]" : "text-[#94A3B8]"
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pt-2 text-sm sm:text-base text-[#574A4F] dark:text-[var(--text-secondary)] leading-relaxed border-t border-[#F1F5F9] dark:border-white/10 pl-18">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
