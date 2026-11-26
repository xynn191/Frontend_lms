"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { NotificationPopover } from "./NotificationPopover";
import { CommandPalette } from "./CommandPalette";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { type Role } from "@/lib/auth";

interface TopbarProps {
  onOpenSidebar: () => void;
  roleName: string;
  email: string;
}

export function Topbar({ onOpenSidebar, roleName, email }: TopbarProps) {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Keyboard shortcut listener for Command Palette (⌘K or Ctrl+K)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Generate readable breadcrumbs from path
  const pathSegments = pathname
    .split("/")
    .filter(Boolean)
    .map((seg) => decodeURIComponent(seg));

  // Inisial avatar from email
  const initial = email ? email.charAt(0).toUpperCase() : "U";
  const normalizedRole = (roleName?.replace("-", "_") || "siswa") as Role;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 backdrop-blur-2xl md:px-8 transition-colors">
        {/* Left: Mobile trigger & Breadcrumbs */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="rounded-xl p-2 text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 lg:hidden focus:outline-none transition-colors cursor-pointer"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Dynamic Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]"
          >
            <Link
              href={`/dashboard/${roleName.replace("_", "-")}`}
              className="flex items-center gap-1 text-[#982040] dark:text-[#FFA5B5] font-bold hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
              <span className="capitalize">{roleName.replace("-", " ")}</span>
            </Link>

            {pathSegments.slice(2).map((seg, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span className="capitalize font-semibold text-[var(--text-primary)]">
                  {seg.replace(/-/g, " ")}
                </span>
              </div>
            ))}
          </nav>
        </div>

        {/* Right: Search, ThemeToggle, Notification & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Interactive Search Bar -> opens Command Palette */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="hidden md:flex relative items-center w-52 lg:w-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] pl-10 pr-12 py-2 text-left text-xs font-medium text-[var(--text-muted)] hover:border-[var(--border-hover)] focus:outline-none transition-all cursor-pointer group"
          >
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors">
              <Search className="h-4 w-4" />
            </div>
            <span>Cari menu, materi, kelas...</span>
            <kbd className="absolute right-2.5 hidden sm:inline-flex items-center rounded border border-[#E5B869]/40 bg-[#E5B869]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#E5B869] shadow-xs pointer-events-none">
              ⌘K
            </kbd>
          </button>

          {/* Mobile Search Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Cari Cepat"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* Notification Center Popover: Hanya untuk Guru & Siswa */}
          {(normalizedRole === "guru" || normalizedRole === "siswa") && (
            <NotificationPopover role={normalizedRole} />
          )}

          {/* User Profile Pill */}
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 shadow-xs transition-all hover:border-[#E5B869]/50">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-[#982040] to-[#E5B869] text-xs font-bold text-white shadow-xs ring-1 ring-[#E5B869]/40">
              {initial}
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="max-w-[140px] truncate text-xs font-bold text-[var(--text-primary)] leading-tight">
                {email}
              </span>
              {roleName === "admin" || roleName === "kepala-sekolah" || roleName === "kepala_sekolah" || roleName === "superadmin" ? (
                <span className="text-[10px] font-bold text-[#D4A355] dark:text-[#F3CA7E] uppercase tracking-wider mt-0.5 inline-flex items-center gap-1">
                  <span>★</span> {roleName.replace("-", " ")}
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-[#982040] dark:text-rose-300 uppercase tracking-wider mt-0.5">
                  {roleName.replace("-", " ")}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Global Command Palette Modal */}
      <CommandPalette
        role={normalizedRole}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
