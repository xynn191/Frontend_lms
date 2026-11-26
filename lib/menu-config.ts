import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  Settings,
  LineChart,
  FileText,
  School,
  Library,
  BookMarked,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/auth";

export type { Role } from "@/lib/auth";

export interface MenuItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface MenuGroup {
  groupName: string;
  items: MenuItem[];
}

export const adminMenus: MenuGroup[] = [
  {
    groupName: "OVERVIEW",
    items: [
      { title: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
    ],
  },
  {
    groupName: "MASTER DATA",
    items: [
      { title: "Jurusan", href: "/dashboard/admin/jurusan", icon: School },
      { title: "Kelas", href: "/dashboard/admin/kelas", icon: Library },
      { title: "Mata Pelajaran", href: "/dashboard/admin/mapel", icon: BookMarked },
      { title: "Penugasan Guru", href: "/dashboard/admin/penugasan", icon: GraduationCap },
    ],
  },
  {
    groupName: "MANAJEMEN USER",
    items: [
      { title: "Siswa", href: "/dashboard/admin/siswa", icon: Users },
      { title: "Guru", href: "/dashboard/admin/guru", icon: GraduationCap },
      { title: "Kurikulum", href: "/dashboard/admin/kurikulum", icon: LineChart },
      { title: "Kepala Sekolah", href: "/dashboard/admin/kepsek", icon: Settings },
    ],
  }
];

export const guruMenus: MenuGroup[] = [
  {
    groupName: "OVERVIEW",
    items: [
      { title: "Dashboard", href: "/dashboard/guru", icon: LayoutDashboard },
    ],
  },
  {
    groupName: "AKADEMIK & KELAS",
    items: [
      { title: "Kelas Saya", href: "/dashboard/guru/kelas", icon: Library },
      { title: "Mata Pelajaran Saya", href: "/dashboard/guru/mapel", icon: BookOpen },
    ],
  },
  {
    groupName: "OPERASIONAL PEMBELAJARAN",
    items: [
      { title: "Materi", href: "/dashboard/guru/materi", icon: BookOpen },
      { title: "Tugas & Penilaian", href: "/dashboard/guru/tugas", icon: ClipboardList },
      { title: "Assessment", href: "/dashboard/guru/assessment", icon: FileText },
      { title: "Nilai Siswa", href: "/dashboard/guru/nilai", icon: LineChart },
    ],
  }
];

export const siswaMenus: MenuGroup[] = [
  {
    groupName: "OVERVIEW",
    items: [
      { title: "Dashboard", href: "/dashboard/siswa", icon: LayoutDashboard },
    ],
  },
  {
    groupName: "PEMBELAJARAN",
    items: [
      { title: "Materi", href: "/dashboard/siswa/materi", icon: BookOpen },
      { title: "Tugas", href: "/dashboard/siswa/tugas", icon: ClipboardList },
      { title: "Assessment", href: "/dashboard/siswa/assessment", icon: FileText },
    ],
  }
];

export const kurikulumMenus: MenuGroup[] = [
  {
    groupName: "OVERVIEW",
    items: [
      { title: "Dashboard", href: "/dashboard/kurikulum", icon: LayoutDashboard },
    ],
  },
  {
    groupName: "MONITORING",
    items: [
      { title: "Monitoring Guru", href: "/dashboard/kurikulum/monitoring-guru", icon: Users },
      { title: "Monitoring Akademik", href: "/dashboard/kurikulum/monitoring-akademik", icon: LineChart },
    ],
  },
  {
    groupName: "LAPORAN",
    items: [
      { title: "Laporan", href: "/dashboard/kurikulum/laporan", icon: FileText },
    ],
  }
];

export const kepsekMenus: MenuGroup[] = [
  {
    groupName: "OVERVIEW",
    items: [
      { title: "Dashboard", href: "/dashboard/kepala-sekolah", icon: LayoutDashboard },
    ],
  },
  {
    groupName: "MONITORING",
    items: [
      { title: "Monitoring Guru", href: "/dashboard/kepala-sekolah/monitoring-guru", icon: Users },
      { title: "Monitoring Siswa", href: "/dashboard/kepala-sekolah/monitoring-siswa", icon: GraduationCap },
    ],
  },
  {
    groupName: "LAPORAN",
    items: [
      { title: "Laporan", href: "/dashboard/kepala-sekolah/laporan", icon: FileText },
    ],
  }
];

export const superadminMenus: MenuGroup[] = [
  {
    groupName: "OVERVIEW",
    items: [
      { title: "Dashboard", href: "/dashboard/superadmin", icon: LayoutDashboard },
    ],
  },
  {
    groupName: "MANAJEMEN PENGGUNA",
    items: [
      { title: "Administrator", href: "/dashboard/superadmin/admin", icon: ShieldCheck },
      { title: "Siswa", href: "/dashboard/superadmin/siswa", icon: Users },
      { title: "Guru", href: "/dashboard/superadmin/guru", icon: GraduationCap },
      { title: "Kurikulum", href: "/dashboard/superadmin/kurikulum", icon: LineChart },
      { title: "Kepala Sekolah", href: "/dashboard/superadmin/kepsek", icon: Settings },
    ],
  },
];

export const getMenusByRole = (role: Role): MenuGroup[] => {
  switch (role) {
    case "superadmin": return superadminMenus;
    case "admin": return adminMenus;
    case "guru": return guruMenus;
    case "siswa": return siswaMenus;
    case "kurikulum": return kurikulumMenus;
    case "kepala_sekolah": return kepsekMenus;
    default: return adminMenus;
  }
};
