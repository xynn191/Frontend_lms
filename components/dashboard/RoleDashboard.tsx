import { BookOpen, ClipboardList, FileText, Users } from "lucide-react";
import type { Role } from "@/lib/auth";

type RoleDashboardProps = {
  role: Exclude<Role, "admin">;
};

const content: Record<Exclude<Role, "admin">, { title: string; description: string; cards: { label: string; detail: string; icon: typeof Users }[] }> = {
  guru: {
    title: "Dashboard Guru",
    description: "Kelola kegiatan belajar, materi, dan tugas untuk kelas yang Anda ajar.",
    cards: [
      { label: "Kelas Saya", detail: "Lihat kelas yang diampu", icon: Users },
      { label: "Mata Pelajaran", detail: "Kelola materi pembelajaran", icon: BookOpen },
      { label: "Penilaian", detail: "Tinjau tugas dan nilai siswa", icon: ClipboardList },
    ],
  },
  siswa: {
    title: "Dashboard Siswa",
    description: "Akses materi, tugas, dan assessment dari kelas Anda.",
    cards: [
      { label: "Materi", detail: "Pelajari materi yang tersedia", icon: BookOpen },
      { label: "Tugas", detail: "Kerjakan tugas yang diberikan", icon: ClipboardList },
      { label: "Assessment", detail: "Ikuti assessment kelas", icon: FileText },
    ],
  },
  kurikulum: {
    title: "Dashboard Kurikulum",
    description: "Pantau pelaksanaan pembelajaran dan perkembangan akademik sekolah.",
    cards: [
      { label: "Monitoring Guru", detail: "Pantau aktivitas pengajar", icon: Users },
      { label: "Monitoring Akademik", detail: "Tinjau perkembangan belajar", icon: BookOpen },
      { label: "Laporan", detail: "Akses laporan akademik", icon: FileText },
    ],
  },
  kepala_sekolah: {
    title: "Dashboard Kepala Sekolah",
    description: "Lihat ringkasan aktivitas dan perkembangan sekolah.",
    cards: [
      { label: "Monitoring Guru", detail: "Pantau aktivitas pengajar", icon: Users },
      { label: "Monitoring Siswa", detail: "Tinjau perkembangan siswa", icon: BookOpen },
      { label: "Laporan", detail: "Akses ringkasan sekolah", icon: FileText },
    ],
  },
};

export function RoleDashboard({ role }: RoleDashboardProps) {
  const dashboard = content[role];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">{dashboard.title}</h2>
        <p className="mt-1 text-sm text-[#475569]">{dashboard.description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {dashboard.cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EBF3FC] text-[#006ADB]"><Icon className="h-5 w-5" /></div>
              <h3 className="mt-4 font-semibold text-[#0F172A]">{card.label}</h3>
              <p className="mt-1 text-sm text-[#64748B]">{card.detail}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
