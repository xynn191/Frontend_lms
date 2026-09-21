"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Role } from "@/lib/menu-config";

export function DashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Detect role from URL for dummy purposes (e.g., /dashboard/admin -> admin)
  // In a real app, this comes from JWT / Context
  const getRoleFromPath = (): Role => {
    if (pathname.includes("/dashboard/guru")) return "guru";
    if (pathname.includes("/dashboard/siswa")) return "siswa";
    if (pathname.includes("/dashboard/kurikulum")) return "kurikulum";
    if (pathname.includes("/dashboard/kepala-sekolah")) return "kepala_sekolah";
    return "admin";
  };

  const role = getRoleFromPath();

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <Sidebar
        role={role}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden w-full">
        <Topbar
          onOpenSidebar={() => setIsSidebarOpen(true)}
          roleName={role.replace("_", "-")}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

