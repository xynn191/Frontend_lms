"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Search, Download, AlertCircle, Calendar, Paperclip, Image as ImageIcon, ArrowRight } from "lucide-react";
import { apiRequest, ApiResponse, fileUrl } from "@/lib/api";
import { parseAttachments } from "@/lib/attachments";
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
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Materi Pembelajaran</h2>
          <p className="text-sm text-[var(--text-secondary)]">Pelajari materi yang telah diterbitkan oleh guru Anda.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--text-muted)]">
            <Search className="h-4 w-4" />
          </div>
          <input
            id="siswa-materi-search"
            name="siswa_materi_search"
            type="text"
            aria-label="Cari materi pembelajaran"
            placeholder="Cari judul atau mata pelajaran..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-xl border border-[var(--border-subtle)] pl-10 px-3 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#E5B869] focus:outline-none focus:ring-1 focus:ring-[#E5B869]/30 sm:text-sm bg-[var(--bg-card)]"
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
            <div key={m.ID} className="card rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-border)] px-2.5 py-1 rounded-full text-xs font-semibold">
                    {m.ClassSubject?.Subject?.Name || "Mata Pelajaran"}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(m.CreatedAt).toLocaleDateString("id-ID")}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-[var(--primary-soft)] p-2.5 rounded-lg text-[var(--primary)] border border-[var(--primary-border)]">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--text-primary)] leading-tight mb-1">{m.Title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">Guru: {m.ClassSubject?.Teacher?.Name || "Guru Pengampu"}</p>
                  </div>
                </div>

                <p className="mt-4 line-clamp-3 text-xs text-[var(--text-secondary)]">{m.Content || "Tidak ada deskripsi teks."}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                {m.AttachmentURL ? (() => {
                  const atts = parseAttachments(m.AttachmentURL);
                  if (atts.length === 0) {
                    return <span className="text-xs text-[var(--text-muted)]">Tidak ada lampiran file</span>;
                  }
                  return (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                        <span className="flex items-center gap-1.5">
                          <Paperclip className="h-3.5 w-3.5 text-[#982040]" />
                          <span>{atts.length} Lampiran</span>
                        </span>
                        {atts.some((a) => a.file_type === "image") && (
                          <span className="badge badge-gold text-[10px] py-0 px-1.5">Ada Screenshot</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {atts.map((att, aIdx) => (
                          <a
                            key={aIdx}
                            href={fileUrl(att.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[#E5B869] transition-colors truncate max-w-[190px]"
                            title={att.filename}
                          >
                            {att.file_type === "image" ? (
                              <ImageIcon className="h-3 w-3 text-[#A8791E] shrink-0" />
                            ) : (
                              <Download className="h-3 w-3 text-[#982040] shrink-0" />
                            )}
                            <span className="truncate">{att.filename}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })() : (
                  <span className="text-xs text-[var(--text-muted)]">Tidak ada lampiran file</span>
                )}

                <div className="pt-1">
                  <Link
                    href={`/dashboard/siswa/materi/${m.ID}`}
                    className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--primary-soft)] hover:border-[#982040] hover:text-[var(--primary)] transition-colors"
                  >
                    <span>Buka Rincian Materi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
