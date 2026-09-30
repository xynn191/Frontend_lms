"use client"
import { ArrowLeft, Clock, UploadCloud, Link as LinkIcon, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function DetailTugasPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <Link href="/dashboard/siswa/tugas" className="inline-flex items-center text-sm font-medium text-[#475569] hover:text-[#004CCD]">
        <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Daftar Tugas
      </Link>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden">
        <div className="border-b border-[#E2E8F0] p-6 sm:p-8">
          <div className="flex justify-between items-start mb-4">
            <span className="bg-[#EEF4FF] text-[#004CCD] px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider inline-block">Pemrograman Web</span>
            {submitted ? (
              <span className="flex items-center bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                <CheckCircle className="h-3.5 w-3.5 mr-1" /> Sudah Dikumpulkan
              </span>
            ) : (
              <span className="flex items-center bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Clock className="h-3.5 w-3.5 mr-1" /> Pending
              </span>
            )}
          </div>
          <h1 className="text-3xl font-bold text-[#0F172A] mb-4">Membuat Aplikasi CRUD Sederhana</h1>
          
          <div className="flex items-center text-sm font-medium text-orange-600 bg-orange-50 w-fit px-3 py-1.5 rounded-md border border-orange-200">
            <Clock className="h-4 w-4 mr-2" /> Batas Pengumpulan: Besok, 23:59
          </div>
        </div>
        
        <div className="p-6 sm:p-8 border-b border-[#E2E8F0]">
          <h3 className="font-semibold text-[#0F172A] mb-3 text-lg">Instruksi Tugas</h3>
          <div className="prose max-w-none text-[#475569]">
            <p>Buatlah aplikasi CRUD (Create, Read, Update, Delete) sederhana menggunakan React JS. Tema aplikasi bebas (misal: To-Do List, Data Mahasiswa, Inventory Barang, dll).</p>
            <ul>
              <li>Gunakan <code>useState</code> dan <code>useEffect</code>.</li>
              <li>Pastikan UI responsif dan styling menggunakan Tailwind CSS.</li>
              <li>Push kode Anda ke Github repository.</li>
            </ul>
          </div>
        </div>

        <div className="p-6 sm:p-8 bg-[#F8FAFC]">
          <h3 className="font-semibold text-[#0F172A] mb-4 text-lg">Pengumpulan Tugas</h3>
          
          {submitted ? (
             <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <div className="flex justify-center mb-3"><CheckCircle className="h-12 w-12 text-green-500" /></div>
                <h4 className="text-green-800 font-semibold text-lg">Tugas Berhasil Dikumpulkan!</h4>
                <p className="text-green-600 text-sm mt-1">Anda sudah mensubmit Github Link pada 15 Okt 2026, 14:30.</p>
                <button onClick={() => setSubmitted(false)} className="mt-4 text-sm text-[#004CCD] hover:underline font-medium">Batalkan / Ubah Pengumpulan</button>
             </div>
          ) : (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-[#CBD5E1] rounded-xl p-8 text-center bg-white hover:bg-gray-50 transition-colors cursor-pointer">
                <UploadCloud className="h-10 w-10 text-[#94A3B8] mx-auto mb-3" />
                <p className="text-sm font-medium text-[#0F172A]">Klik atau Tarik file ke sini untuk mengunggah</p>
                <p className="text-xs text-[#94A3B8] mt-1">Maksimal 10MB (PDF, ZIP, RAR, JPG)</p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="h-px bg-[#E2E8F0] flex-1"></div>
                <span className="text-xs text-[#94A3B8] font-medium uppercase tracking-wider">ATAU KUMPULKAN LINK</span>
                <div className="h-px bg-[#E2E8F0] flex-1"></div>
              </div>

              <div className="flex gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#94A3B8]">
                    <LinkIcon className="h-4 w-4" />
                  </div>
                  <input type="url" placeholder="Masukkan URL / Link tugas Anda di sini (Google Drive, Github, dll)" className="block w-full rounded-md border border-[#E2E8F0] pl-10 px-3 py-2.5 text-[#0F172A] focus:border-[#004CCD] focus:outline-none focus:ring-1 focus:ring-[#004CCD] sm:text-sm bg-white" />
                </div>
              </div>

              <button onClick={() => setSubmitted(true)} className="w-full bg-[#004CCD] text-white py-3 rounded-lg font-medium hover:bg-[#003AA3] transition-colors shadow-sm mt-4">
                Kumpulkan Jawaban
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
