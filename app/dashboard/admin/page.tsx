import { Users, GraduationCap, School, Library, BookMarked, Plus } from "lucide-react";

export default function AdminDashboardPage() {
  const stats = [
    { title: "Total Siswa", value: "1,248", icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Total Guru", value: "84", icon: GraduationCap, color: "text-emerald-600", bg: "bg-emerald-100" },
    { title: "Total Jurusan", value: "5", icon: School, color: "text-purple-600", bg: "bg-purple-100" },
    { title: "Total Kelas", value: "36", icon: Library, color: "text-orange-600", bg: "bg-orange-100" },
    { title: "Mata Pelajaran", value: "42", icon: BookMarked, color: "text-rose-600", bg: "bg-rose-100" },
  ];

  const quickActions = [
    { title: "Tambah Siswa", href: "#" },
    { title: "Tambah Guru", href: "#" },
    { title: "Tambah Jurusan", href: "#" },
    { title: "Tambah Mapel", href: "#" },
  ];

  const recentActivities = [
    { action: "Menambahkan Siswa Baru", user: "Budi Santoso", time: "10 menit yang lalu" },
    { action: "Memperbarui Kelas X RPL 1", user: "Admin System", time: "1 jam yang lalu" },
    { action: "Mendaftarkan Guru", user: "Siti Rahma", time: "3 jam yang lalu" },
    { action: "Menghapus Mata Pelajaran Lama", user: "Admin System", time: "1 hari yang lalu" },
    { action: "Mengedit Profil", user: "Ahmad Fauzan", time: "1 hari yang lalu" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Overview Administrator</h2>
          <p className="text-sm text-[#475569]">Selamat datang, berikut adalah ringkasan data sekolah saat ini.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="group rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer"
            >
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
        {/* Recent Activities */}
        <div className="xl:col-span-2 rounded-xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden flex flex-col transition-shadow hover:shadow-md duration-300">
          <div className="border-b border-[#E2E8F0] px-6 py-4">
            <h3 className="font-semibold text-[#0F172A]">Aktivitas Terbaru</h3>
          </div>
          <div className="flex-1 p-0">
            <div className="divide-y divide-[#E2E8F0]">
              {recentActivities.map((activity, i) => (
                <div key={i} className="flex items-center justify-between px-6 py-4 hover:bg-[#F8FAFC] transition-colors">
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]">{activity.action}</p>
                    <p className="text-xs text-[#475569]">{activity.user}</p>
                  </div>
                  <span className="text-xs text-[#94A3B8] whitespace-nowrap ml-4">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition-shadow hover:shadow-md duration-300">
          <div className="border-b border-[#E2E8F0] px-6 py-4">
            <h3 className="font-semibold text-[#0F172A]">Aksi Cepat</h3>
          </div>
          <div className="p-4 space-y-3">
            {quickActions.map((action, i) => (
              <button
                key={i}
                className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] p-3 text-left hover:border-[#004CCD] hover:bg-[#EEF4FF] hover:text-[#004CCD] transition-all group"
              >
                <span className="text-sm font-medium text-[#475569] group-hover:text-[#004CCD]">{action.title}</span>
                <Plus className="h-4 w-4 text-[#94A3B8] group-hover:text-[#004CCD]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

