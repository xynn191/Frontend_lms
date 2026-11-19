import { ArrowLeft, Download, FileText, Calendar, User } from "lucide-react";
import Link from "next/link";

export default function DetailMateriPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <Link href="/dashboard/siswa/materi" className="inline-flex items-center text-sm font-medium text-[#475569] hover:text-[#982040]">
        <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Daftar Materi
      </Link>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden">
        <div className="border-b border-[#E2E8F0] p-6 sm:p-8">
          <span className="bg-[#FFF0F3] text-[#982040] px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 inline-block">
            Pemrograman Web
          </span>
          <h1 className="text-3xl font-bold text-[#0F172A] mb-4">Pengenalan React Hooks</h1>
          
          <div className="flex flex-wrap gap-4 text-sm text-[#475569]">
            <div className="flex items-center"><User className="h-4 w-4 mr-1.5 text-[#94A3B8]" /> Pak Budi Santoso</div>
            <div className="flex items-center"><Calendar className="h-4 w-4 mr-1.5 text-[#94A3B8]" /> Diunggah: 12 Okt 2026</div>
          </div>
        </div>
        
        <div className="p-6 sm:p-8">
          <div className="prose max-w-none text-[#475569] mb-8">
            <p>React Hooks adalah fitur yang diperkenalkan pada React 16.8 yang memungkinkan Anda menggunakan state dan fitur React lainnya tanpa menulis kelas. Pada materi ini kita akan fokus membahas <strong>useState</strong> dan <strong>useEffect</strong>.</p>
            <p>Silakan pelajari modul terlampir sebelum kelas minggu depan dimulai. Pastikan Anda sudah menginstall Node.js di komputer masing-masing.</p>
          </div>
          
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-5">
            <h3 className="font-semibold text-[#0F172A] mb-3">Lampiran</h3>
            <div className="flex items-center justify-between bg-white border border-[#E2E8F0] p-4 rounded-md">
              <div className="flex items-center">
                <div className="bg-red-100 p-2 rounded mr-3"><FileText className="h-5 w-5 text-red-600" /></div>
                <div>
                  <p className="font-medium text-sm text-[#0F172A]">Modul-1-React-Hooks.pdf</p>
                  <p className="text-xs text-[#94A3B8]">2.4 MB</p>
                </div>
              </div>
              <button className="flex items-center text-sm font-medium text-[#982040] hover:text-[#801B36] bg-[#FFF0F3] px-3 py-1.5 rounded-md transition-colors">
                <Download className="h-4 w-4 mr-1.5" /> Unduh
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
