import { FileText, Search, Filter, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function SiswaTugasPage() {
  const tasks = [
    { id: 1, title: "Membuat Aplikasi CRUD Sederhana", subject: "Pemrograman Web", teacher: "Pak Budi Santoso", dueDate: "Besok, 23:59", status: "pending" },
    { id: 2, title: "Latihan Soal Aljabar", subject: "Matematika", teacher: "Pak Yanto", dueDate: "2 hari lagi", status: "pending" },
    { id: 3, title: "Tugas Presentasi Sejarah", subject: "Sejarah Indonesia", teacher: "Bu Rina", dueDate: "Jumat, 10:00", status: "pending" },
    { id: 4, title: "Membuat ERD Apotek", subject: "Basis Data", teacher: "Bu Siti Aminah", dueDate: "Minggu lalu", status: "submitted", score: 85 },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Tugas & Project</h2>
          <p className="text-sm text-[#475569]">Kelola dan kerjakan tugas dari kelas Anda.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#94A3B8]">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Cari tugas..."
            className="block w-full rounded-md border border-[#E2E8F0] pl-10 px-3 py-2 text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#004CCD] focus:outline-none focus:ring-1 focus:ring-[#004CCD] sm:text-sm bg-white"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden">
        <div className="divide-y divide-[#E2E8F0]">
          {tasks.map((task) => (
            <div key={task.id} className="p-5 flex flex-col sm:flex-row gap-4 hover:bg-[#F8FAFC] transition-colors">
              <div className="flex-shrink-0 mt-1">
                <div className={`p-2 rounded-lg ${task.status === 'pending' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                  {task.status === 'pending' ? <FileText className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                </div>
              </div>
              
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                  <div>
                    <h3 className="font-semibold text-[#0F172A] text-lg">{task.title}</h3>
                    <p className="text-sm text-[#475569]">{task.teacher}</p>
                  </div>
                  <span className="bg-[#EEF4FF] text-[#004CCD] px-2.5 py-1 rounded-full text-xs font-medium w-fit">
                    {task.subject}
                  </span>
                </div>
                
                <div className="flex items-center gap-4 mt-3">
                  <div className={`flex items-center text-xs font-medium ${task.status === 'pending' ? 'text-orange-600' : 'text-[#475569]'}`}>
                    <Clock className="h-3.5 w-3.5 mr-1.5" />
                    Batas: {task.dueDate}
                  </div>
                  {task.status === 'submitted' && (
                    <div className="flex items-center text-xs font-medium text-green-600">
                      <CheckCircle className="h-3.5 w-3.5 mr-1.5" /> Selesai (Nilai: {task.score})
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center sm:pl-4 sm:border-l border-[#E2E8F0]">
                <Link href={`/dashboard/siswa/tugas/${task.id}`} className={`w-full sm:w-auto inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors ${task.status === 'pending' ? 'bg-[#004CCD] text-white hover:bg-[#003AA3]' : 'border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'}`}>
                  {task.status === 'pending' ? 'Kerjakan' : 'Lihat Detail'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
