"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { getMenusByRole, Role } from "@/lib/menu-config";
import { apiRequest, clearApiCache } from "@/lib/api";
import { LogOut } from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  role: Role;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const menuGroups = getMenusByRole(role);

  const handleLogout = async () => {
    await apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
    clearApiCache();
    onClose();
    router.replace("/");
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-card)] backdrop-blur-2xl transition-all duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center border-b border-[var(--border-subtle)] px-6">
          <Link
            href={`/dashboard/${role.replace("_", "-")}`}
            className="flex items-center gap-3 group transition-transform duration-200 hover:scale-[1.02]"
            onClick={onClose}
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#982040] to-[#E5B869]/50 p-1 ring-1 ring-[#E5B869]/40 shadow-inner">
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
                <span className="text-lg font-bold tracking-tight text-[var(--text-primary)] leading-none font-display">
                  Veyora
                </span>
                <span className="rounded-sm bg-[#E5B869]/20 px-1.5 py-0.2 text-[9px] font-bold text-[#E5B869] border border-[#E5B869]/40">
                  v2.0
                </span>
              </div>
              <span className="text-[10px] font-medium tracking-wider uppercase text-[var(--gold-text)] mt-1">
                Learning Hub
              </span>
            </div>
          </Link>
        </div>

        {/* Scrollable Navigation */}
        <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-3.5 py-6">
          {menuGroups.map((group, idx) => (
            <div key={idx} className="space-y-1.5">
              <h3 className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {group.groupName}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item, i) => {
                  const Icon = item.icon;
                  const isDashboardRoot =
                    item.href === "/dashboard/admin" ||
                    item.href === "/dashboard/superadmin" ||
                    item.href === "/dashboard/guru" ||
                    item.href === "/dashboard/siswa" ||
                    item.href === "/dashboard/kurikulum" ||
                    item.href === "/dashboard/kepala-sekolah";
                  const isActive = isDashboardRoot
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <li key={i}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "glass-btn-primary text-white shadow-md font-semibold"
                            : "text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sidebar-active-indicator"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#E5B869] shadow-[0_0_8px_#E5B869]"
                          />
                        )}
                        <Icon
                          className={`h-5 w-5 shrink-0 transition-colors duration-200 ${
                            isActive
                              ? "text-white"
                              : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
                          }`}
                        />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Academic Year Badge */}
        <div className="px-4 pb-2">
          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] px-3 py-2 text-xs">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">T.A 2026/2027</span>
            <span className="rounded-full bg-[#E5B869]/20 border border-[#E5B869]/40 px-2 py-0.5 text-[10px] font-bold text-[#D4A355] dark:text-[#F3CA7E]">
              Aktif
            </span>
          </div>
        </div>

        {/* Bottom Logout */}
        <div className="border-t border-[var(--border-subtle)] p-4">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-all duration-200 hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
          >
            <LogOut className="h-5 w-5 text-[var(--text-muted)] group-hover:text-red-500 transition-colors" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>
    </>
  );
}
