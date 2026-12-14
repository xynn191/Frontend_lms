"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Search,
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  FileText,
  LineChart,
  School,
  Library,
  Users,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  X,
} from "lucide-react";
import { type Role } from "@/lib/auth";

interface CommandItem {
  id: string;
  title: string;
  category: "Navigasi" | "Aksi Cepat";
  icon: typeof Search;
  href: string;
  roles: Role[];
  keywords?: string[];
}

const COMMAND_ITEMS: CommandItem[] = [
  // Global
  {
    id: "dash-superadmin",
    title: "Command Center Superadmin",
    category: "Navigasi",
    icon: LayoutDashboard,
    href: "/dashboard/superadmin",
    roles: ["superadmin"],
    keywords: ["beranda", "superadmin", "governance"],
  },
  {
    id: "dash-admin",
    title: "Dashboard Administrator",
    category: "Navigasi",
    icon: LayoutDashboard,
    href: "/dashboard/admin",
    roles: ["admin"],
    keywords: ["beranda", "home", "admin"],
  },
  {
    id: "dash-guru",
    title: "Dashboard Pendidik",
    category: "Navigasi",
    icon: LayoutDashboard,
    href: "/dashboard/guru",
    roles: ["guru"],
    keywords: ["beranda", "home", "guru"],
  },
  {
    id: "dash-siswa",
    title: "Dashboard Siswa",
    category: "Navigasi",
    icon: LayoutDashboard,
    href: "/dashboard/siswa",
    roles: ["siswa"],
    keywords: ["beranda", "home", "siswa"],
  },
  {
    id: "dash-kurikulum",
    title: "Dashboard Kurikulum",
    category: "Navigasi",
    icon: LayoutDashboard,
    href: "/dashboard/kurikulum",
    roles: ["kurikulum"],
    keywords: ["beranda", "home", "kurikulum"],
  },
  {
    id: "dash-kepsek",
    title: "Dashboard Kepala Sekolah",
    category: "Navigasi",
    icon: LayoutDashboard,
    href: "/dashboard/kepala-sekolah",
    roles: ["kepala_sekolah"],
    keywords: ["beranda", "home", "kepala sekolah", "kepsek"],
  },

  {
    id: "super-admin",
    title: "Manajemen Administrator Sekolah",
    category: "Navigasi",
    icon: ShieldCheck,
    href: "/dashboard/superadmin/admin",
    roles: ["superadmin"],
    keywords: ["admin", "administrator"],
  },
  {
    id: "super-siswa",
    title: "Manajemen Siswa (Superadmin)",
    category: "Navigasi",
    icon: Users,
    href: "/dashboard/superadmin/siswa",
    roles: ["superadmin"],
    keywords: ["siswa", "murid"],
  },
  {
    id: "super-guru",
    title: "Manajemen Guru (Superadmin)",
    category: "Navigasi",
    icon: GraduationCap,
    href: "/dashboard/superadmin/guru",
    roles: ["superadmin"],
    keywords: ["guru", "pendidik"],
  },
  {
    id: "super-kurikulum",
    title: "Manajemen Kurikulum (Superadmin)",
    category: "Navigasi",
    icon: LineChart,
    href: "/dashboard/superadmin/kurikulum",
    roles: ["superadmin"],
    keywords: ["kurikulum"],
  },
  {
    id: "super-kepsek",
    title: "Manajemen Kepala Sekolah (Superadmin)",
    category: "Navigasi",
    icon: Users,
    href: "/dashboard/superadmin/kepsek",
    roles: ["superadmin"],
    keywords: ["kepsek", "kepala sekolah"],
  },

  // Admin Master Data
  {
    id: "adm-jurusan",
    title: "Master Data Jurusan",
    category: "Navigasi",
    icon: School,
    href: "/dashboard/admin/jurusan",
    roles: ["admin"],
    keywords: ["jurusan", "kompetensi", "keahlian"],
  },
  {
    id: "adm-kelas",
    title: "Master Data Kelas (Rombel)",
    category: "Navigasi",
    icon: Library,
    href: "/dashboard/admin/kelas",
    roles: ["admin"],
    keywords: ["kelas", "rombel", "tingkat"],
  },
  {
    id: "adm-mapel",
    title: "Master Data Mata Pelajaran",
    category: "Navigasi",
    icon: BookOpen,
    href: "/dashboard/admin/mapel",
    roles: ["admin"],
    keywords: ["mapel", "mata pelajaran", "pelajaran"],
  },
  {
    id: "adm-siswa",
    title: "Manajemen Data Siswa",
    category: "Navigasi",
    icon: Users,
    href: "/dashboard/admin/siswa",
    roles: ["admin"],
    keywords: ["siswa", "murid", "peserta didik"],
  },
  {
    id: "adm-guru",
    title: "Manajemen Data Guru",
    category: "Navigasi",
    icon: GraduationCap,
    href: "/dashboard/admin/guru",
    roles: ["admin"],
    keywords: ["guru", "pendidik", "pengajar"],
  },
  {
    id: "adm-penugasan",
    title: "Penugasan Guru ke Kelas",
    category: "Navigasi",
    icon: GraduationCap,
    href: "/dashboard/admin/penugasan",
    roles: ["admin"],
    keywords: ["penugasan", "jadwal", "ampu"],
  },
  {
    id: "adm-kurikulum",
    title: "Manajemen Tim Kurikulum",
    category: "Navigasi",
    icon: LineChart,
    href: "/dashboard/admin/kurikulum",
    roles: ["admin"],
    keywords: ["kurikulum", "wakakur"],
  },
  {
    id: "adm-kepsek",
    title: "Manajemen Kepala Sekolah",
    category: "Navigasi",
    icon: ShieldCheck,
    href: "/dashboard/admin/kepsek",
    roles: ["admin"],
    keywords: ["kepsek", "kepala sekolah", "pimpinan"],
  },

  // Guru
  {
    id: "guru-mapel",
    title: "Mata Pelajaran Saya",
    category: "Navigasi",
    icon: BookOpen,
    href: "/dashboard/guru/mapel",
    roles: ["guru"],
    keywords: ["mapel", "mata pelajaran", "ampu"],
  },
  {
    id: "guru-kelas",
    title: "Kelas Saya",
    category: "Navigasi",
    icon: Library,
    href: "/dashboard/guru/kelas",
    roles: ["guru"],
    keywords: ["kelas", "rombel"],
  },
  {
    id: "guru-materi",
    title: "Materi Pembelajaran",
    category: "Navigasi",
    icon: BookOpen,
    href: "/dashboard/guru/materi",
    roles: ["guru"],
    keywords: ["materi", "modul", "dokumen", "slide"],
  },
  {
    id: "guru-tugas",
    title: "Tugas & Pengumpulan Siswa",
    category: "Navigasi",
    icon: ClipboardList,
    href: "/dashboard/guru/tugas",
    roles: ["guru"],
    keywords: ["tugas", "project", "pekerjaan rumah", "pr"],
  },
  {
    id: "guru-assessment",
    title: "Assessment & Ujian Online",
    category: "Navigasi",
    icon: FileText,
    href: "/dashboard/guru/assessment",
    roles: ["guru"],
    keywords: ["assessment", "ujian", "kuis", "soal"],
  },
  {
    id: "guru-nilai",
    title: "Rekap Nilai Siswa",
    category: "Navigasi",
    icon: LineChart,
    href: "/dashboard/guru/nilai",
    roles: ["guru"],
    keywords: ["nilai", "skor", "evaluasi", "rapor"],
  },

  // Siswa
  {
    id: "siswa-materi",
    title: "Materi Belajar",
    category: "Navigasi",
    icon: BookOpen,
    href: "/dashboard/siswa/materi",
    roles: ["siswa"],
    keywords: ["materi", "baca", "modul"],
  },
  {
    id: "siswa-tugas",
    title: "Tugas Saya",
    category: "Navigasi",
    icon: ClipboardList,
    href: "/dashboard/siswa/tugas",
    roles: ["siswa"],
    keywords: ["tugas", "kumpul", "submit"],
  },
  {
    id: "siswa-assessment",
    title: "Ujian Online (Assessment)",
    category: "Navigasi",
    icon: FileText,
    href: "/dashboard/siswa/assessment",
    roles: ["siswa"],
    keywords: ["ujian", "kuis", "tes", "assessment"],
  },

  // Kurikulum
  {
    id: "kuri-guru",
    title: "Monitoring Kinerja Guru",
    category: "Navigasi",
    icon: Users,
    href: "/dashboard/kurikulum/monitoring-guru",
    roles: ["kurikulum"],
    keywords: ["guru", "supervisi", "kinerja"],
  },
  {
    id: "kuri-akademik",
    title: "Monitoring Akademik & Nilai Siswa",
    category: "Navigasi",
    icon: LineChart,
    href: "/dashboard/kurikulum/monitoring-akademik",
    roles: ["kurikulum"],
    keywords: ["akademik", "silabus", "nilai siswa"],
  },
  {
    id: "kuri-laporan",
    title: "Laporan Kurikulum Resmi (PDF)",
    category: "Navigasi",
    icon: FileText,
    href: "/dashboard/kurikulum/laporan",
    roles: ["kurikulum"],
    keywords: ["laporan", "cetak", "pdf", "raport"],
  },

  // Kepala Sekolah
  {
    id: "kepsek-guru",
    title: "Monitoring Guru & Efektivitas",
    category: "Navigasi",
    icon: Users,
    href: "/dashboard/kepala-sekolah/monitoring-guru",
    roles: ["kepala_sekolah"],
    keywords: ["guru", "efektivitas", "pengajaran"],
  },
  {
    id: "kepsek-siswa",
    title: "Monitoring Siswa & Capaian Nilai",
    category: "Navigasi",
    icon: LineChart,
    href: "/dashboard/kepala-sekolah/monitoring-siswa",
    roles: ["kepala_sekolah"],
    keywords: ["siswa", "mutu", "nilai sekolah"],
  },
  {
    id: "kepsek-laporan",
    title: "Laporan Eksekutif Mutu Sekolah (PDF)",
    category: "Navigasi",
    icon: FileText,
    href: "/dashboard/kepala-sekolah/laporan",
    roles: ["kepala_sekolah"],
    keywords: ["laporan", "eksekutif", "stempel", "cetak"],
  },
];

