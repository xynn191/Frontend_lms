"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import { X, ExternalLink } from "lucide-react";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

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
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={closeModal}
      />

      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-md transform overflow-hidden rounded-3xl bg-white p-6 sm:p-8 shadow-2xl ring-1 ring-[#E5B869]/25 border border-[#E8E2E4] animate-fade-in">
        <button
          type="button"
          onClick={closeModal}
          className="absolute right-4 top-4 rounded-full p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
          <span className="sr-only">Tutup</span>
        </button>

        <LoginForm />

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center">
          <Link
            href="/login"
            onClick={closeModal}
            className="inline-flex items-center text-xs font-semibold text-[#64748B] hover:text-[#982040] transition-colors"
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
