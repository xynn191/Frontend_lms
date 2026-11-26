"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Library, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";

type ClassSubject = {
  ID: number;
  ClassID: number;
  Class: { ID: number; Name: string; GradeLevel: string; Major?: { Code: string; Name: string } };
  Subject: { ID: number; Code: string; Name: string };
};

export default function GuruKelasPage() {
  const [list, setList] = useState<ClassSubject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      setError("");
      try {
        const res = await apiRequest<ApiResponse<ClassSubject[]>>("/teacher/class-subjects");
        if (!ignore) setList(res.data || []);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat kelas.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    void load();
    return () => {
      ignore = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#982040]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Kelas Saya</h1>
        <p className="text-sm text-[var(--text-secondary)]">Daftar kelas tempat Anda bertugas sebagai guru pengampu.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {list.length === 0 ? (
        <div className="card p-12 text-center text-sm text-[var(--text-muted)]">
          Belum ada penugasan kelas yang terdaftar untuk akun Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((item) => (
            <div
              key={item.ID}
              className="card flex flex-col justify-between p-6 transition-all hover:border-[#E5B869]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
                    Tingkat {item.Class.GradeLevel}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">{item.Class.Major?.Code || "Umum"}</span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="rounded-xl bg-[var(--primary-soft)] border border-[var(--primary-border)] p-3 text-[var(--primary)]">
                    <Library className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{item.Class.Name}</h3>
                    <p className="text-xs text-[var(--text-muted)]">{item.Class.Major?.Name || "Jurusan Umum"}</p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] p-3">
                  <p className="text-xs font-semibold text-[var(--text-muted)]">Mata Pelajaran Diampu</p>
                  <p className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                    {item.Subject.Code} - {item.Subject.Name}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex gap-2">
                <Link
                  href={`/dashboard/guru/materi?class_subject_id=${item.ID}`}
                  className="flex-1 inline-flex items-center justify-center rounded-xl bg-[#982040] px-3 py-2 text-xs font-semibold text-white hover:bg-[#801B36] transition-colors shadow-xs"
                >
                  <BookOpen className="mr-1.5 h-4 w-4" /> Kelola Pembelajaran
                </Link>
                <Link
                  href={`/dashboard/guru/nilai?class_subject_id=${item.ID}`}
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#E5B869] transition-colors"
                >
                  Nilai <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
