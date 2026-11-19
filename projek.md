# Veyora LMS Frontend Project Tracker & Context

## Konteks Proyek
Veyora adalah Learning Management System modern untuk institusi sekolah berbasis Role-Based Access Control (Admin, Guru, Siswa, Kurikulum, Kepala Sekolah).
Frontend dibangun menggunakan **Next.js 15 (App Router)**, React 19, TypeScript, Tailwind CSS v4, Recharts, dan Lucide Icons.
Backend terhubung via REST API Golang di `http://localhost:8080/api`.

## Tech Stack
- Framework: Next.js 15 (App Router)
- Styling: Tailwind CSS v4 (@theme inline)
- Charts: Recharts (^3.11.0)
- Icons: Lucide React
- Language: TypeScript
- Spreadsheet / Export: XLSX (SheetJS)
- Auth: JWT Cookie / Local Storage (`auth_token`)
- Form & Upload: FormData multipart handler di `lib/api.ts`

---

## Struktur Direktori & Komponen

- `app/` — Seluruh routing halaman aplikasi:
  - `(public)`: `app/page.tsx` (Landing Page), `app/login/page.tsx` (Login Portal)
  - `admin/`: `/dashboard/admin/page.tsx`, `/jurusan`, `/kelas`, `/mapel`, `/siswa`, `/guru`, `/kurikulum`, `/kepsek`, `/penugasan`
  - `guru/`: `/dashboard/guru/page.tsx`, `/materi`, `/tugas`, `/assessment`, `/nilai`, `/kelas`, `/mapel`
  - `siswa/`: `/dashboard/siswa/page.tsx`, `/materi`, `/materi/[id]`, `/tugas`, `/tugas/[id]`, `/assessment`, `/assessment/[id]`
  - `kurikulum/`: `/dashboard/kurikulum/page.tsx`
  - `kepala-sekolah/`: `/dashboard/kepala-sekolah/page.tsx`
- `components/` — Komponen antarmuka modular:
  - `components/charts/` — Recharts visualisasi interaktif SSR-safe (`AdminDistributionChart`, `GuruWeeklyActivityChart`, `SiswaProgressChart`, `RoleSupervisionChart`)
  - `components/ui/` — `Skeleton.tsx` (Card, Table, Chart), `EmptyState.tsx`, `DeleteDialog.tsx`
  - `components/dashboard/` — `Sidebar.tsx`, `Topbar.tsx`, `RoleDashboard.tsx`
  - `components/landing/` — `Navbar.tsx`, `HeroSection.tsx`, `FeaturesSection.tsx`, `FaqSection.tsx`, `Footer.tsx`
  - `components/admin/` — `CrudPage.tsx` (tabel data master, pencarian, pagination, filter dinamis, modal form, delete dialog, ekspor/impor Excel)
- `lib/` — Utilitas & konfigurasi:
  - `api.ts` — Wrapper fetcher HTTP dengan injeksi JWT Bearer token & dukungan otomatis `FormData` multipart upload
  - `auth.ts` — Autentikasi sesi & helpers role
  - `menu-config.ts` — Navigasi menu dinamis per role
  - `use-mounted.ts` — Hydration hook berbasis `useSyncExternalStore` untuk Recharts SSR-safety

---

## Riwayat Pembuatan & Modul Selesai

### [SELESAI] Veyora Wine Design System, Audit Visual & UX Fixes
- [x] **Global Wine Design System Migration (`globals.css`)**:
  - Standarisasi 3 warna utama brand: `#260D14` (Deep Wine Noir), `#28191D` (Plum Bordeaux), dan `#982040` (Crimson Carmine).
  - Background kanvas hangat pearl rose (`#FAF7F8`), border rose subtil (`#E8E2E4`), dan aksen soft rose (`#FFF0F3`).
  - Pembersihan total gradien navy tua (`#001736` dan `#003875`) serta sisa warna biru legacy di seluruh 20+ komponen UI.
