"use client";

import { useEffect, useState } from "react";
import { BookMarked, GraduationCap, Library, Loader2, Users } from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";

type Stats = { TotalStudents: number; TotalTeachers: number; TotalClasses: number; TotalSubjects: number };

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<ApiResponse<Stats>>("/admin/dashboard")
      .then((response) => setStats(response.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Statistik tidak dapat dimuat."));
  }, []);

  const cards = [
    { label: "Total Siswa", value: stats?.TotalStudents, icon: Users, featured: "card-highlight-blue" },
    { label: "Total Guru", value: stats?.TotalTeachers, icon: GraduationCap, featured: "card-highlight-navy" },
    { label: "Total Kelas", value: stats?.TotalClasses, icon: Library, color: "bg-orange-100 text-orange-600" },
    { label: "Mata Pelajaran", value: stats?.TotalSubjects, icon: BookMarked, color: "bg-rose-100 text-rose-600" },
  ];

  return <section className="space-y-6"><div className="page-header"><div><h2 className="page-title">Overview Administrator</h2><p className="page-description">Ringkasan data sekolah saat ini.</p></div></div>{error ? <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => { const Icon = card.icon; const isFeatured = "featured" in card; return <div key={card.label} className={`${isFeatured ? card.featured : "card"} card-padding`}><div className="flex items-center gap-4"><div className={`flex h-12 w-12 items-center justify-center rounded-lg ${isFeatured ? "bg-white/15 text-white" : card.color}`}><Icon className="h-6 w-6" /></div><div><p className={`text-sm font-medium ${isFeatured ? "text-white/80" : "text-[#475569]"}`}>{card.label}</p><p className={`text-2xl font-bold ${isFeatured ? "text-white" : "text-[#0F172A]"}`}>{card.value === undefined ? <Loader2 className="h-5 w-5 animate-spin" /> : card.value.toLocaleString("id-ID")}</p></div></div></div>})}</div>}<div className="card card-padding"><h3 className="card-title">Mulai mengelola sekolah</h3><p className="mt-2 text-sm leading-6 text-[#475569]">Gunakan menu di samping untuk menambahkan dan memperbarui data master serta akun pengguna. Semua data pada halaman ini berasal dari backend Veyora.</p></div></section>;
}
