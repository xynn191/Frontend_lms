"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
          <Link href="/" className="brand-container" onClick={() => setIsMobileMenuOpen(false)}>
            <Image src="/logo.png" alt="Veyora Logo" width={32} height={32} className="h-8 w-8 rounded-lg object-contain" priority />
            <span className="brand-text text-[#00264F]">Veyora</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#475569]">
          <Link href="#tentang" className="hover:text-[#006ADB] transition-colors">Tentang LMS</Link>
          <Link href="#fitur" className="hover:text-[#006ADB] transition-colors">Fitur</Link>
          <Link href="#faq" className="hover:text-[#006ADB] transition-colors">FAQ</Link>
          <Link href="#kontak" className="hover:text-[#006ADB] transition-colors">Kontak</Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="?login=true"
            scroll={false}
            onClick={() => setIsMobileMenuOpen(false)}
            className="btn btn-primary hidden h-10 px-6 md:inline-flex"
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
            <Link href="#tentang" onClick={toggleMobileMenu} className="hover:text-[#006ADB] p-2 hover:bg-[#F8FAFC] rounded-md">Tentang LMS</Link>
            <Link href="#fitur" onClick={toggleMobileMenu} className="hover:text-[#006ADB] p-2 hover:bg-[#F8FAFC] rounded-md">Fitur</Link>
            <Link href="#faq" onClick={toggleMobileMenu} className="hover:text-[#006ADB] p-2 hover:bg-[#F8FAFC] rounded-md">FAQ</Link>
            <Link href="#kontak" onClick={toggleMobileMenu} className="hover:text-[#006ADB] p-2 hover:bg-[#F8FAFC] rounded-md">Kontak</Link>
          </nav>
          <div className="pt-4 border-t border-[#E2E8F0]">
            <Link
              href="?login=true"
              scroll={false}
              onClick={toggleMobileMenu}
              className="flex h-12 w-full items-center justify-center rounded-md bg-[#006ADB] px-6 text-base font-medium text-white transition-colors hover:bg-[#0058B6]"
            >
              Masuk ke Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
