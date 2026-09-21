"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#004CCD] text-white font-bold">
              E
            </div>
            <span className="text-xl font-bold tracking-tight text-[#0F172A]">EduLMS</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#475569]">
          <Link href="#tentang" className="hover:text-[#004CCD] transition-colors">Tentang LMS</Link>
          <Link href="#fitur" className="hover:text-[#004CCD] transition-colors">Fitur</Link>
          <Link href="#faq" className="hover:text-[#004CCD] transition-colors">FAQ</Link>
          <Link href="#kontak" className="hover:text-[#004CCD] transition-colors">Kontak</Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="?login=true"
            scroll={false}
            onClick={() => setIsMobileMenuOpen(false)}
            className="hidden md:inline-flex h-10 items-center justify-center rounded-md bg-[#004CCD] px-6 text-sm font-medium text-white transition-colors hover:bg-[#003AA3] focus:outline-none focus:ring-2 focus:ring-[#004CCD] focus:ring-offset-2"
          >
            Masuk
          </Link>
          <button
            className="md:hidden p-2 text-[#0F172A] hover:bg-[#F8FAFC] rounded-md transition-colors"
            onClick={toggleMobileMenu}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            <span className="sr-only">Toggle Menu</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 shadow-lg absolute w-full flex flex-col gap-4">
          <nav className="flex flex-col gap-4 text-base font-medium text-[#475569]">
            <Link href="#tentang" onClick={toggleMobileMenu} className="hover:text-[#004CCD] p-2 hover:bg-[#F8FAFC] rounded-md">Tentang LMS</Link>
            <Link href="#fitur" onClick={toggleMobileMenu} className="hover:text-[#004CCD] p-2 hover:bg-[#F8FAFC] rounded-md">Fitur</Link>
            <Link href="#faq" onClick={toggleMobileMenu} className="hover:text-[#004CCD] p-2 hover:bg-[#F8FAFC] rounded-md">FAQ</Link>
            <Link href="#kontak" onClick={toggleMobileMenu} className="hover:text-[#004CCD] p-2 hover:bg-[#F8FAFC] rounded-md">Kontak</Link>
          </nav>
          <div className="pt-4 border-t border-[#E2E8F0]">
            <Link
              href="?login=true"
              scroll={false}
              onClick={toggleMobileMenu}
              className="flex h-12 w-full items-center justify-center rounded-md bg-[#004CCD] px-6 text-base font-medium text-white transition-colors hover:bg-[#003AA3]"
            >
              Masuk ke Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

