"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { getMenusByRole, Role } from "@/lib/menu-config";
import { LogOut, Bell } from "lucide-react";

interface SidebarProps {
  role: Role;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const menuGroups = getMenusByRole(role);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#00274F] bg-[#00264F] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center border-b border-[#00274F] px-6">
          <Link href={`/dashboard/${role.replace("_", "-")}`} className="brand-container" onClick={onClose}>
            <Image src="/logo.png" alt="Veyora Logo" width={32} height={32} className="h-8 w-8 rounded-lg object-contain" priority />
            <span className="brand-text text-white">Veyora</span>
          </Link>
        </div>

        {/* Scrollable Navigation */}
        <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-4 py-6">
          {menuGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {group.groupName}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item, i) => {
                  const Icon = item.icon;
                  // Simple active check
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={i}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={`group flex items-center gap-3 rounded-md px-4 py-2.5 text-sm font-medium transition-all ${isActive
                          ? "bg-[#006ADB] text-white font-semibold shadow-sm"
                          : "text-slate-300 hover:bg-[#00274F] hover:text-white"
                          }`}
                      >
                        <Icon className={`h-5 w-5 ${isActive ? "text-white" : "text-slate-400 group-hover:text-white transition-colors"}`} />
                        {item.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div>
            <ul className="space-y-1 mt-4">
              <li>
                <Link
                  href={`/dashboard/${role.replace("_", "-")}/notifikasi`}
                  onClick={onClose}
                  className={`group flex items-center gap-3 rounded-md px-4 py-2.5 text-sm font-medium transition-all ${pathname.includes("/notifikasi")
                    ? "bg-[#006ADB] text-white font-semibold shadow-sm"
                    : "text-slate-300 hover:bg-[#00274F] hover:text-white"
                    }`}
                >
                  <Bell className={`h-5 w-5 transition-colors ${pathname.includes("/notifikasi") ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                  Notifikasi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Logout */}
        <div className="border-t border-[#00274F] p-4">
          <Link
            href="/"
            onClick={() => localStorage.removeItem("auth_token")}
            className="group flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-[#00274F] hover:text-white"
          >
            <LogOut className="h-5 w-5 text-slate-400 group-hover:text-white" />
            Logout
          </Link>
        </div>
      </aside>
    </>
  );
}
