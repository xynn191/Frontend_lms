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
    return <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]"><div className="h-8 w-8 animate-spin rounded-full border-4 border-[#006ADB] border-t-transparent" /></div>;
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
