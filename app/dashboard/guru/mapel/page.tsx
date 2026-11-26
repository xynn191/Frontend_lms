"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Loader2, AlertCircle, FileText, ClipboardList, GraduationCap, ArrowRight } from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";

type ClassSubject = {
  ID: number;
  Class: { ID: number; Name: string };
  Subject: { ID: number; Code: string; Name: string };
};

export default function GuruMapelPage() {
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
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat mata pelajaran.");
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
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Mata Pelajaran Saya</h1>
        <p className="text-sm text-[var(--text-secondary)]">Seluruh kombinasi mata pelajaran dan kelas yang Anda ampu.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {list.length === 0 ? (
        <div className="card p-12 text-center text-sm text-[var(--text-muted)]">
          Belum ada penugasan mata pelajaran yang terdaftar.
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
                    Kode: {item.Subject.Code}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">ID #{item.ID}</span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-emerald-600 dark:text-emerald-400">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{item.Subject.Name}</h3>
                    <p className="text-xs text-[var(--text-muted)]">Kelas {item.Class.Name}</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  <Link
                    href={`/dashboard/guru/materi?class_subject_id=${item.ID}`}
                    className="rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] p-2 hover:bg-[var(--primary-soft)] hover:border-[#982040] transition-colors"
                  >
                    <FileText className="mx-auto h-4 w-4 text-[var(--primary)]" />
                    <span className="mt-1 block text-[11px] font-semibold text-[var(--text-secondary)]">Materi</span>
                  </Link>
                  <Link
                    href={`/dashboard/guru/tugas?class_subject_id=${item.ID}`}
                    className="rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] p-2 hover:bg-[var(--primary-soft)] hover:border-[#982040] transition-colors"
                  >
                    <ClipboardList className="mx-auto h-4 w-4 text-[var(--primary)]" />
                    <span className="mt-1 block text-[11px] font-semibold text-[var(--text-secondary)]">Tugas</span>
                  </Link>
                  <Link
                    href={`/dashboard/guru/assessment?class_subject_id=${item.ID}`}
                    className="rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] p-2 hover:bg-[var(--primary-soft)] hover:border-[#982040] transition-colors"
                  >
                    <GraduationCap className="mx-auto h-4 w-4 text-[var(--primary)]" />
                    <span className="mt-1 block text-[11px] font-semibold text-[var(--text-secondary)]">Assessment</span>
                  </Link>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex justify-end">
                <Link
                  href={`/dashboard/guru/materi?class_subject_id=${item.ID}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8791E] dark:text-[#E5B869] hover:underline"
                >
                  Kelola Detail Pembelajaran <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
