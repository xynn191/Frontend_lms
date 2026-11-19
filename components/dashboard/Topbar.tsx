"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search, Sparkles } from "lucide-react";
import Link from "next/link";

interface TopbarProps {
  onOpenSidebar: () => void;
  roleName: string;
  email: string;
}

export function Topbar({ onOpenSidebar, roleName, email }: TopbarProps) {
  const pathname = usePathname();

  // Generate readable breadcrumbs from path
  const pathSegments = pathname
    .split("/")
    .filter(Boolean)
    .map((seg) => decodeURIComponent(seg));

  // Inisial avatar from email
  const initial = email ? email.charAt(0).toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white/90 px-4 backdrop-blur-md md:px-8 transition-all">
      {/* Left: Mobile trigger & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="rounded-xl p-2 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] lg:hidden focus:outline-none transition-colors"
          aria-label="Buka menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Dynamic Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[#64748B]"
        >
          <Link
            href={`/dashboard/${roleName.replace("_", "-")}`}
            className="flex items-center gap-1 text-[#982040] font-bold hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E5B869]" />
            <span className="capitalize">{roleName.replace("-", " ")}</span>
          </Link>

          {pathSegments.slice(2).map((seg, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
              <span className="capitalize font-semibold text-[#1F1518]">
                {seg.replace(/-/g, " ")}
              </span>
            </div>
          ))}
        </nav>
      </div>

      {/* Right: Search & Profile */}
      <div className="flex items-center gap-4">
        {/* Modern Search */}
        <div className="hidden md:flex relative group items-center">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#94A3B8] group-focus-within:text-[#982040] transition-colors">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Cari data, materi, kelas..."
            className="block w-64 lg:w-72 rounded-xl border border-[#E8E2E4] bg-[#FAF7F8] pl-10 pr-12 py-2 text-xs font-medium text-[#1F1518] placeholder:text-[#94A3B8] focus:border-[#982040] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#982040]/15 transition-all shadow-xs"
          />
          <kbd className="absolute right-2.5 hidden sm:inline-flex items-center rounded border border-[#E5B869]/30 bg-[#FDF8EE] px-1.5 py-0.5 text-[10px] font-bold text-[#A8791E] shadow-2xs pointer-events-none">
            ⌘K
          </kbd>
        </div>

        {/* User Profile Pill */}
        <div className="flex items-center gap-3 rounded-xl border border-[#E8E2E4] bg-white px-2.5 py-1.5 shadow-2xs transition-all hover:border-[#E5B869]/40 hover:ring-1 hover:ring-[#E5B869]/20">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-[#260D14] to-[#982040] text-xs font-bold text-white shadow-xs ring-1 ring-[#E5B869]/30">
            {initial}
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="max-w-[150px] truncate text-xs font-bold text-[#1F1518] leading-tight">
              {email}
            </span>
            {roleName === "admin" || roleName === "kepala-sekolah" || roleName === "kepala_sekolah" ? (
              <span className="text-[10px] font-bold text-[#A8791E] uppercase tracking-wider mt-0.5 inline-flex items-center gap-1">
                <span>★</span> {roleName.replace("-", " ")}
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-[#982040] uppercase tracking-wider mt-0.5">
                {roleName.replace("-", " ")}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
