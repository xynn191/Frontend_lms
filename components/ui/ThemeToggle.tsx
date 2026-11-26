"use client";

import { useTheme } from "@/lib/theme-context";
import { Sun, Moon } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className = "", showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme, isMounted } = useTheme();

  if (!isMounted) {
    // Render neutral placeholder to prevent SSR mismatch
    return (
      <div
        className={`h-9 w-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center opacity-50 ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Beralih ke Mode Terang (Light Mode)" : "Beralih ke Mode Gelap (Dark Mode)"}
      title={isDark ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
      className={`group relative flex items-center gap-2 rounded-xl p-2 transition-all duration-200 cursor-pointer focus:outline-none ${
        isDark
          ? "border border-white/15 bg-white/5 text-[#E5B869] hover:bg-white/10 hover:border-[#E5B869]/50 hover:shadow-[0_0_15px_rgba(229,184,105,0.25)]"
          : "border border-[#E8E2E4] bg-[#FFFFFF] text-[#982040] hover:bg-[#FFF0F3] hover:border-[#982040]/30 shadow-xs hover:shadow-sm"
      } ${className}`}
    >
      <div className="relative flex h-5 w-5 items-center justify-center">
        {isDark ? (
          <Sun className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45 text-[#E5B869]" />
        ) : (
          <Moon className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12 text-[#982040]" />
        )}
      </div>

      {showLabel && (
        <span className="text-xs font-bold font-sans">
          {isDark ? "Light Mode" : "Dark Mode"}
        </span>
      )}
    </button>
  );
}
