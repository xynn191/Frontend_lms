import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white py-8 text-center">
      <p className="text-sm text-[#475569]">
        © 2026 EduLMS. All rights reserved.
      </p>
    </footer>
  );
}

export function CtaSection() {
  return (
    <section className="bg-[#004CCD] py-20 text-center">
      <div className="container mx-auto max-w-4xl px-4">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Siap Meningkatkan Kualitas Manajemen Sekolah?
        </h2>
        <p className="mt-4 text-lg text-[#EEF4FF]/80">
          Gabung bersama ratusan sekolah lainnya yang telah beralih ke sistem LMS terpadu kami.
        </p>
        <div className="mt-10">
          <Link
            href="?login=true"
            scroll={false}
            className="inline-flex h-14 items-center justify-center rounded-md bg-white px-8 text-lg font-semibold text-[#004CCD] shadow-lg transition-transform hover:scale-105 focus:outline-none"
          >
            Masuk ke Portal Sekolah
          </Link>
        </div>
      </div>
    </section>
  );
}