interface CommandPaletteProps {
  role: Role;
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ role, isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const normalizedRole = (role?.replace("-", "_") || "siswa") as Role;

  const filteredItems = useMemo(() => {
    const roleItems = COMMAND_ITEMS.filter((item) =>
      item.roles.includes(normalizedRole)
    );
    if (!query.trim()) return roleItems;

    const q = query.toLowerCase().trim();
    return roleItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.keywords?.some((k) => k.toLowerCase().includes(q))
    );
  }, [normalizedRole, query]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setQuery("");
    setSelectedIndex(0);
    onClose();
  }, [onClose]);

  const handleSelect = useCallback(
    (item: CommandItem) => {
      handleClose();
      router.push(item.href);
    },
    [handleClose, router]
  );

  // Key navigation
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredItems.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredItems.length - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex]);
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [isOpen, filteredItems, selectedIndex, handleSelect, handleClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 p-4 bg-black/60 backdrop-blur-md"
        >
          {/* Modal Dialog */}
          <motion.div
            key="cmd-dialog"
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="w-full max-w-xl rounded-2xl border border-[var(--border-subtle)] glass-panel shadow-2xl overflow-hidden text-[var(--text-primary)]"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Input Bar */}
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5 bg-black/[0.02] dark:bg-white/[0.02]">
          <Search className="h-5 w-5 text-[#982040] dark:text-rose-300/70 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Ketik tujuan navigasi atau pencarian cepat..."
            className="w-full bg-transparent text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center rounded border border-[var(--border-subtle)] bg-black/5 dark:bg-white/5 px-2 py-0.5 text-[10px] font-bold text-[var(--text-muted)] shadow-2xs">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto custom-scrollbar p-2 divide-y divide-[var(--border-subtle)]">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              Tidak ada menu atau halaman yang cocok dengan &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition-all cursor-pointer ${
                    isSelected
                      ? "glass-btn-primary text-white font-bold shadow-md ring-1 ring-[#E5B869]/30"
                      : "text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-black/5 dark:bg-white/5 text-[var(--primary)] dark:text-rose-200/70"
                      }`}
                    >
                      <IconComp className="h-4 w-4" />
                    </div>
                    <div className="truncate">
                      <span className={`block font-semibold text-xs ${isSelected ? "text-white" : "text-[var(--text-primary)]"}`}>
                        {item.title}
                      </span>
                      <span className={`block text-[10px] font-medium ${isSelected ? "text-white/75" : "text-[var(--text-muted)]"}`}>
                        {item.category} • {item.href}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#E5B869]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#F3CA7E] border border-[#E5B869]/30">
                        <span>Pilih</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Bar */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5 bg-[var(--bg-app)] text-[11px] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-1.5 py-0.5 font-bold shadow-2xs">↑</kbd>
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-1.5 py-0.5 font-bold shadow-2xs">↓</kbd> Navigasi
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-1.5 py-0.5 font-bold shadow-2xs">↵</kbd> Buka
            </span>
          </div>
          <span className="text-[10px] text-[#D4A355] dark:text-[#F3CA7E] font-bold inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-[#E5B869]" /> Veyora Command Center
          </span>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
