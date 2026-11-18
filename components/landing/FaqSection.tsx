"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FaqSection() {
  const faqs = [
    {
      q: "Siapa saja yang bisa mengakses Veyora?",
      a: "Veyora memiliki 5 role utama: Admin (mengelola sistem), Guru (mengelola pembelajaran), Siswa (mengikuti pembelajaran), Kurikulum (monitoring akademik), dan Kepala Sekolah (monitoring eksekutif)."
    },
    {
      q: "Apakah siswa bisa melihat nilai akhir mereka sendiri?",
      a: "Berdasarkan kebijakan sistem, Siswa TIDAK memiliki akses ke menu Nilai. Nilai siswa hanya dapat dipantau dan dikelola oleh Guru, Kurikulum, dan Kepala Sekolah untuk menjaga fokus dan integritas proses belajar."
    },
    {
      q: "Format soal seperti apa yang didukung untuk Assessment?",
      a: "Saat ini sistem mendukung format soal Multiple Choice (Pilihan Ganda) yang akan otomatis dinilai (auto-scoring) oleh sistem begitu siswa selesai mengerjakan."
    },
    {
      q: "Apakah sistem ini ramah untuk perangkat mobile?",
      a: "Ya! Walaupun Veyora dirancang dengan pendekatan Desktop-First (1440px) untuk kenyamanan pengelolaan data yang kompleks, antarmukanya tetap responsif dan bisa diakses dengan baik melalui Tablet dan Mobile."
    }
  ];

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-[#F8FAFC]">
      <div className="container mx-auto max-w-4xl px-4 md:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Pertanyaan Umum
          </h2>
          <p className="mt-4 text-lg text-[#475569]">
            Pelajari lebih lanjut tentang cara kerja Veyora.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-xl border transition-colors ${isOpen ? 'border-[#006ADB] bg-white shadow-md' : 'border-[#E2E8F0] bg-white'}`}
              >
                <button
                  className="flex w-full items-center justify-between px-6 py-5 text-left focus:outline-none"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span className={`font-semibold text-lg ${isOpen ? 'text-[#006ADB]' : 'text-[#0F172A]'}`}>
                    {faq.q}
                  </span>
                  <ChevronDown className={`h-5 w-5 text-[#475569] transition-transform ${isOpen ? 'rotate-180 text-[#006ADB]' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-[#475569] leading-relaxed">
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

