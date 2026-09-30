"use client"
import { useState } from "react";
import { Clock, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function KerjakanAssessmentPage() {
  const [currentNumber, setCurrentNumber] = useState(1);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isFinished, setIsFinished] = useState(false);

  const questions = [
    { id: 1, text: "Apa kepanjangan dari HTML?", options: ["Hyper Text Markup Language", "Hyperlinks and Text Markup Language", "Home Tool Markup Language", "Hyper Tool Markup Language"] },
    { id: 2, text: "Di dalam React, hook apa yang digunakan untuk mengatur state?", options: ["useEffect", "useState", "useContext", "useReducer"] },
    { id: 3, text: "Apa fungsi utama dari CSS?", options: ["Membuat database", "Mengatur logika website", "Mengatur gaya dan tampilan (styling) website", "Menyimpan data user"] },
  ];

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto mt-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-10">
          <div className="bg-green-100 text-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold">
            90
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Ujian Selesai!</h2>
          <p className="text-[#475569] mb-8">Terima kasih, jawaban Anda telah tersimpan otomatis di dalam sistem.</p>
          <Link href="/dashboard/siswa/assessment" className="bg-[#004CCD] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#003AA3] transition-colors">
            Kembali ke Daftar Ujian
          </Link>
        </div>
      </div>
    );
  }

  const handleSelect = (ans: string) => {
    setSelectedAnswers(prev => ({ ...prev, [currentNumber]: ans }));
  };

  const activeQuestion = questions.find(q => q.id === currentNumber);

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">Ujian Tengah Semester (UTS)</h1>
            <p className="text-sm text-[#475569]">Pemrograman Web</p>
          </div>
          <div className="flex items-center text-red-600 bg-red-50 border border-red-200 px-4 py-2 rounded-lg font-mono font-bold text-lg">
            <Clock className="h-5 w-5 mr-2" /> 01:29:45
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden">
          <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-6 py-4 flex justify-between items-center">
            <h3 className="font-semibold text-[#0F172A]">Soal Nomor {currentNumber}</h3>
            <span className="text-sm font-medium text-[#475569] bg-white px-3 py-1 rounded border border-[#E2E8F0]">Bobot: 10 Poin</span>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-lg text-[#0F172A] mb-8 leading-relaxed">{activeQuestion?.text}</p>
            <div className="space-y-3">
              {activeQuestion?.options.map((opt, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSelect(opt)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${selectedAnswers[currentNumber] === opt ? 'border-[#004CCD] bg-[#EEF4FF] text-[#004CCD] font-medium' : 'border-[#E2E8F0] hover:border-gray-300 text-[#475569]'}`}
                >
                  <span className="inline-block w-6 font-bold mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-6 py-4 flex justify-between items-center">
            <button 
              disabled={currentNumber === 1}
              onClick={() => setCurrentNumber(c => c - 1)}
              className="px-5 py-2 rounded-lg font-medium border border-[#E2E8F0] bg-white text-[#475569] hover:bg-gray-50 disabled:opacity-50"
            >
              Sebelumnya
            </button>
            
            {currentNumber < questions.length ? (
              <button 
                onClick={() => setCurrentNumber(c => c + 1)}
                className="px-5 py-2 rounded-lg font-medium bg-[#004CCD] text-white hover:bg-[#003AA3]"
              >
                Selanjutnya
              </button>
            ) : (
               <button 
                onClick={() => setIsFinished(true)}
                className="px-5 py-2 rounded-lg font-bold bg-green-600 text-white hover:bg-green-700"
              >
                Selesai & Kumpulkan
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 sticky top-6">
          <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center"><AlertCircle className="h-4 w-4 mr-2 text-[#004CCD]" /> Navigasi Soal</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q) => (
              <button
                key={q.id}
                onClick={() => setCurrentNumber(q.id)}
                className={`w-10 h-10 flex items-center justify-center rounded font-medium border text-sm transition-colors ${currentNumber === q.id ? 'ring-2 ring-[#004CCD] ring-offset-2 border-[#004CCD] bg-[#004CCD] text-white' : selectedAnswers[q.id] ? 'bg-[#EEF4FF] border-[#004CCD] text-[#004CCD]' : 'border-[#E2E8F0] text-[#475569] hover:bg-gray-50'}`}
              >
                {q.id}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
