"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, X, Sparkles } from "lucide-react";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0]/80 bg-white/85 backdrop-blur-md transition-all">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 transition-transform hover:scale-[1.02]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#260D14] to-[#982040] p-1 shadow-xs">
            <Image
              src="/logo.png"
              alt="Veyora Logo"
              width={32}
              height={32}
              className="h-7 w-7 rounded-lg object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight text-[#260D14] leading-none">
              Veyora
            </span>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-[#982040] mt-0.5">
              LMS Platform
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#475569]">
          <Link
            href="#tentang"
            className="hover:text-[#982040] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Tentang LMS
          </Link>
          <Link
            href="#fitur"
            className="hover:text-[#982040] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Fitur Unggulan
          </Link>
          <Link
            href="#faq"
            className="hover:text-[#982040] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            FAQ
          </Link>
          <Link
            href="#kontak"
            className="hover:text-[#982040] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Kontak
          </Link>
        </nav>

        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <Link
            href="?login=true"
            scroll={false}
            onClick={() => setIsMobileMenuOpen(false)}
            className="hidden md:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#982040] to-[#B0284D] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:shadow-md hover:from-[#801B36] hover:to-[#982040] ring-1 ring-[#E5B869]/30 hover:ring-[#E5B869] transition-all cursor-pointer"
          >
            <span>Masuk ke Portal</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            className="md:hidden p-2 text-[#0F172A] hover:bg-[#F8FAFC] rounded-xl transition-colors cursor-pointer"
            onClick={toggleMobileMenu}
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md px-6 py-6 shadow-xl absolute w-full flex flex-col gap-4 animate-fade-in">
          <nav className="flex flex-col gap-2 text-sm font-semibold text-[#334155]">
            <Link
              href="#tentang"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] p-2.5 hover:bg-[#FFF0F3] rounded-xl transition-colors"
            >
              Tentang LMS
            </Link>
            <Link
              href="#fitur"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] p-2.5 hover:bg-[#FFF0F3] rounded-xl transition-colors"
            >
              Fitur Unggulan
            </Link>
            <Link
              href="#faq"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] p-2.5 hover:bg-[#FFF0F3] rounded-xl transition-colors"
            >
              FAQ
            </Link>
            <Link
              href="#kontak"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] p-2.5 hover:bg-[#FFF0F3] rounded-xl transition-colors"
            >
              Kontak
            </Link>
          </nav>
          <div className="pt-2 border-t border-[#E2E8F0]">
            <Link
              href="?login=true"
              scroll={false}
              onClick={toggleMobileMenu}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#982040] to-[#B0284D] py-3 text-sm font-bold text-white shadow-md hover:shadow-lg transition-all"
            >
              <Sparkles className="h-4 w-4 text-[#E5B869]" />
              <span>Masuk ke Portal Sekolah</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
