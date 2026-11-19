"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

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
    <section id="faq" className="py-24 bg-[#F8FAFC] relative">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F3] px-3.5 py-1 text-xs font-semibold text-[#982040] mb-4">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Pusat Informasi</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#260D14] sm:text-4xl md:text-5xl">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#475569]">
            Temukan jawaban cepat seputar fitur, hak akses, dan kemudahan penggunaan Veyora.
          </p>
        </div>

        {/* FAQs List */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? "border-[#982040] bg-white shadow-lg shadow-[#982040]/5 ring-1 ring-[#982040]/20"
                    : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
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
                          ? "bg-[#982040] text-white"
                          : "bg-[#F1F5F9] text-[#334155]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`text-base sm:text-lg font-bold transition-colors ${
                        isOpen ? "text-[#982040]" : "text-[#260D14]"
                      }`}
                    >
                      {faq.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[#982040]" : "text-[#94A3B8]"
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-sm sm:text-base text-[#475569] leading-relaxed border-t border-slate-100 animate-fade-in pl-18">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
