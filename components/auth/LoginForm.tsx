"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Loader2, ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";
import { dashboardByRole, isRole, type LoginResponse } from "@/lib/auth";
import { clearApiCache } from "@/lib/api";

export function LoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!apiUrl) {
        throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi.");
      }

      const response = await fetch(`${apiUrl}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json()) as LoginResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Login gagal. Silakan coba lagi.");
      }

      if (!payload.data?.token || !isRole(payload.data.user?.role)) {
        throw new Error("Role pengguna tidak dikenali.");
      }

      clearApiCache();
      router.replace(dashboardByRole[payload.data.user.role]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6 text-center">
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)] font-display">
          Selamat Datang Kembali
        </h2>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          Masukkan kredensial akun Anda untuk mengakses portal Veyora.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2.5 rounded-xl bg-red-500/10 dark:bg-rose-950/60 p-3 text-xs font-semibold text-red-600 dark:text-rose-200 border border-red-500/30 dark:border-rose-500/40 animate-fade-in">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500 dark:text-rose-400" />
            <span>{error.charAt(0).toUpperCase() + error.slice(1)}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--text-primary)]" htmlFor="email">
            Email Akun
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[var(--text-muted)]">
              <Mail className="h-4 w-4" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="username@gmail.com"
              className="block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] pl-10 pr-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#982040] focus:outline-none focus:ring-1 focus:ring-[#982040] transition-all"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--text-primary)]" htmlFor="password">
              Kata Sandi
            </label>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="text-[11px] font-medium text-[var(--text-muted)] cursor-not-allowed select-none opacity-70 bg-transparent border-0 p-0"
              title="Fitur reset email mandiri dinonaktifkan sementara. Silakan hubungi Administrator sekolah."
            >
              Lupa password?
            </button>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[var(--text-muted)]">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] pl-10 pr-10 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#982040] focus:outline-none focus:ring-1 focus:ring-[#982040] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center rounded-xl glass-btn-primary py-2.5 px-4 text-xs font-bold text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-[#982040]/40 disabled:cursor-not-allowed disabled:opacity-60 transition-all cursor-pointer mt-3"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <span>Masuk ke Dashboard</span>
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
