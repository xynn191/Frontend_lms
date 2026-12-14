"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CheckCheck,
  BookOpen,
  ClipboardList,
  FileText,
  ChevronRight,
  Library,
  GraduationCap,
} from "lucide-react";
import { type Role } from "@/lib/auth";

// Notifikasi Siswa: Hanya Materi, Tugas, dan Assessment
export interface SiswaNotification {
  id: string;
  category: "materi" | "tugas" | "assessment";
  title: string;
  description: string;
  subjectName: string;
  time: string;
  href: string;
}

// Notifikasi Guru: Pengumpulan Tugas & Assessment Selesai, Dikelompokkan per Kelas
export interface GuruNotification {
  id: string;
  className: string;
  studentName: string;
  type: "tugas" | "assessment";
  title: string;
  score?: number;
  time: string;
  href: string;
}

const DEFAULT_SISWA_NOTIFICATIONS: SiswaNotification[] = [
  {
    id: "sn-1",
    category: "tugas",
    title: "Tugas Baru Diterbitkan",
    description: "Tugas: Desain Layout Responsif telah dirilis. Tenggat pengumpulan 3 hari lagi.",
    subjectName: "Pemrograman Web",
    time: "15 menit yang lalu",
    href: "/dashboard/siswa/tugas",
  },
  {
    id: "sn-2",
    category: "assessment",
    title: "Assessment Terjadwal",
    description: "Ujian Harian Matematika Terapan dijadwalkan dibuka besok pukul 07:00 WIB.",
    subjectName: "Matematika",
    time: "1 jam yang lalu",
    href: "/dashboard/siswa/assessment",
  },
  {
    id: "sn-3",
    category: "materi",
    title: "Materi Baru Tersedia",
    description: "Modul Pembelajaran: Pengenalan Basis Data Relasional telah dapat diunduh.",
    subjectName: "Basis Data",
    time: "3 jam yang lalu",
    href: "/dashboard/siswa/materi",
  },
  {
    id: "sn-4",
    category: "tugas",
    title: "Peringatan Tenggat Tugas",
    description: "Tugas Praktikum Algoritma Percabangan berakhir besok pukul 23:59 WIB.",
    subjectName: "Algoritma Dasar",
    time: "5 jam yang lalu",
    href: "/dashboard/siswa/tugas",
  },
  {
    id: "sn-5",
    category: "assessment",
    title: "Assessment Aktif Siap Dikerjakan",
    description: "Ujian Tengah Semester Logika Pemrograman telah dibuka dan siap diakses.",
    subjectName: "Pemrograman Dasar",
    time: "1 hari yang lalu",
    href: "/dashboard/siswa/assessment",
  },
];

const DEFAULT_GURU_NOTIFICATIONS: GuruNotification[] = [
  // Kelas X RPL 1
  {
    id: "gn-1",
    className: "X RPL 1",
    studentName: "Ahmad Pratama",
    type: "tugas",
    title: "Tugas: Layout Grid & Flexbox",
    time: "10 menit yang lalu",
    href: "/dashboard/guru/tugas",
  },
  {
    id: "gn-2",
    className: "X RPL 1",
    studentName: "Siti Nurhaliza",
    type: "assessment",
    title: "Assessment: Kuis Logika Dasar",
    score: 95,
    time: "25 menit yang lalu",
    href: "/dashboard/guru/nilai",
  },
  {
    id: "gn-3",
    className: "X RPL 1",
    studentName: "Muhammad Farhan",
    type: "tugas",
    title: "Tugas: Layout Grid & Flexbox",
    time: "40 menit yang lalu",
    href: "/dashboard/guru/tugas",
  },

  // Kelas XI TKJ 2
  {
    id: "gn-4",
    className: "XI TKJ 2",
    studentName: "Budi Santoso",
    type: "tugas",
    title: "Tugas: Konfigurasi Routing Dinamis",
    time: "1 jam yang lalu",
    href: "/dashboard/guru/tugas",
  },
  {
    id: "gn-5",
    className: "XI TKJ 2",
    studentName: "Dewi Lestari",
    type: "assessment",
    title: "Assessment: Troubleshooting VLAN",
    score: 88,
    time: "2 jam yang lalu",
    href: "/dashboard/guru/nilai",
  },

  // Kelas XII RPL 1
  {
    id: "gn-6",
    className: "XII RPL 1",
    studentName: "Rizky Ramadhan",
    type: "tugas",
    title: "Tugas: Implementasi REST API Auth",
    time: "3 jam yang lalu",
    href: "/dashboard/guru/tugas",
  },
];

interface NotificationPopoverProps {
  role: Role;
}

