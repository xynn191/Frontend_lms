"use client";

import Link from "next/link";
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
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center px-6 border-b border-[#E2E8F0]">
          <Link href={`/dashboard/${role.replace("_", "-")}`} className="flex items-center gap-2" onClick={onClose}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#004CCD] text-white font-bold">
              E
            </div>
            <span className="text-xl font-bold tracking-tight text-[#0F172A]">EduLMS</span>
          </Link>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6">
          {menuGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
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
                            ? "bg-[#EEF4FF] text-[#004CCD]"
                            : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                          }`}
                      >
                        <Icon className={`h-5 w-5 ${isActive ? "text-[#004CCD]" : "text-[#94A3B8] group-hover:text-[#475569] transition-colors"}`} />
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
                      ? "bg-[#EEF4FF] text-[#004CCD]"
                      : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                    }`}
                >
                  <Bell className="h-5 w-5 text-[#94A3B8] group-hover:text-[#475569] transition-colors" />
                  Notifikasi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Logout */}
        <div className="border-t border-[#E2E8F0] p-4">
          <Link
            href="/"
            onClick={() => localStorage.removeItem("auth_token")}
            className="group flex items-center gap-3 rounded-md px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-5 w-5 text-red-500 group-hover:text-red-600" />
            Logout
          </Link>
        </div>
      </aside>
    </>
  );
}
