"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import { X, ExternalLink } from "lucide-react";
import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function LoginModal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showLogin = searchParams.get("login");
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    if (showLogin) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showLogin]);

  if (!showLogin || !mounted) return null;

  const closeModal = () => {
    router.push("/", { scroll: false });
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={closeModal}
      />

      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-md transform overflow-hidden rounded-3xl glass-panel p-6 sm:p-8 animate-fade-in text-[var(--text-primary)]">
        <div className="absolute right-4 top-4 flex items-center gap-1.5 z-20">
          <ThemeToggle />
          <button
            type="button"
            onClick={closeModal}
            className="rounded-full p-2 text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Tutup</span>
          </button>
        </div>

        <LoginForm />

        <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] text-center">
          <Link
            href="/login"
            onClick={closeModal}
            className="inline-flex items-center text-xs font-semibold text-[var(--text-muted)] hover:text-[#982040] dark:hover:text-[#E5B869] transition-colors"
          >
            <span>Buka di halaman penuh (/login)</span>
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
