import { BookOpen, FileText, Bell, Calendar } from "lucide-react";
import Link from "next/link";

export default function SiswaDashboardPage() {
  const stats = [
    { title: "Mata Pelajaran", value: "8", icon: BookOpen, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Tugas Mendatang", value: "3", icon: FileText, color: "text-orange-600", bg: "bg-orange-100" },
    { title: "Materi Baru", value: "5", icon: Bell, color: "text-purple-600", bg: "bg-purple-100" },
  ];

  const upcomingTasks = [
    { title: "Membuat Aplikasi CRUD Sederhana", subject: "Pemrograman Web", dueDate: "Besok, 23:59", id: 1 },
    { title: "Latihan Soal Aljabar", subject: "Matematika", dueDate: "2 hari lagi", id: 2 },
    { title: "Tugas Presentasi Sejarah", subject: "Sejarah Indonesia", dueDate: "Jumat, 10:00", id: 3 },
  ];

  const subjects = [
    { name: "Pemrograman Web", teacher: "Pak Budi Santoso" },
    { name: "Basis Data", teacher: "Bu Siti Aminah" },
    { name: "Matematika", teacher: "Pak Yanto" },
    { name: "Bahasa Inggris", teacher: "Ms. Jessica" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Dashboard Siswa</h2>
        <p className="text-sm text-[#475569]">Selamat datang, Budi Santoso — Kelas X RPL 1</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="group rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.bg} ${stat.color} transition-transform group-hover:scale-110 duration-300`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#475569]">{stat.title}</p>
                  <p className="text-2xl font-bold text-[#0F172A]">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-6 py-4">
            <h3 className="font-semibold text-[#0F172A]">Mata Pelajaran Saya</h3>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {subjects.map((subject, i) => (
              <div key={i} className="border border-[#E2E8F0] rounded-lg p-4 hover:border-[#004CCD] hover:bg-[#F8FAFC] transition-colors cursor-pointer">
                <h4 className="font-medium text-[#0F172A]">{subject.name}</h4>
                <p className="text-sm text-[#475569] mt-1">{subject.teacher}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
          <div className="border-b border-[#E2E8F0] px-6 py-4 flex justify-between items-center">
            <h3 className="font-semibold text-[#0F172A]">Tugas Mendatang</h3>
            <Link href="/dashboard/siswa/tugas" className="text-sm text-[#004CCD] hover:underline font-medium">
              Lihat Semua
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {upcomingTasks.map((task, i) => (
              <Link key={i} href={`/dashboard/siswa/tugas/${task.id}`} className="block px-6 py-4 hover:bg-[#F8FAFC] transition-colors">
                <p className="font-medium text-[#0F172A] text-sm">{task.title}</p>
                <div className="flex items-center text-xs text-[#475569] space-x-2 mt-1.5">
                  <span className="bg-[#EEF4FF] text-[#004CCD] px-2 py-0.5 rounded-full">{task.subject}</span>
                  <span className="flex items-center text-orange-600">
                    <Calendar className="h-3 w-3 mr-1" />{task.dueDate}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
