import { BookOpen, FileText, Bell, Calendar, Award, TrendingUp, Target } from "lucide-react";
import Link from "next/link";

export default function SiswaDashboardPage() {
  const stats = [
    { title: "Mata Pelajaran", value: "8", icon: BookOpen, featured: "card-highlight-blue" },
    { title: "Tugas Mendatang", value: "3", icon: FileText, featured: "card-highlight-navy" },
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

  const dummyLearningProgress = [
    { subject: "Pemrograman Web", score: 88, color: "bg-[#006ADB]" },
    { subject: "Basis Data", score: 82, color: "bg-[#00264F]" },
    { subject: "Matematika", score: 76, color: "bg-sky-500" },
    { subject: "Bahasa Inggris", score: 91, color: "bg-emerald-500" },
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
            <div key={i} className={`group p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${"featured" in stat ? stat.featured : "card"}`}>
              <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110 ${"featured" in stat ? "bg-white/15 text-white" : `${stat.bg} ${stat.color}`}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className={`text-sm font-medium ${"featured" in stat ? "text-white/80" : "text-[#475569]"}`}>{stat.title}</p>
                  <p className={`text-2xl font-bold ${"featured" in stat ? "text-white" : "text-[#0F172A]"}`}>{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="grid gap-5 xl:grid-cols-3">
        <article className="card overflow-hidden xl:col-span-2"><div className="flex flex-col gap-4 border-b border-[#E2E8F0] px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EBF3FC] text-[#006ADB]"><TrendingUp className="h-4 w-4" /></span><div><h2 className="card-title">Progres Akademik</h2><p className="mt-0.5 text-xs text-[#64748B]">Ringkasan capaian per mata pelajaran</p></div></div><span className="badge badge-primary">Semester ganjil</span></div><div className="grid gap-6 px-5 py-6 sm:px-6 md:grid-cols-[minmax(0,1fr)_11rem]"><div className="space-y-5">{dummyLearningProgress.map((item) => <div key={item.subject}><div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium text-[#475569]">{item.subject}</span><span className="font-bold text-[#0F172A]">{item.score}<span className="ml-1 text-xs font-medium text-[#94A3B8]">/ 100</span></span></div><div className="h-2.5 overflow-hidden rounded-full bg-[#EBF3FC]"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.score}%` }} /></div></div>)}</div><div className="rounded-xl bg-[#00264F] p-4 text-white"><p className="text-xs font-semibold uppercase tracking-wide text-white/65">Rata-rata nilai</p><p className="mt-2 text-4xl font-bold">84.3</p><div className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-xs font-semibold text-emerald-300"><TrendingUp className="h-3.5 w-3.5" /> 4.8 poin</div><p className="mt-4 text-xs leading-5 text-white/70">Peningkatan dibanding evaluasi sebelumnya.</p></div></div></article>
        <aside className="card card-padding"><div className="flex items-center justify-between"><div><h2 className="card-title">Target Belajar</h2><p className="mt-1 text-xs text-[#64748B]">Data dummy minggu ini</p></div><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EBF3FC] text-[#006ADB]"><Target className="h-4 w-4" /></span></div><div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#006ADB] shadow-sm"><Award className="h-5 w-5" /></span><div><p className="text-2xl font-bold text-[#0F172A]">3 dari 4</p><p className="text-xs text-[#64748B]">target tercapai</p></div></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E2E8F0]"><div className="h-full w-3/4 rounded-full bg-[#006ADB]" /></div></div><div className="mt-5 border-t border-[#E2E8F0] pt-4"><p className="text-xs font-semibold text-[#00264F]">Fokus berikutnya</p><p className="mt-1 text-xs leading-5 text-[#475569]">Selesaikan latihan Matematika untuk mencapai target mingguan.</p></div></aside>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-6 py-4">
            <h3 className="font-semibold text-[#0F172A]">Mata Pelajaran Saya</h3>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {subjects.map((subject, i) => (
              <div key={i} className="border border-[#E2E8F0] rounded-lg p-4 hover:border-[#006ADB] hover:bg-[#F8FAFC] transition-colors cursor-pointer">
                <h4 className="font-medium text-[#0F172A]">{subject.name}</h4>
                <p className="text-sm text-[#475569] mt-1">{subject.teacher}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
          <div className="border-b border-[#E2E8F0] px-6 py-4 flex justify-between items-center">
            <h3 className="font-semibold text-[#0F172A]">Tugas Mendatang</h3>
            <Link href="/dashboard/siswa/tugas" className="text-sm text-[#006ADB] hover:underline font-medium">
              Lihat Semua
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {upcomingTasks.map((task, i) => (
              <Link key={i} href={`/dashboard/siswa/tugas/${task.id}`} className="block px-6 py-4 hover:bg-[#F8FAFC] transition-colors">
                <p className="font-medium text-[#0F172A] text-sm">{task.title}</p>
                <div className="flex items-center text-xs text-[#475569] space-x-2 mt-1.5">
                  <span className="bg-[#EBF3FC] text-[#006ADB] px-2 py-0.5 rounded-full">{task.subject}</span>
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