export function NotificationPopover({ role }: NotificationPopoverProps) {
  const normalizedRole = (role?.replace("-", "_") || "siswa") as Role;

  // Hanya izinkan Guru dan Siswa
  const isGuru = normalizedRole === "guru";
  const isSiswa = normalizedRole === "siswa";

  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(`read_notif_${normalizedRole}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Siswa category filter: "all" | "materi" | "tugas" | "assessment"
  const [siswaCategory, setSiswaCategory] = useState<"all" | "materi" | "tugas" | "assessment">("all");
  // Guru class filter: "all" | string (nama kelas)
  const [guruClassFilter, setGuruClassFilter] = useState<string>("all");

  const popoverRef = useRef<HTMLDivElement>(null);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Unread count
  const unreadCount = useMemo(() => {
    if (isSiswa) {
      return DEFAULT_SISWA_NOTIFICATIONS.filter((n) => !readIds.includes(n.id)).length;
    }
    if (isGuru) {
      return DEFAULT_GURU_NOTIFICATIONS.filter((n) => !readIds.includes(n.id)).length;
    }
    return 0;
  }, [isSiswa, isGuru, readIds]);

  const markAllAsRead = () => {
    const allIds = isSiswa
      ? DEFAULT_SISWA_NOTIFICATIONS.map((n) => n.id)
      : DEFAULT_GURU_NOTIFICATIONS.map((n) => n.id);

    setReadIds(allIds);
    try {
      localStorage.setItem(`read_notif_${normalizedRole}`, JSON.stringify(allIds));
    } catch {
      // Ignore
    }
  };

  const markItemAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      const updated = [...readIds, id];
      setReadIds(updated);
      try {
        localStorage.setItem(`read_notif_${normalizedRole}`, JSON.stringify(updated));
      } catch {
        // Ignore
      }
    }
    setIsOpen(false);
  };

  // Guru: List of unique classes taught
  const guruClasses = useMemo(() => {
    const set = new Set<string>();
    DEFAULT_GURU_NOTIFICATIONS.forEach((n) => set.add(n.className));
    return Array.from(set);
  }, []);

  // Guru: Grouped notifications
  const guruGroupedNotifications = useMemo(() => {
    const list = guruClassFilter === "all"
      ? DEFAULT_GURU_NOTIFICATIONS
      : DEFAULT_GURU_NOTIFICATIONS.filter((n) => n.className === guruClassFilter);

    // Group by className
    const groups: Record<string, GuruNotification[]> = {};
    for (const item of list) {
      if (!groups[item.className]) groups[item.className] = [];
      groups[item.className].push(item);
    }
    return groups;
  }, [guruClassFilter]);

  // Siswa: Filtered notifications
  const siswaDisplayed = useMemo(() => {
    if (siswaCategory === "all") return DEFAULT_SISWA_NOTIFICATIONS;
    return DEFAULT_SISWA_NOTIFICATIONS.filter((n) => n.category === siswaCategory);
  }, [siswaCategory]);

  if (!isGuru && !isSiswa) {
    return null;
  }

  return (
    <div className="relative" ref={popoverRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] shadow-xs transition-all hover:border-[#982040]/40 dark:hover:border-white/20 hover:bg-[var(--primary-soft)] dark:hover:bg-white/10 hover:text-[var(--primary)] dark:hover:text-white focus:outline-none cursor-pointer"
        aria-label="Pusat Notifikasi"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#982040] px-1 text-[9px] font-black text-white ring-2 ring-[var(--bg-card)] animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[var(--border-subtle)] glass-panel shadow-2xl z-50 overflow-hidden text-[var(--text-primary)]"
          >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3 bg-black/[0.02] dark:bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)] font-display">
                {isGuru ? "Pengumpulan Siswa Masuk" : "Pemberitahuan Akademik"}
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#982040] px-2 py-0.5 text-[10px] font-black text-white">
                  {unreadCount} Baru
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D4A355] dark:text-[#E5B869] hover:underline transition-colors cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Tandai Dibaca</span>
              </button>
            )}
          </div>

          {/* Sub-Filters: Siswa Categories vs Guru Class Groups */}
          {isSiswa ? (
            <div className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-1.5 gap-1 overflow-x-auto">
              {(["all", "materi", "tugas", "assessment"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSiswaCategory(cat)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition-all cursor-pointer whitespace-nowrap ${
                    siswaCategory === cat
                      ? "glass-btn-primary text-white"
                      : "text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {cat === "all" ? "Semua" : cat}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-1.5 gap-1 overflow-x-auto">
              <button
                onClick={() => setGuruClassFilter("all")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  guruClassFilter === "all"
                    ? "glass-btn-primary text-white"
                    : "text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--text-primary)]"
                }`}
              >
                Semua Kelas
              </button>
              {guruClasses.map((cls) => (
                <button
                  key={cls}
                  onClick={() => setGuruClassFilter(cls)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    guruClassFilter === cls
                      ? "glass-btn-primary text-white"
                      : "text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          )}

          {/* Body List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
            {/* TAMPILAN KHUSUS SISWA (Materi, Tugas, Assessment) */}
            {isSiswa && (
              <>
                {siswaDisplayed.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                    Tidak ada notifikasi pada kategori ini.
                  </div>
                ) : (
                  siswaDisplayed.map((n) => {
                    const isRead = readIds.includes(n.id);
                    const IconComp =
                      n.category === "materi"
                        ? BookOpen
                        : n.category === "tugas"
                        ? ClipboardList
                        : FileText;

                    return (
                      <Link
                        key={n.id}
                        href={n.href}
                        onClick={() => markItemAsRead(n.id)}
                        className={`flex items-start gap-3 p-3.5 transition-colors hover:bg-black/[0.03] dark:hover:bg-white/5 ${
                          !isRead ? "bg-[var(--primary-soft)]" : "bg-transparent"
                        }`}
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            !isRead
                              ? "bg-[#982040]/15 dark:bg-[#982040]/30 text-[var(--primary)] dark:text-[#FFA5B5] ring-1 ring-[#982040]/30"
                              : "bg-black/5 dark:bg-white/5 text-[var(--text-muted)]"
                          }`}
                        >
                          <IconComp className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-bold text-[var(--gold-text)] uppercase tracking-wider">
                              {n.subjectName} • {n.category}
                            </span>
                            {!isRead && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#E5B869] shadow-[0_0_6px_#E5B869] shrink-0" />
                            )}
                          </div>
                          <p className={`text-xs mt-0.5 truncate ${!isRead ? "font-bold text-[var(--text-primary)]" : "font-semibold text-[var(--text-secondary)]"}`}>
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                            {n.description}
                          </p>
                          <p className="mt-1 text-[10px] font-medium text-[var(--text-muted)]">{n.time}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] self-center" />
                      </Link>
                    );
                  })
                )}
              </>
            )}

            {/* TAMPILAN KHUSUS GURU (Pengumpulan Siswa per Rombel Kelas) */}
            {isGuru && (
              <>
                {Object.keys(guruGroupedNotifications).length === 0 ? (
                  <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                    Belum ada pengumpulan tugas atau assessment dari siswa.
                  </div>
                ) : (
                  Object.entries(guruGroupedNotifications).map(([className, items]) => (
                    <div key={className} className="bg-transparent">
                      {/* Class Header Banner */}
                      <div className="flex items-center gap-1.5 bg-[var(--bg-app)] px-4 py-1.5 border-y border-[var(--border-subtle)]">
                        <Library className="h-3 w-3 text-[var(--gold-text)]" />
                        <span className="text-[11px] font-extrabold text-[var(--text-primary)] uppercase tracking-wider font-display">
                          Kelas {className}
                        </span>
                        <span className="ml-auto rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.2 text-[9px] font-bold text-[var(--gold-text)] border border-[var(--border-subtle)]">
                          {items.length} Selesai
                        </span>
                      </div>

                      {/* Student submission items */}
                      <div className="divide-y divide-[var(--border-subtle)]">
                        {items.map((n) => {
                          const isRead = readIds.includes(n.id);
                          return (
                            <Link
                              key={n.id}
                              href={n.href}
                              onClick={() => markItemAsRead(n.id)}
                              className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-black/[0.03] dark:hover:bg-white/5 ${
                                !isRead ? "bg-[var(--primary-soft)]" : "bg-transparent"
                              }`}
                            >
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                  n.type === "tugas"
                                    ? "bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-500/30"
                                    : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                                }`}
                              >
                                {n.type === "tugas" ? (
                                  <ClipboardList className="h-4 w-4" />
                                ) : (
                                  <GraduationCap className="h-4 w-4" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-[var(--text-primary)]">
                                    {n.studentName}
                                  </span>
                                  {!isRead && (
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#E5B869] shadow-[0_0_6px_#E5B869] shrink-0" />
                                  )}
                                </div>
                                <p className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                                  {n.type === "tugas" ? "Mengumpulkan" : "Menyelesaikan"}:{" "}
                                  <span className="font-semibold text-[var(--text-primary)]">{n.title}</span>
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[10px] text-[var(--text-muted)]">{n.time}</span>
                                  {n.score !== undefined && (
                                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.2 text-[9px] font-extrabold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 tabular-nums">
                                      Skor: {n.score}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] self-center" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-app)] p-2 text-center">
            <span className="text-[10px] font-semibold text-[var(--text-muted)]">
              {isGuru ? "Supervisi Pengumpulan Siswa Rombel" : "Pusat Pembelajaran Siswa"}
            </span>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