- [x] **Perbaikan Shadow Cutoff pada CRUD Modal Dialog Admin**:
  - Mengintegrasikan React `createPortal(..., document.body)` pada modal form `CrudPage.tsx` dan `DeleteDialog.tsx`.
  - Mengeliminasi issue bayangan modal yang terpotong oleh `overflow: hidden` pada container tabel dan dashboard card.
- [x] **Redesign Halaman Login & Otentikasi**:
  - Halaman Penuh `/login`: Format Split-Screen modern (panel branding gelap di kiri dengan poin keunggulan & kartu RBAC/Uptime, kartu login elegan di kanan).
  - Modal Login `?login=true`: Floating dialog interaktif responsif pada landing page.
  - Penambahan toggle Show/Hide Password interaktif dan penonaktifan sementara fitur "Lupa Password?".
- [x] **Penyederhanaan Footer Landing Page**:
  - Menghapus grid 4 kolom direktori korporat yang berlebihan.
  - Menggantinya dengan footer bar satu baris yang bersih dan terpusat: `© 2026 Veyora LMS Platform. Seluruh hak cipta dilindungi undang-undang.`.
  - Mempertahankan CTA Banner Section dengan gradasi Crimson-Wine untuk konversi pendaftaran sekolah.
- [x] **Harmonisasi Chart Dashboard Admin (`AdminDistributionChart.tsx`)**:
  - Mencapai >98% kepatuhan palet warna brand: Siswa (`#982040`), Guru (`#260D14`), Rombel Kelas (`#B0284D`), dan Mata Pelajaran (`#28191D`).
  - Mengeliminasi warna hijau `#10B981` dan emas `#E5B869` dari visualisasi bar chart dan badge sistem.
- [x] **Perbaikan Visibilitas & Kontras Donut Chart Siswa (`SiswaProgressChart.tsx`)**:
  - Mengubah angka persentase tengah `"84%"` dan label `"TUNTAS"` menjadi teks putih kontras tinggi (`text-white font-black` & `text-rose-200/90 font-bold`) di atas kartu gelap.
  - Menyelaraskan warna slice chart dari hijau/emas ke palet wine (`#982040`, `#260D14`, `#B0284D`, `#FFE4E8`).
- [x] **Pembaruan Logo Veyora (`public/logo.png`)**:
  - Menghasilkan monogram "V" 512x512 RGBA dengan gradasi Crimson-Wine modern, menggantikan aset logo biru lama di Navbar, Sidebar, Login, dan Favicon.

### [SELESAI] Modern UI & Visual Polish (Beautification)
- [x] **Global CSS & Animasi**:
  - Utility classes: `.animate-fade-in`, `.animate-slide-in-right`, `.animate-pulse-glow`, `.card-hover`, `.card-interactive`.
  - Design tokens Veyora Wine palette: `#260D14` (Deep Wine Noir), `#28191D` (Plum Bordeaux), `#982040` (Crimson Carmine), `#FFF0F3` (Soft Rose Tint).
- [x] **Reusable UI Components**:
  - `components/ui/Skeleton.tsx` (`Skeleton`, `SkeletonCard`, `SkeletonTable`, `SkeletonChart`) untuk efek shimmer loading.
  - `components/ui/EmptyState.tsx` untuk visual feedback saat data kosong lengkap dengan action button.
  - `components/ui/DeleteDialog.tsx` modal konfirmasi hapus kustom menggantikan `window.confirm`.
- [x] **Global Dashboard Navigation**:
  - `components/dashboard/Sidebar.tsx`: Navigasi rounded-xl dengan left-accent active, logout button clean dengan hover merah.
  - `components/dashboard/Topbar.tsx`: Breadcrumb navigasi dinamis, search bar dengan shortcut `⌘K`, avatar inisial warna gradient dengan role pill badge.
