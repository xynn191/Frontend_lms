import { BookOpen, Search, Filter, Download, Eye } from "lucide-react";
import Link from "next/link";

export default function SiswaMateriPage() {
  const materials = [
    { id: 1, title: "Pengenalan React Hooks", subject: "Pemrograman Web", teacher: "Pak Budi Santoso", date: "Hari ini", type: "PDF" },
    { id: 2, title: "Konsep MVC pada Laravel", subject: "Pemrograman Web", teacher: "Pak Budi Santoso", date: "Kemarin", type: "Video" },
    { id: 3, title: "Matriks dan Determinan", subject: "Matematika", teacher: "Pak Yanto", date: "3 hari yang lalu", type: "PDF" },
    { id: 4, title: "Tenses in English", subject: "Bahasa Inggris", teacher: "Ms. Jessica", date: "Minggu lalu", type: "Document" },
    { id: 5, title: "Normalisasi Database", subject: "Basis Data", teacher: "Bu Siti Aminah", date: "Minggu lalu", type: "Slide" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Materi Pembelajaran</h2>
          <p className="text-sm text-[#475569]">Pelajari materi dari semua mata pelajaran Anda.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#94A3B8]">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Cari judul materi..."
            className="block w-full rounded-md border border-[#E2E8F0] pl-10 px-3 py-2 text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#004CCD] focus:outline-none focus:ring-1 focus:ring-[#004CCD] sm:text-sm bg-white"
          />
        </div>
        <button className="inline-flex items-center justify-center rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC]">
          <Filter className="mr-2 h-4 w-4" />
          Filter Mata Pelajaran
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {materials.map((m) => (
          <div key={m.id} className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <span className="bg-[#EEF4FF] text-[#004CCD] px-2.5 py-1 rounded-full text-xs font-medium">
                {m.subject}
              </span>
              <span className="text-xs text-[#94A3B8]">{m.date}</span>
            </div>
            
            <div className="flex items-start gap-3 flex-1">
              <div className="bg-gray-100 p-2 rounded-lg text-gray-500">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A] leading-tight mb-1">{m.title}</h3>
                <p className="text-xs text-[#475569]">Oleh {m.teacher}</p>
                <span className="inline-block mt-2 text-[10px] uppercase font-bold tracking-wider text-gray-400 border border-gray-200 rounded px-1.5 py-0.5">
                  {m.type}
                </span>
              </div>
            </div>
            
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex gap-2">
              <Link href={`/dashboard/siswa/materi/${m.id}`} className="flex-1 inline-flex items-center justify-center rounded-md bg-[#EEF4FF] px-3 py-1.5 text-sm font-medium text-[#004CCD] hover:bg-[#DDE8FF] transition-colors">
                <Eye className="mr-2 h-4 w-4" />
                Buka
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
