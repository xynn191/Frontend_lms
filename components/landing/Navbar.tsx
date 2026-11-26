"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, X, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header className="sticky top-0 z-50 w-full pt-3 px-3 sm:px-6 transition-all">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:px-8 rounded-2xl glass-panel">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 transition-transform hover:scale-[1.02]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#982040] to-[#E5B869]/50 p-1 shadow-md ring-1 ring-[#E5B869]/40">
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
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black tracking-tight text-[var(--text-primary)] leading-none font-display">
                Veyora
              </span>
              <span className="hidden sm:inline-block rounded-xs bg-[#E5B869]/20 px-1.5 py-0.2 text-[9px] font-bold text-[#E5B869] border border-[#E5B869]/30">
                2.0
              </span>
            </div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-rose-500/90 dark:text-rose-300/80 mt-0.5">
              LMS Platform
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[var(--text-secondary)]">
          <Link
            href="#tentang"
            className="hover:text-[#982040] dark:hover:text-[#E5B869] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] dark:after:bg-[#E5B869] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Tentang LMS
          </Link>
          <Link
            href="#fitur"
            className="hover:text-[#982040] dark:hover:text-[#E5B869] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] dark:after:bg-[#E5B869] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Fitur Unggulan
          </Link>
          <Link
            href="#faq"
            className="hover:text-[#982040] dark:hover:text-[#E5B869] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] dark:after:bg-[#E5B869] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            FAQ
          </Link>
          <Link
            href="#kontak"
            className="hover:text-[#982040] dark:hover:text-[#E5B869] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-[#982040] dark:after:bg-[#E5B869] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Kontak
          </Link>
        </nav>

        {/* CTA & Theme Switcher */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />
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
            className="md:hidden p-2 text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
            onClick={toggleMobileMenu}
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden mt-2 mx-auto max-w-7xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] backdrop-blur-2xl px-6 py-6 shadow-2xl flex flex-col gap-4 animate-fade-in">
          <nav className="flex flex-col gap-2 text-sm font-semibold text-[var(--text-secondary)]">
            <Link
              href="#tentang"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] dark:hover:text-white p-2.5 hover:bg-[#FFF0F3] dark:hover:bg-white/5 rounded-xl transition-colors"
            >
              Tentang LMS
            </Link>
            <Link
              href="#fitur"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] dark:hover:text-white p-2.5 hover:bg-[#FFF0F3] dark:hover:bg-white/5 rounded-xl transition-colors"
            >
              Fitur Unggulan
            </Link>
            <Link
              href="#faq"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] dark:hover:text-white p-2.5 hover:bg-[#FFF0F3] dark:hover:bg-white/5 rounded-xl transition-colors"
            >
              FAQ
            </Link>
            <Link
              href="#kontak"
              onClick={toggleMobileMenu}
              className="hover:text-[#982040] dark:hover:text-white p-2.5 hover:bg-[#FFF0F3] dark:hover:bg-white/5 rounded-xl transition-colors"
            >
              Kontak
            </Link>
          </nav>
          <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-3">
            <div className="flex items-center justify-between px-2.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Pilihan Tampilan</span>
              <ThemeToggle showLabel />
            </div>
            <Link
              href="?login=true"
              scroll={false}
              onClick={toggleMobileMenu}
              className="flex w-full items-center justify-center gap-2 rounded-xl glass-btn-primary py-3 text-sm font-bold text-white shadow-md transition-all ring-1 ring-[#E5B869]/30"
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
