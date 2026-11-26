"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { dashboardByRole, isRole, roleFromPathname, type AuthUser, type Role } from "@/lib/auth";
import { apiRequest, ApiResponse } from "@/lib/api";

export function DashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [authorizedRole, setAuthorizedRole] = useState<Role | null>(null);

  const role = roleFromPathname(pathname);

  useEffect(() => {
    if (!role) {
      router.replace("/login");
      return;
    }

    apiRequest<ApiResponse<AuthUser>>("/auth/me")
      .then((response) => {
        if (!isRole(response.data.role)) {
          throw new Error("Role pengguna tidak dikenali.");
        }
        if (response.data.role !== role) {
          router.replace(dashboardByRole[response.data.role]);
          return;
        }
        setEmail(response.data.email);
        setAuthorizedRole(role);
      })
      .catch(() => {
        setAuthorizedRole(null);
        router.replace("/login");
      });
  }, [role, router]);

  if (!role || authorizedRole !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-app)]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#982040] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)] selection:bg-[#982040] selection:text-white relative transition-colors duration-200">
      {/* Ambient Dashboard Background Nebula (Only visible in Dark Mode via .ambient-nebula) */}
      <div className="ambient-nebula fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[10%] right-[5%] w-[40vw] h-[40vw] rounded-full bg-[#982040]/10 blur-[130px]" />
        <div className="absolute bottom-[5%] left-[10%] w-[35vw] h-[35vw] rounded-full bg-[#E5B869]/5 blur-[120px]" />
      </div>

      <Sidebar
        role={role}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden w-full relative z-10">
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
