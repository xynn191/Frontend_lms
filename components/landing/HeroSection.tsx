import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#F8FAFC] pt-24 pb-32">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#EEF4FF] blur-3xl opacity-50" />
        <div className="absolute top-1/2 right-0 h-[30rem] w-[30rem] -translate-y-1/2 translate-x-1/3 rounded-full bg-[#004CCD]/5 blur-3xl" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 md:px-8 text-center">
        <div className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-sm font-medium text-[#004CCD] mb-8 shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-[#004CCD] mr-2"></span>
          Platform LMS Modern untuk Sekolah
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl md:text-6xl lg:text-7xl">
          Sistem Manajemen Pembelajaran <span className="text-[#004CCD]">Terpadu</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#475569]">
          Satu platform untuk semua kebutuhan akademik. Kelola data sekolah, jalankan pembelajaran interaktif, dan pantau perkembangan siswa secara real-time.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="?login=true"
            scroll={false}
            className="inline-flex h-12 items-center justify-center rounded-md bg-[#004CCD] px-8 text-base font-medium text-white shadow-sm transition-colors hover:bg-[#003AA3] focus:outline-none focus:ring-2 focus:ring-[#004CCD] focus:ring-offset-2 w-full sm:w-auto"
          >
            Mulai Sekarang
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          <Link
            href="#fitur"
            className="inline-flex h-12 items-center justify-center rounded-md border border-[#E2E8F0] bg-white px-8 text-base font-medium text-[#0F172A] shadow-sm transition-colors hover:bg-[#F8FAFC] hover:text-[#004CCD] focus:outline-none focus:ring-2 focus:ring-[#E2E8F0] focus:ring-offset-2 w-full sm:w-auto"
          >
            <PlayCircle className="mr-2 h-5 w-5 text-[#004CCD]" />
            Pelajari Fitur
          </Link>
        </div>
      </div>

      {/* Dashboard Preview Mockup */}
      <div className="container relative z-10 mx-auto max-w-5xl px-4 mt-20">
        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-2xl p-2 md:p-4">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden flex h-[300px] md:h-[500px]">
            {/* Mock Sidebar */}
            <div className="w-16 md:w-64 border-r border-[#E2E8F0] bg-white hidden sm:flex flex-col">
              <div className="h-14 border-b border-[#E2E8F0] flex items-center px-4 font-bold text-[#0F172A]">EduLMS</div>
              <div className="p-4 space-y-4">
                <div className="h-8 rounded bg-[#EEF4FF] border border-[#004CCD]/20 flex items-center px-3">
                  <div className="h-4 w-4 rounded bg-[#004CCD]"></div>
                  <div className="hidden md:block h-3 w-20 bg-[#004CCD] ml-3 rounded"></div>
                </div>
                <div className="h-8 rounded bg-white hover:bg-[#F8FAFC] flex items-center px-3">
                  <div className="h-4 w-4 rounded bg-[#475569]"></div>
                  <div className="hidden md:block h-3 w-24 bg-[#E2E8F0] ml-3 rounded"></div>
                </div>
                <div className="h-8 rounded bg-white hover:bg-[#F8FAFC] flex items-center px-3">
                  <div className="h-4 w-4 rounded bg-[#475569]"></div>
                  <div className="hidden md:block h-3 w-16 bg-[#E2E8F0] ml-3 rounded"></div>
                </div>
              </div>
            </div>
            {/* Mock Content */}
            <div className="flex-1 flex flex-col">
              <div className="h-14 border-b border-[#E2E8F0] bg-white flex items-center px-6 justify-between">
                <div className="h-4 w-32 bg-[#E2E8F0] rounded"></div>
                <div className="h-8 w-8 rounded-full bg-[#EEF4FF]"></div>
              </div>
              <div className="p-6 md:p-8 flex-1">
                <div className="h-6 w-48 bg-[#0F172A] rounded mb-8"></div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 rounded-lg border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between">
                      <div className="h-4 w-16 bg-[#E2E8F0] rounded"></div>
                      <div className="h-8 w-12 bg-[#0F172A] rounded"></div>
                    </div>
                  ))}
                </div>
                <div className="h-48 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center">
                  <div className="h-32 w-full max-w-sm border-b-2 border-l-2 border-[#E2E8F0] relative">
                    {/* Fake chart line */}
                    <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                      <path d="M0,100 L20,60 L40,80 L60,30 L80,50 L100,10" fill="none" stroke="#004CCD" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

