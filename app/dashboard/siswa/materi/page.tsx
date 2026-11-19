"use client";

import { useEffect, useState } from "react";
import { BookOpen, Search, Download, AlertCircle, Calendar } from "lucide-react";
import { apiRequest, ApiResponse, fileUrl } from "@/lib/api";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";

type Material = {
  ID: number;
  Title: string;
  Content: string;
  AttachmentURL?: string;
  ClassSubject?: {
    Subject?: { Name: string };
    Teacher?: { Name: string };
  };
  CreatedAt: string;
};

export default function SiswaMateriPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      setError("");
      try {
        const res = await apiRequest<ApiResponse<Material[]>>("/student/materials");
        if (!ignore) setMaterials(res.data || []);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat materi.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    void load();
    return () => {
      ignore = true;
    };
  }, []);

  const filteredMaterials = materials.filter((m) =>
    m.Title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.ClassSubject?.Subject?.Name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Materi Pembelajaran</h2>
          <p className="text-sm text-[#475569]">Pelajari materi yang telah diterbitkan oleh guru Anda.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#94A3B8]">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Cari judul atau mata pelajaran..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-md border border-[#E2E8F0] pl-10 px-3 py-2 text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#982040] focus:outline-none focus:ring-1 focus:ring-[#982040] sm:text-sm bg-white"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredMaterials.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum Ada Materi Tersedia"
          description={
            searchTerm
              ? `Tidak ditemukan materi dengan kata kunci "${searchTerm}".`
              : "Belum ada materi pembelajaran yang diterbitkan untuk kelas Anda."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredMaterials.map((m) => (
            <div key={m.ID} className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="bg-[#FFF0F3] text-[#982040] px-2.5 py-1 rounded-full text-xs font-semibold">
                    {m.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
                  </span>
                  <span className="text-xs text-[#94A3B8] flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(m.CreatedAt).toLocaleDateString("id-ID")}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-[#F4F6FB] p-2.5 rounded-lg text-[#982040]">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#0F172A] leading-tight mb-1">{m.Title}</h3>
                    <p className="text-xs text-[#475569]">Guru: {m.ClassSubject?.Teacher?.Name || "Guru Pengampu"}</p>
                  </div>
                </div>

                <p className="mt-4 line-clamp-3 text-xs text-[#334155]">{m.Content || "Tidak ada deskripsi teks."}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
                {m.AttachmentURL ? (
                  <a
                    href={fileUrl(m.AttachmentURL)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center rounded-lg bg-[#FFF0F3] px-3 py-2 text-xs font-semibold text-[#982040] hover:bg-[#FCE7EC] transition-colors"
                  >
                    <Download className="mr-1.5 h-4 w-4" /> Unduh Lampiran File
                  </a>
                ) : (
                  <span className="text-xs text-[#94A3B8]">Tidak ada lampiran file</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