- [x] **Landing Page Revamp**:
  - `HeroSection.tsx`: Background mesh gradient `#FAF7F8 → #FFF0F3`, animated pill badge, stats counter bar, mockup browser interactive dengan SVG bar chart.
  - `FeaturesSection.tsx`: Lucide icons nyata untuk tiap fitur 5 role, role pills selector, card hover glow + translate-y.
  - `FaqSection.tsx`: Smooth accordion transition, circular numbered badges.
  - `Footer.tsx`: CtaSection modern gradient crimson-wine, footer minimalis terpusat.
  - `Navbar.tsx`: Glassmorphism sticky backdrop, mobile drawer responsif.
- [x] **Dashboard Seluruh Role dengan Recharts Interaktif**:
  - `components/charts/AdminDistributionChart.tsx`: Bar Chart distribusi entitas akademik dengan custom tooltip dan cell colors.
  - `components/charts/GuruWeeklyActivityChart.tsx`: Area Chart gradient fill dengan tooltip per-day submission.
  - `components/charts/SiswaProgressChart.tsx`: Doughnut/Pie Chart penyelesaian modul dengan indikator persentase tuntas di tengah.
  - `components/charts/RoleSupervisionChart.tsx`: Composed Bar Chart (Capaian Riil vs Standar Target) untuk Kurikulum & Kepala Sekolah.
  - `lib/use-mounted.ts`: SSR-safe hydration hook via `useSyncExternalStore` mencegah flickering dan cascading renders.

### [SELESAI] Fitur Siswa: Ujian Online & Pengumpulan Tugas
- [x] **Pengerjaan Ujian Online Siswa (`app/dashboard/siswa/assessment/[id]/page.tsx`)**:
  - Fetch lembar soal riil via `GET /api/student/assessments/:id`.
  - Real-time countdown timer tersinkronisasi jadwal & durasi menit dengan peringatan visual dan auto-submit otomatis saat waktu habis.
  - Navigasi lembar nomor soal (indikator hijau terjawab vs abu-abu belum dijawab) dan lompat soal cepat.
  - Auto-scoring instan terintegrasi dengan `POST /api/student/assessments/:id/submit` serta tampilan kartu evaluasi skor hasil otomatis.
  - Opsi pemilihan mode pengerjaan di halaman daftar ujian (`Mode Modal` atau `Halaman Ujian Penuh`).
- [x] **Pengumpulan Tugas Siswa & File Upload (`app/dashboard/siswa/tugas/[id]/page.tsx`)**:
  - Drag-and-drop & file picker terhubung langsung ke `POST /api/upload` (limit 25MB).
  - Opsi tautan URL link alternatif (Google Drive, GitHub, dll).
  - Integrasi submit tugas riil ke `POST /api/student/tasks/:id/submit`.
  - Tampilan reaktif status tugas, waktu submit, nilai angka, dan feedback catatan guru.

### [SELESAI] Filter Lanjutan pada CrudPage (`components/admin/CrudPage.tsx`)
- [x] Penambahan arsitektur `ResourceFilter` dengan dropdown select dinamis.
- [x] Auto-fetch opsi remote dari API endpoint master data (misal `/api/admin/majors`, `/api/admin/classes`).
- [x] Filter interaktif aktif pada:
  - **Halaman Siswa (`/dashboard/admin/siswa`)**: Filter Kelas & Gender.
  - **Halaman Kelas (`/dashboard/admin/kelas`)**: Filter Tingkat (X, XI, XII) & Jurusan.
- [x] Tombol reset filter terpadu dan penyesuaian status EmptyState yang reaktif.

### [SELESAI] Monitoring Riil Kurikulum & Kepala Sekolah
- [x] `components/dashboard/RoleDashboard.tsx`:
  - Sinkronisasi metrik statistik langsung dari `GET /api/curriculum/monitoring` dan `GET /api/principal/monitoring`.
  - Tampilan indikator realtime status data sinkron.

---

## Verifikasi Kualitas
- TypeScript Check: `npx tsc --noEmit` -> **0 Error (Exit Code 0)**
- ESLint Check: `npm run lint` -> **0 Error / 0 Warning (Exit Code 0)**
