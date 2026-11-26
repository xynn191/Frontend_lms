export const roles = ["admin", "guru", "siswa", "kurikulum", "kepala_sekolah", "superadmin"] as const;

export type Role = (typeof roles)[number];

export type AuthUser = {
  id: string;
  email: string;
  role: Role;
};

export type LoginResponse = {
  data: {
    token: string;
    expires_at: string;
    user: AuthUser;
  };
};

export const dashboardByRole: Record<Role, string> = {
  admin: "/dashboard/admin",
  guru: "/dashboard/guru",
  siswa: "/dashboard/siswa",
  kurikulum: "/dashboard/kurikulum",
  kepala_sekolah: "/dashboard/kepala-sekolah",
  superadmin: "/dashboard/superadmin",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && roles.includes(value as Role);
}

export function roleFromPathname(pathname: string): Role | null {
  if (pathname.startsWith("/dashboard/superadmin")) return "superadmin";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/guru")) return "guru";
  if (pathname.startsWith("/dashboard/siswa")) return "siswa";
  if (pathname.startsWith("/dashboard/kurikulum")) return "kurikulum";
  if (pathname.startsWith("/dashboard/kepala-sekolah")) return "kepala_sekolah";
  return null;
}
