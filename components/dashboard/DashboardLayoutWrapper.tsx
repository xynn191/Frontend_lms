"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Role } from "@/lib/menu-config";
import { apiRequest, ApiResponse } from "@/lib/api";

const dashboardByRole: Record<Role, string> = {
  admin: "/dashboard/admin",
  guru: "/dashboard/guru",
  siswa: "/dashboard/siswa",
  kurikulum: "/dashboard/kurikulum",
  kepala_sekolah: "/dashboard/kepala-sekolah",
};

export function DashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);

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

  useEffect(() => {
    apiRequest<ApiResponse<{ email: string; role: Role }>>("/auth/me")
      .then((response) => {
        if (response.data.role !== role) {
          router.replace(dashboardByRole[response.data.role]);
          return;
        }
        setEmail(response.data.email);
        setIsAuthorized(true);
      })
      .catch(() => router.replace("/login"));
  }, [role, router]);

  if (!isAuthorized) {
    return <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]"><div className="h-8 w-8 animate-spin rounded-full border-4 border-[#004CCD] border-t-transparent" /></div>;
  }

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
          email={email}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
