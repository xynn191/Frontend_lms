"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error("Dashboard runtime error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center shadow-lg">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-[var(--danger-bg)] text-[var(--danger-text)]">
          <AlertTriangle className="h-8 w-8" />
        </div>

        <h2 className="text-xl font-extrabold text-[var(--text-primary)] font-display">
          Terjadi Kendala Tampilan
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          Halaman mengalami gangguan sementara saat memuat data. Silakan muat ulang bagian ini atau kembali ke beranda.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="btn btn-primary w-full sm:w-auto text-xs cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/"
            className="btn btn-outline w-full sm:w-auto text-xs"
          >
            <Home className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
