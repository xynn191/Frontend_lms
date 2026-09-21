"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X, ExternalLink } from "lucide-react";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export function LoginModal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showLogin = searchParams.get("login");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Prevent scrolling when modal is open
    if (showLogin) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showLogin]);

  if (!mounted || !showLogin) return null;

  const closeModal = () => {
    // Remove login=true from URL without full reload
    router.push("/", { scroll: false });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm transition-opacity"
        onClick={closeModal}
      />

      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-md scale-100 transform overflow-hidden rounded-2xl bg-white p-6 md:p-8 shadow-2xl transition-all m-4 animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={closeModal}
          className="absolute right-4 top-4 rounded-full p-2 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] focus:outline-none transition-colors"
        >
          <X className="h-5 w-5" />
          <span className="sr-only">Tutup</span>
        </button>

        <LoginForm onSuccess={closeModal} />

        <div className="mt-8 pt-6 border-t border-[#E2E8F0] text-center">
          <Link
            href="/login"
            onClick={closeModal}
            className="inline-flex items-center text-sm font-medium text-[#475569] hover:text-[#004CCD]"
          >
            Buka di halaman penuh
            <ExternalLink className="ml-1.5 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

