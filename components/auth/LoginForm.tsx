"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Loader2, ArrowRight } from "lucide-react";

type LoginResponse = {
  data: {
    token: string;
    user: {
      role: string;
    };
  };
};

const dashboardByRole: Record<string, string> = {
  admin: "/dashboard/admin",
  guru: "/dashboard/guru",
  siswa: "/dashboard/siswa",
  kurikulum: "/dashboard/kurikulum",
  kepala_sekolah: "/dashboard/kepala-sekolah",
};

export function LoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json()) as LoginResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Login gagal. Silakan coba lagi.");
      }

      const destination = dashboardByRole[payload.data.user.role];
      if (!destination) {
        throw new Error("Role pengguna tidak dikenali.");
      }

      localStorage.setItem("auth_token", payload.data.token);
      router.replace(destination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Selamat Datang Kembali</h2>
        <p className="mt-2 text-sm text-[#475569]">
          Masukkan email dan password Anda untuk masuk ke sistem EduLMS.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[#0F172A]" htmlFor="email">
            Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#475569]">
              <Mail className="h-5 w-5" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="nama@sekolah.edu"
              className="block w-full rounded-md border border-[#E2E8F0] pl-10 px-3 py-2.5 text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#004CCD] focus:outline-none focus:ring-1 focus:ring-[#004CCD] sm:text-sm bg-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-[#0F172A]" htmlFor="password">
              Password
            </label>
            <a href="#" className="text-sm font-medium text-[#004CCD] hover:text-[#003AA3]">
              Lupa password?
            </a>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#475569]">
              <Lock className="h-5 w-5" />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="block w-full rounded-md border border-[#E2E8F0] pl-10 px-3 py-2.5 text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#004CCD] focus:outline-none focus:ring-1 focus:ring-[#004CCD] sm:text-sm bg-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full justify-center items-center rounded-md bg-[#004CCD] px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#003AA3] focus:outline-none focus:ring-2 focus:ring-[#004CCD] focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              Masuk ke Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
