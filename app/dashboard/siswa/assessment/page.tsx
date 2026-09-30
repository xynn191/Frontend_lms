import { FileText, Clock, PlayCircle } from "lucide-react";
import Link from "next/link";

export default function SiswaAssessmentPage() {
  const assessments = [
    { id: 1, title: "Ujian Tengah Semester (UTS)", subject: "Pemrograman Web", duration: "90 Menit", status: "available" },
    { id: 2, title: "Kuis Harian 1", subject: "Basis Data", duration: "45 Menit", status: "completed", score: 90 },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Assessment / Ujian</h2>
          <p className="text-sm text-[#475569]">Daftar ujian dan kuis pilihan ganda yang tersedia.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {assessments.map((a) => (
          <div key={a.id} className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 flex flex-col hover:border-[#004CCD] transition-colors">
            <div className="flex justify-between items-start mb-4">
              <span className="bg-[#EEF4FF] text-[#004CCD] px-2.5 py-1 rounded-full text-xs font-medium">{a.subject}</span>
              {a.status === 'completed' && <span className="text-green-600 font-bold text-sm">Nilai: {a.score}</span>}
            </div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-2">{a.title}</h3>
            <div className="flex items-center text-sm text-[#475569] mb-6">
              <Clock className="h-4 w-4 mr-2" /> Waktu Pengerjaan: {a.duration}
            </div>
            
            <div className="mt-auto">
              {a.status === 'available' ? (
                <Link href={`/dashboard/siswa/assessment/${a.id}`} className="w-full flex items-center justify-center bg-[#004CCD] text-white py-2 rounded-lg font-medium hover:bg-[#003AA3] transition-colors">
                  <PlayCircle className="h-5 w-5 mr-2" /> Mulai Kerjakan
                </Link>
              ) : (
                <button disabled className="w-full flex items-center justify-center bg-gray-100 text-gray-500 py-2 rounded-lg font-medium cursor-not-allowed">
                  Sudah Dikerjakan
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
