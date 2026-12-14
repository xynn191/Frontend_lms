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

### [SELESAI] Penjabaran Nama Guru Pengampu Mapel (Kurikulum & Kepala Sekolah)
- [x] **Penyederhanaan Tampilan & Rendering Defensif Guru Pengampu**:
  - Kolom **"Guru Pengampu"** pada tabel Rekapitulasi Pembelajaran per Mata Pelajaran disesuaikan untuk menampilkan nama guru pengampu secara bersih.
  - Menambahkan filtering defensif `(s.teachers || []).filter(t => t.teacher_name?.trim())` agar tidak merender elemen kosong jika nama belum terisi.
  - Jika 1 guru: Ditampilkan nama guru secara langsung (`t.teacher_name`).
  - Jika lebih dari 1 guru: Seluruh nama guru dijabarkan ke bawah per baris dengan bullet point (`• {t.teacher_name}`) sehingga tetap rapi dan mudah dibaca.
  - Jika belum ada penugasan guru (0) atau nama kosong: Otomatis menampilkan indikator `— Belum Ditugaskan`.
- [x] **Integrasi Antarmuka Kurikulum (`app/dashboard/kurikulum/laporan/page.tsx`)**:
  - Memperbarui tabel Section II Rekapitulasi Pembelajaran per Mata Pelajaran dengan tampilan nama guru pengampu yang bersih dan defensif.
- [x] **Integrasi Antarmuka Kepala Sekolah (`app/dashboard/kepala-sekolah/laporan/page.tsx`)**:
  - Menyelaraskan tabel Section III Rekapitulasi Pembelajaran per Mata Pelajaran di laporan Kepala Sekolah dengan format nama guru yang sama.
- [x] **Validasi & Verifikasi Build**:
  - `npm run build` sukses 100% (seluruh 39 rute statis & dinamis ter-generate sukses tanpa kendala).

---

### [SELESAI] Overhaul Konsistensi Light Mode & Dark Mode (Audit 15 Screenshot Defect)
- [x] **Audit Visual & Resolusi Defek (Light vs Dark Mode)**:
  - Menyelesaikan audit komprehensif terhadap 15 area bermasalah yang dilaporkan (meliputi teks putih di atas latar terang, kartu hitam obsidian di Light Mode, kartu putih *flashbang* di Dark Mode, serta teks gelap yang tidak terbaca di Dark Mode).
  - Mengonversi semua warna statis/hardcoded (`text-[#260D14]`, `text-[#574A4F]`, `bg-white`, `border-[#E8E2E4]`, `bg-[#FAF7F8]`) menjadi variabel CSS dinamis (`text-[var(--text-primary)]`, `text-[var(--text-secondary)]`, `bg-[var(--bg-card)]`, `border-[var(--border-subtle)]`, `bg-[var(--bg-app)]`, dan `.card`).
- [x] **Fase 1: Dashboard Overview Shell & Role Dashboards**:
  - `components/dashboard/RoleDashboard.tsx`: Container judul, deskripsi, stat value, dan KPI cards kini merespons tema aktif secara kontras (tanpa teks putih pudar di Light Mode).
  - `app/dashboard/admin/page.tsx`: Welcome title, subheader, stat card KPI, dan chart card title terkonfigurasi ke dual-token.
  - `app/dashboard/siswa/page.tsx`: Container chart capaian semester diubah dari hardcoded obsidian (`#18080C`) menjadi responsive card yang terang di Light Mode dan elegan di Dark Mode.
- [x] **Fase 2: Master Data & CRUD Table (`components/admin/CrudPage.tsx`)**:
  - Mengubah kontainer tabel dari hardcoded obsidian glass (`bg-[#16080B]/70`) menjadi responsive card (`bg-[var(--bg-card)] dark:bg-[#16080B]/70 border-[var(--border-subtle)]`).
  - Mengadaptasi header tabel (thead), baris data (tbody), sel teks, badge, input pencarian, dan pagination controls agar kontras tinggi di kedua mode.
- [x] **Fase 3: Halaman Siswa (Materi, Tugas, Assessment)**:
  - `app/dashboard/siswa/materi/page.tsx` & `[id]/page.tsx`: Mengganti card putih solid menjadi `.card`, preview screenshot lightbox menyesuaikan kartu tema.
  - `app/dashboard/siswa/tugas/page.tsx` & `[id]/page.tsx`: Modal pengumpulan tugas, instruksi, dan status pengumpulan diselaraskan ke tema dual-mode.
  - `app/dashboard/siswa/assessment/page.tsx` & `[id]/page.tsx`: Lembar ujian, daftar nomor soal, top bar waktu berjalan, dan card hasil evaluasi nilai diselaraskan agar tidak lagi menimbulkan efek *flashbang* di Dark Mode.
- [x] **Fase 4: Halaman Guru (Kelas, Mapel, Materi, Tugas, Assessment, Nilai)**:
  - `app/dashboard/guru/kelas/page.tsx`: Card kelas terkonfigurasi `.card` dengan border subtle.
  - `app/dashboard/guru/mapel/page.tsx`: Card mata pelajaran dan badge kurikulum responsive.
  - `app/dashboard/guru/materi/page.tsx`: Card modul dan form modal tambah materi diselaraskan.
  - `app/dashboard/guru/tugas/page.tsx`: Card penugasan siswa diselaraskan.
  - `app/dashboard/guru/assessment/page.tsx`: Card kuis & ujian online diselaraskan.
  - `app/dashboard/guru/nilai/page.tsx`: Filter bar, tab navigasi, dan 3 tabel nilai (Ringkasan, Assessment, Tugas) diselaraskan ke tema aktif.
- [x] **Fase 5: Monitoring Kurikulum & Kepala Sekolah**:
  - `app/dashboard/kurikulum/monitoring-guru/page.tsx`, `monitoring-akademik/page.tsx`, `laporan/page.tsx`: Metrik kualitatif, grafik capaian, dan tabel supervisi diselaraskan.
  - `app/dashboard/kepala-sekolah/monitoring-guru/page.tsx`: Supervisi dewan guru dan tabel keaktifan diselaraskan.
  - `app/dashboard/kepala-sekolah/monitoring-siswa/page.tsx`: Sebaran jurusan dan tabel nilai siswa diselaraskan.
  - `app/dashboard/kepala-sekolah/laporan/page.tsx`: Dokumen laporan eksekutif dan kop surat terkonfigurasi ke dual-mode (dan tetap bersih saat dicetak/PDF).
- [x] **Validasi & Verifikasi Build**:
  - `npm run build` berhasil 100% (39/39 rute statis & dinamis ter-generate sukses tanpa kendala).

---

### [SELESAI] Fitur Switch Light Mode & Dark Mode di Seluruh Halaman Aplikasi
- [x] **Pondasi Tema & State Management (`lib/theme-context.tsx`, `components/ui/ThemeToggle.tsx`)**:
  - Mengimplementasikan `ThemeProvider` berbasis React Context dengan dukungan state `"light"` dan `"dark"`.
  - Persistensi preferensi tema pada `localStorage` (key: `veyora_theme`) dan deteksi otomatis OS (`prefers-color-scheme`).
  - Menghindari *hydration mismatch* menggunakan safe mounting via `useSyncExternalStore`.
  - Membuat komponen switcher `ThemeToggle` dengan animasi ikon Sun (saat Dark Mode) dan Moon (saat Light Mode) berputar dinamis.
- [x] **Token CSS Dual-Mode & Penyesuaian Glassmorphism (`app/globals.css`)**:
  - **Light Mode (`:root`)**: Mengikuti desain sebelum background crimson: kanvas Pearl White (`#FAF7F8`), kartu putih solid (`#FFFFFF`), border halus (`#E8E2E4`), teks Deep Charcoal Wine (`#1F1518`), aksen Crimson Carmine (`#982040`), dan Champagne Gold (`#D4A355`).
  - **Dark Mode (`html.dark`)**: Mempertahankan estetika *Deep Obsidian Noir* (`#0A0306`), *Dark Wine Glassmorphism*, *specular rim lights*, dan *ambient nebula glow*.
  - Mengonfigurasi adaptasi otomatis utility classes: `.card`, `.glass-panel`, `.glass-card`, `.glass-pill`, `.glass-input`, `.glass-btn-secondary`, `.card-gold-glass`, dan `.text-metallic-liquid`.
  - Menyembunyikan elemen pencahayaan atmosferik `.ambient-nebula` pada mode Light agar tampilan tetap bersih dan jernih.
- [x] **Pencegahan Kedipan Layar (*Anti-Flicker Script*) (`app/layout.tsx`)**:
  - Menambahkan inline script di `<head>` untuk mengevaluasi `localStorage` dan class `dark` sebelum rendering DOM, menjamin pengalaman pengguna *zero-flicker*.
- [x] **Integrasi Antarmuka Komprehensif**:
  - **Landing Page**: Menempatkan `ThemeToggle` di [Navbar.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/landing/Navbar.tsx) (desktop & mobile drawer). Menyesuaikan [HeroSection.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/landing/HeroSection.tsx), [FeaturesSection.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/landing/FeaturesSection.tsx), [FaqSection.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/landing/FaqSection.tsx), dan [Footer.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/landing/Footer.tsx).
  - **Dashboard Shell (Semua Role)**: Menempatkan `ThemeToggle` di [Topbar.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/dashboard/Topbar.tsx) sebelah notifikasi & Command Palette `⌘K`. Menyesuaikan [DashboardLayoutWrapper.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/dashboard/DashboardLayoutWrapper.tsx) dan [Sidebar.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/dashboard/Sidebar.tsx).
  - **Portal & Modal Login**: Menambahkan `ThemeToggle` di [app/login/page.tsx](file:///Users/ganiutomo/lms/Frontend_lms/app/login/page.tsx), [LoginModal.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/auth/LoginModal.tsx), dan menyesuaikan [LoginForm.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/auth/LoginForm.tsx).
  - **Komponen Shared**: Menyesuaikan tabel dan modal dialog di [CrudPage.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/admin/CrudPage.tsx), [DeleteDialog.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/ui/DeleteDialog.tsx), [CommandPalette.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/dashboard/CommandPalette.tsx), dan [NotificationPopover.tsx](file:///Users/ganiutomo/lms/Frontend_lms/components/dashboard/NotificationPopover.tsx).
- [x] **Verifikasi & Validasi**:
  - `npx tsc --noEmit` sukses dengan 0 error.
  - `npm run build` sukses mengompilasi seluruh 39 rute tanpa kendala.

---

### [SELESAI] Auto-Scroll Pill Navigasi Role (Mobile 10 Detik) & Sinkronisasi Kartu Fitur (`FeaturesSection.tsx`)
- [x] **Auto-Scroll Mulus pada Perangkat Mobile**:
  - Mengimplementasikan `navContainerRef` dan `buttonRefs` dengan penghitungan offset tengah dinamis (`targetScroll = btnLeft - containerWidth / 2 + btnWidth / 2`).
  - Menggunakan native `scrollTo({ behavior: "smooth" })` sehingga pill role yang sedang aktif selalu terpusat otomatis di layar ponsel/mobile.
- [x] **Timer Rotasi Otomatis 10 Detik & Pause Ergonomis**:
  - Mengonfigurasi interval pergantian role setiap 10.000 ms (10 detik) secara berputar (*looping* 5 peran institusi: Administrator $\rightarrow$ Guru Pengajar $\rightarrow$ Siswa $\rightarrow$ Tim Kurikulum $\rightarrow$ Kepala Sekolah).
  - Menyediakan penanganan interaksi ramah pengguna: saat pengguna mengklik pill secara manual, timer 10 detik di-reset kembali dari 0 agar pengguna memiliki waktu penuh membaca konten yang dipilih.
  - Menambahkan listener `onMouseEnter` dan `onMouseLeave` untuk mem-pause rotasi otomatis ketika kursor berada di atas area section.
- [x] **Sinkronisasi Grid Kartu Fitur dengan Transisi Animasi**:
  - Kartu fitur pada container `grid md:grid-cols-3 gap-6 lg:gap-8` secara otomatis berganti sesuai peran yang sedang aktif.
  - Menambahkan `key={activeRole}` dengan utility `.animate-fade-in` agar transisi perubahan konten 3 kartu berlangsung mulus dan memanjakan mata (*anti-jarring*).
  - Menambahkan aksen garis tipis Champagne Gold aktif di bagian bawah pill sebagai indikator visual peran yang sedang ditampilkan.
- [x] Verifikasi build: `npx tsc --noEmit` dan `npm run build` sukses 100% dengan 0 error.

---

### [SELESAI] Hidden Role "Superadmin" (Pusat Tata Kelola Pengguna Tanpa Master Data)
- [x] **Identitas & Perlindungan Hidden Feature (`components/landing/*`)**:
  - Memastikan role Superadmin tetap bersifat **Hidden Role** (rahasia/tersembunyi): tidak ditampilkan di Navbar, Hero Section, maupun Role Navigation Landing Page. Landing page tetap menampilkan 5 role publik institusi (Admin, Guru, Siswa, Kurikulum, Kepsek).
  - Akses Superadmin dilakukan melalui gerbang login standar (`/login`). Saat token JWT mengembalikan `role: "superadmin"`, sistem otomatis mengarahkan pengguna ke `/dashboard/superadmin`.
- [x] **Konfigurasi Auth & Navigasi Sidebar (`lib/auth.ts`, `lib/menu-config.ts`, `components/dashboard/CommandPalette.tsx`)**:
  - Mendaftarkan `"superadmin"` pada `roles`, `dashboardByRole`, dan fungsi deteksi rute `roleFromPathname`.
  - Membuat grup menu khusus `superadminMenus`:
    - **Overview**: Dashboard Superadmin (`/dashboard/superadmin`)
    - **Manajemen Pengguna**: Administrator (`/dashboard/superadmin/admin`), Siswa (`/dashboard/superadmin/siswa`), Guru (`/dashboard/superadmin/guru`), Kurikulum (`/dashboard/superadmin/kurikulum`), Kepala Sekolah (`/dashboard/superadmin/kepsek`).
    - **Pemberian Batasan**: Seluruh menu Master Data (Jurusan, Kelas, Mata Pelajaran, Penugasan Guru) ditiadakan secara total dari navigasi Superadmin.
  - Memperbarui `CommandPalette.tsx` dengan shortcut navigasi khusus Superadmin (`⌘K / Ctrl+K`).
- [x] **Dashboard Command Center Superadmin (`app/dashboard/superadmin/page.tsx`)**:
  - Header beraksen Champagne Gold dengan badge `"Superadmin Command Center"` & `"Hidden Role"`.
  - 5 Kartu KPI Kaca Cair (*Liquid Glass Cards*): Total Administrator (Gold Glass), Total Guru (Carmine Glass), Total Siswa (Emerald Glass), Total Kurikulum (Sky Glass), dan Total Kepala Sekolah (Purple Glass).
  - Banner agregasi total pengguna terdaftar sekolah serta quick action cards ke masing-masing modul pengelolaan akun.
- [x] **Halaman CRUD Pengguna Khusus Superadmin (`app/dashboard/superadmin/*`)**:
  - `admin/page.tsx`: Manajemen akun Administrator sekolah baru via endpoint `/superadmin/admins`.
  - `siswa/page.tsx`: Manajemen data siswa seluruh rombel via endpoint `/admin/students`.
  - `guru/page.tsx`: Manajemen data guru dan NIP via endpoint `/admin/teachers`.
  - `kurikulum/page.tsx`: Manajemen akun kurikulum via endpoint `/admin/curriculums`.
  - `kepsek/page.tsx`: Manajemen akun kepala sekolah via endpoint `/admin/principals`.
- [x] **Verifikasi Kompilasi & Tipe Data**:
  - `npx tsc --noEmit` sukses dengan 0 error.
  - `npm run build` sukses mengompilasi seluruh 39 rute aplikasi (termasuk 6 rute baru Superadmin).

---

### [SELESAI] Penerapan Penuh Font Clash Display di Seluruh Halaman Aplikasi (All Pages)
- [x] **Integrasi Font Global (`app/layout.tsx`, `app/globals.css` & `DESIGN.md`)**:
  - Menetapkan **`Clash Display`** (bobot 400 Regular, 500 Medium, 600 SemiBold, 700 Bold) sebagai font utama (`--font-sans` dan `--font-display`) secara universal di seluruh 33 routes aplikasi.
  - Memuat stylesheet Fontshare secara langsung via `<link rel="stylesheet">` pada `<head>` di `app/layout.tsx` dan `@import` di `app/globals.css`.
  - Mengonfigurasi `body`, `h1`-`h6`, `page-title`, `section-title`, `card-title`, tombol kontrol, navigasi, tabel, modal, dan kartu metrik statistik agar menampilkan keanggunan *Clash Display*.
  - Menyiapkan `Plus Jakarta Sans` sebagai layer cadangan (*fallback legibility layer*).
- [x] **Cakupan Halaman yang Terintegrasi**:
  - Halaman Publik: Landing Page (`/`), Portal Login (`/login`).
  - Halaman Dashboard Admin: Overview, Siswa, Guru, Kelas, Jurusan, Mapel, Kurikulum, Kepsek, Penugasan.
  - Halaman Dashboard Guru: Overview, Materi, Tugas, Assessment, Rekap Nilai, Kelas, Mapel.
  - Halaman Dashboard Siswa: Overview, Materi & Detail Modul, Tugas & Detail Pengumpulan, Ujian Online (Assessment).
  - Halaman Supervisi Eksekutif: Dashboard Kurikulum & Monitoring Guru, Dashboard Kepala Sekolah & Supervisi Akademik.
- [x] **Verifikasi Mutu & Produksi**:
  - `npx tsc --noEmit` &rarr; **0 error (Exit Code 0)**.
  - `npm run lint` &rarr; **0 error / 0 warning (Exit Code 0)**.
  - `npm run build` &rarr; **33/33 route terkompilasi sukses (Exit Code 0)**.

### [SELESAI] Penerapan Uji Coba Font Clash Display pada Landing Page
- [x] **Integrasi Fontshare CDN Langsung (`app/layout.tsx`, `app/globals.css` & `DESIGN.md`)**:
  - Mengimpor font **`Clash Display`** (bobot 400, 500, 600, 700) dari Fontshare API via `<link rel="stylesheet">` pada `<head>` di `app/layout.tsx` dan `@import` di `app/globals.css`.
  - Memperbarui token `@theme inline`: `--font-sans` dan `--font-display` diarahkan langsung ke `'Clash Display', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`.
  - Mengatur `body`, `h1`-`h6`, `.font-display`, `.heading-display`, `.page-title`, `.section-title`, `.card-title` sehingga ketika di-inspect via browser DevTools, `.font-sans` langsung merefleksikan **`Clash Display`** sebagai font utama.
- [x] **Verifikasi Kualitas**:
  - `npx tsc --noEmit` &rarr; **0 error (Exit Code 0)**.
  - `npm run lint` &rarr; **0 error / 0 warning (Exit Code 0)**.
  - `npm run build` &rarr; **33/33 route terkompilasi sukses (Exit Code 0)**.

### [SELESAI] Penerapan Uji Coba Font Space Grotesk pada Landing Page
- [x] **Integrasi Font Google (`app/globals.css` & `DESIGN.md`)**:
  - Mengimpor font **`Space Grotesk`** (bobot 500, 600, 700) dipadukan dengan **`Plus Jakarta Sans`** (bobot 400, 500, 600, 700).
  - Memperbarui token `@theme inline`: `--font-display` diarahkan ke `'Space Grotesk', 'Plus Jakarta Sans', sans-serif` dan `--font-sans` ke `'Plus Jakarta Sans'`.
  - Mengatur `h1`-`h6`, `.font-display`, `.heading-display`, `.page-title`, `.section-title`, `.card-title` dengan `letter-spacing: -0.03em` untuk menampilkan proporsi tajam dan nuansa *cyber-tech luxury*.
- [x] **Verifikasi Kualitas**:
  - `npx tsc --noEmit` &rarr; **0 error (Exit Code 0)**.
  - `npm run lint` &rarr; **0 error / 0 warning (Exit Code 0)**.
  - `npm run build` &rarr; **33/33 route terkompilasi sukses (Exit Code 0)**.

### [SELESAI] Penerapan Dual-Font System (Outfit + Plus Jakarta Sans) pada Landing Page
- [x] **Integrasi Font Google (`app/globals.css` & `DESIGN.md`)**:
  - Mengimpor font **`Outfit`** (bobot 500, 600, 700, 800, 900) dan **`Plus Jakarta Sans`** (bobot 400, 500, 600, 700) via Google Fonts CDN.
  - Memperbarui konfigurasi `@theme inline` di Tailwind CSS v4: `--font-sans` dipetakan ke `Plus Jakarta Sans` dan `--font-display` ke `Outfit`.
  - Menerapkan aturan tipografi dasar: seluruh elemen judul (`h1`-`h6`) dan metrik angka menggunakan `Outfit`, sedangkan seluruh teks isi, deskripsi, tombol, dan navigasi menggunakan `Plus Jakarta Sans`.
- [x] **Penyelarasan Komponen Landing Page (`components/landing/*`)**:
  - `Navbar.tsx`: Brand title "Veyora" menggunakan `font-display` (`Outfit` font weight 900).
  - `HeroSection.tsx`: Judul raksasa metallic liquid menggunakan `Outfit`, angka metrik statistik (500+, 45.000+, 99.9%) menggunakan `font-display tracking-tight`, dan subtitle deskripsi menggunakan `Plus Jakarta Sans`.
  - `FeaturesSection.tsx`, `FaqSection.tsx`, `Footer.tsx`: Seluruh judul section, accordion FAQ, dan kartu bento otomatis menampilkan kurva `Outfit` yang selaras dengan material *liquid glass*.
- [x] **Verifikasi Kualitas**:
  - `npx tsc --noEmit` &rarr; **0 error (Exit Code 0)**.
  - `npm run lint` &rarr; **0 error / 0 warning (Exit Code 0)**.
  - `npm run build` &rarr; **33/33 route terkompilasi sukses (Exit Code 0)**.

### [SELESAI] Transformasi UI/UX Menyeluruh "Obsidian Wine & Liquid Glass" (Glassmorphism 2.0)
- [x] **Fondasi Desain & Token CSS (`app/globals.css` & `DESIGN.md`)**:
  - Memperbarui palet warna root ke tema **Deep Obsidian Wine**: kanvas utama `#0A0306`, kartu kaca gelap `rgba(28, 10, 16, 0.65)` dengan `backdrop-blur-2xl`, pendaran ambient crimson wine (`#982040`) dan champagne gold (`#E5B869`).
  - Menambahkan kelas utilitas Liquid Glass: `.glass-panel`, `.glass-card`, `.glass-pill`, `.glass-btn-primary`, `.glass-btn-secondary`, `.glass-input`, `.card-gold-glass`, dan `.text-metallic-liquid`.
  - Menerapkan prinsip *Anti-Eye-Strain*: seluruh teks isi bacaan, tabel, soal, dan materi dipertahankan **padat (solid)** menggunakan *Crisp Crystal White* (`#FFFFFF`) dan *Soft Platinum* (`#E2D9DC`) dengan kontras tajam $\ge 7:1$ (melebihi WCAG AAA).
- [x] **Landing Page Revamp (`app/page.tsx` & `components/landing/*`)**:
  - `Navbar.tsx`: Berubah menjadi *Floating Liquid Island Navbar* dengan pendaran border specular, logo bercahaya emas, navigasi kontras, dan tombol CTA kaca rubi.
  - `HeroSection.tsx`: Latar nebula wine/gold dinamis, tipografi judul raksasa logam cair (*liquid metallic gradient*), tombol aksi kaca cair berdimensi, dan mockup browser dashboard 3D berkilau.
  - `FeaturesSection.tsx`: Bento grid lempengan kaca gelap 5 peran sekolah dengan tab role switcher berbentuk pil kaca.
  - `FaqSection.tsx`: Accordion frosted glass melayang dengan animasi pegas halus dan chevron emas.
  - `Footer.tsx`: Glowing liquid chamber banner dan footer obsidian minimalis.
- [x] **Login Portal Revamp (`app/login/page.tsx` & `components/auth/*`)**:
  - Kanvas halaman login bertransformasi ke `#0A0306` obsidian dengan ambient pendaran wine.
  - Panel kanan login dan form modal mengadopsi lempengan kaca gelap berembun (`glass-panel`) dan form kontrol kaca semi-transparan (`glass-input`).
- [x] **Navigasi & Shell Dashboard Global (`components/dashboard/*`)**:
  - `Sidebar.tsx`: Latar kaca gelap obsidian (`#0F0407`/90 + backdrop-blur) dengan active menu pill kaca rubi dan gold accent strip.
  - `Topbar.tsx`: Header melayang transparan, kotak pencarian ⌘K pil kaca cair dengan shortcut badge emas, lonceng notifikasi kaca, dan profil pill berelemen emas.
  - `DashboardLayoutWrapper.tsx`: Kanvas dashboard berlatar `#0A0306` lengkap dengan ambient light nebula.
  - `CommandPalette.tsx` & `NotificationPopover.tsx`: Modal popover berbalut dark liquid glass dengan kontras teks tajam.
  - `RoleDashboard.tsx`: Seluruh metrik KPI kurikulum dan kepala sekolah diperbarui dengan styling kaca gelap dan kartu emas unggulan.
- [x] **Penyelarasan Seluruh Halaman Dashboard & Data Master**:
  - `app/dashboard/admin/page.tsx`: Header kontras tinggi, 4 stat cards (Featured Gold Glass, Liquid Wine, Dark Glass Rombel & Mapel), widget distribusi Recharts dengan warna neon kontras, dan sistem ringkasan kaca gelap.
  - `app/dashboard/guru/page.tsx`: Workspace pendidik badge emas, 6 kartu metrik kaca gelap, grafik Recharts keaktifan mingguan area emas-wine, dan grid rombel diampu berbahan `.glass-card`.
  - `app/dashboard/siswa/page.tsx`: Kartu progres belajar per mapel, donat ring Recharts bernuansa emas-wine, checklist target mingguan `.card-gold-glass`, dan daftar modul mapel & tugas mendatang kaca gelap.
  - `components/charts/*` (`AdminDistributionChart`, `GuruWeeklyActivityChart`, `RoleSupervisionChart`, `SiswaProgressChart`): Tooltip dirombak menjadi dark liquid glass (`#16080B`/95 + border specular putih), garis kisi Cartesiangrid transparan halus, label sumbu platinum, dan cursor sorotan wine.
  - `components/admin/CrudPage.tsx`: Komponen master data admin (Siswa, Guru, Kelas, Jurusan, Mapel, Kurikulum, Kepsek) diperbarui total: header kaca, filter dropdown gelap serasi, sticky thead wine gelap, baris tabel transparan dengan border hover emas, pagination beraksen emas-wine, serta modal form dialog kaca gelap.
  - `components/ui/DeleteDialog.tsx`, `EmptyState.tsx`, `Skeleton.tsx`: Diperbarui agar serasi dengan material kaca obsidian gelap.
- [x] **Verifikasi Kualitas & Produksi**:
  - `npx tsc --noEmit` &rarr; **0 error (Exit Code 0)**.
  - `npm run lint` &rarr; **0 error / 0 warning (Exit Code 0)**.
  - `npm run build` &rarr; **Sukses membangun seluruh 33 routes aplikasi tanpa peringatan**.

### [SELESAI] Perbaikan Assessment Siswa, Multi-File & Screenshot Tugas Guru, dan Notifikasi Per-Role
- [x] **Perbaikan Crash Halaman Assessment Siswa (`TypeError: Cannot read properties of undefined (reading 'StartTime')`)**:
  - `app/dashboard/siswa/assessment/page.tsx`: Mengimplementasikan helper `getAssessmentData()` untuk membaca data ujian baik yang berbentuk embedded/flat struct Go JSON (`item.StartTime`, `item.Title`, dll.) maupun nested JSON (`item.Assessment.StartTime`).
  - `app/dashboard/siswa/assessment/[id]/page.tsx`: Mengimplementasikan `getAssessmentDetail()` untuk mengekstrak `StartTime`, `EndTime`, `Title`, dan `Questions` secara aman tanpa melempar runtime exception saat struktur respon API berubah.
- [x] **Dukungan Multi-File & Tangkapan Layar (Screenshot Paste) pada Pembuatan Tugas Guru (100% Identik dengan Tambah Materi)**:
  - `app/dashboard/guru/tugas/page.tsx`:
    - Menyeragamkan seluruh antarmuka modal form "Buat Tugas Baru" menjadi 100% identik dengan "Tambah Materi Baru":
      - Header modal: gradien halus `from-white to-[#FAF7F8]` dengan subjudul deskriptif dan tombol silang wine.
      - Tipografi & label: `text-xs font-bold uppercase tracking-wider text-[#574A4F]`.
      - Dropzone interaktif: ikon `UploadCloud`, teks panduan *"Tarik & lepas file ke sini, atau pilih dari perangkat"*, penanda badge `Ctrl+V Siap paste dari clipboard`, serta listener `onPaste` langsung dari clipboard (`Ctrl+V` / `Cmd+V`).
      - Dukungan multi-file otomatis via endpoint `/upload` (maksimal 25MB per berkas).
      - Galeri preview thumbnail untuk gambar/screenshot dengan badge emas `Screenshot`, chip berkas dokumen PDF/Office, tautan *"Lihat"*, dan tombol hapus individual.
      - Kontainer modal scrollable `overflow-y-auto flex-1` mencegah overflow pada layar laptop/desktop.
    - Menghapus stale dev bundle cache di `.next` agar perubahan form langsung ter-render segar di browser pengguna.
- [x] **Galeri Lampiran & Lightbox Zoom pada Detail Tugas Siswa (`siswa/tugas/[id]`)**:
  - `app/dashboard/siswa/tugas/[id]/page.tsx`:
    - Parsing multi-lampiran dari guru menggunakan `parseAttachmentPayload()`.
    - Tampilan galeri tangkapan layar responsif dengan efek zoom modal (lightbox popup) saat diklik untuk memudahkan siswa membaca petunjuk visual/screenshot soal.
    - Tombol download rapi untuk file dokumen non-gambar.
- [x] **Isolasi Notifikasi Ketat Sesuai Role (Role-Based Notification Isolation)**:
  - `components/dashboard/Topbar.tsx`: Membatasi penampilan ikon lonceng notifikasi hanya untuk role **Guru** dan **Siswa**. Untuk role **Admin**, **Kurikulum**, dan **Kepala Sekolah**, ikon notifikasi tidak ditampilkan sama sekali.
  - `components/dashboard/NotificationPopover.tsx`:
    - **Siswa**: Hanya menerima dan menampilkan notifikasi kategori **Materi**, **Tugas**, dan **Assessment**. Dilengkapi tab filter khusus (*Semua, Materi, Tugas, Assessment*).
    - **Guru**: Hanya menerima notifikasi saat ada siswa yang menyelesaikan pengumpulan tugas atau ujian online, dikelompokkan secara rapi berdasarkan **Kelas yang diajar** (misal: *X RPL 1*, *XI TKJ 2*, *XII RPL 1*), nama siswa, dan tautan langsung ke halaman penilaian.
- [x] **Verifikasi Kualitas**:
  - `npx tsc --noEmit` &rarr; **0 error (Exit Code 0)**.
  - `npm run lint` &rarr; **0 error / 0 warning (Exit Code 0)**.
  - `npm run build` (`next build --webpack`) &rarr; **Sukses mengompilasi 33/33 route dalam 3.5 detik**.

### [SELESAI] Optimasi Loading, Pusat Notifikasi, Command Palette ⌘K & 100% Wine Design System
- [x] **Optimasi Kecepatan Loading & Bundle Size (Tahap 1)**:
  - `next.config.ts`: Konfigurasi `experimental.optimizePackageImports` untuk `["lucide-react", "recharts"]`, `compress: true`, dan `poweredByHeader: false`.
  - `components/admin/CrudPage.tsx`: Mengganti top-level import `xlsx` dengan dynamic import `await import("xlsx")` pada `downloadTemplate` dan `importExcel`, memotong bundle initial load hingga $\approx 1\,\text{MB}$.
  - `lib/api.ts`: Mengintegrasikan lightweight memory cache (TTL 10 detik) untuk request `GET` data master, mengeliminasi flicker dan spinner loading saat navigasi antar menu/tab. Otomatis membersihkan cache saat terjadi mutasi (`POST`, `PUT`, `DELETE`, `PATCH`).
  - `app/layout.tsx` & `app/globals.css`: Mengoptimalkan font fallback offline-resilient tanpa dependensi network eksternal saat build.
- [x] **Pusat Notifikasi Terpadu / Notification Center (Tahap 2 - Mandat Section 6-9 PROJECT_REQUIREMENTS)**:
  - `components/dashboard/NotificationPopover.tsx`: Popover notifikasi interaktif di Topbar dengan ikon `Bell`, badge unread pulsating, filter tab ("Semua" & "Belum Dibaca"), persistensi `localStorage`, dan konten notifikasi kontekstual untuk masing-masing role (Guru, Siswa, Kurikulum, Kepala Sekolah, Admin).
- [x] **Global Command Palette ⌘K Interaktif (Tahap 3)**:
  - `components/dashboard/CommandPalette.tsx`: Modal dialog floating berbasis portal yang dapat dipicu lewat shortcut keyboard `⌘K` / `Ctrl+K` atau dengan mengklik search bar Topbar. Mendukung pencarian cepat instan, navigasi keyboard (`↑`, `↓`, `Enter`, `ESC`), dan isolasi menu sesuai role aktif.
- [x] **Harmonisasi Visual 100% Wine Design System (Tahap 4)**:
  - Menghapus seluruh sisa warna slate legacy (`#0F172A`, `#475569`, `#64748B`, `#F8FAFC`, `#E2E8F0`) di 12 file inti (`guru/kelas`, `guru/mapel`, `guru/nilai`, `guru/tugas`, `siswa/materi`, `siswa/tugas`, `siswa/assessment`, `components/ui/DeleteDialog.tsx`, dll.) dan menggantinya dengan token resmi Wine Design System (`#260D14`, `#574A4F`, `#9C8E93`, `#FAF7F8`, `#E8E2E4`).
- [x] **Verifikasi Kualitas**:
  - `npx tsc --noEmit` &rarr; **0 error (Exit Code 0)**.
  - `npm run lint` &rarr; **0 error / 0 warning (Exit Code 0)**.
  - `npm run build` &rarr; **Sukses membangun 33/33 route produksi dalam 6.5 detik**.

---

### [SELESAI] Eliminasi 403 Forbidden & Standardisasi Endpoint RBAC Kurikulum dan Kepala Sekolah
- [x] **Eliminasi Pemanggilan Route Admin (`/admin/*`) pada Dashboard Non-Admin**:
  - `app/dashboard/kurikulum/monitoring-guru/page.tsx`: Menghapus fetch `GET /admin/teachers` (yang memicu 403 Forbidden). Kini data diperoleh langsung dari payload terpadu `GET /curriculum/monitoring` yang memuat array `teacher_activity` (nama guru, NIP, jumlah mapel diampu, modul diterbitkan, dan tugas dibuat).
  - `app/dashboard/kurikulum/monitoring-akademik/page.tsx`: Mengalihkan endpoint master kelas & mapel dari `/admin/classes` dan `/admin/subjects` ke `/curriculum/classes` dan `/curriculum/subjects`.
  - `app/dashboard/kepala-sekolah/monitoring-siswa/page.tsx`: Mengalihkan endpoint master kelas & mapel dari `/admin/classes` dan `/admin/subjects` ke `/principal/classes` dan `/principal/subjects`.
- [x] **Penyempurnaan UI Supervisi Guru Kurikulum**:
  - Tabel menampilkan metrik kinerja pedagogik per guru: NIP, Nama, Mapel Diampu, Modul Diterbitkan, Tugas Dibuat, dan status keaktifan ("Aktif Mengajar" vs "Belum Ada Materi") dengan visual Wine Design System.
- [x] **Verifikasi Kualitas**:
  - `npx tsc --noEmit` &rarr; 0 error.
  - `npm run lint` &rarr; 0 error / 0 warning.

---

### [SELESAI] Pembangunan 6 Halaman Monitoring & Laporan Kurikulum dan Kepala Sekolah
- [x] **Pemberantasan 6 Broken Links (404) di Navigasi Sidebar**:
  * `app/dashboard/kurikulum/monitoring-guru/page.tsx`: Monitoring keaktifan penerbitan modul & tugas oleh dewan guru beserta stat cards dan filter pencarian.
  * `app/dashboard/kurikulum/monitoring-akademik/page.tsx`: Tab 1 untuk Keterisian Silabus & Progres Rombel; Tab 2 untuk **Nilai Siswa** (memenuhi mandat Section 3 PROJECT_REQUIREMENTS.md) dengan filter kelas & mapel.
  * `app/dashboard/kurikulum/laporan/page.tsx`: Laporan resmi evaluasi kurikulum akademik dengan KPI makro, rekap mapel/rombel, dan fitur cetak/simpan PDF ber-kop resmi.
  * `app/dashboard/kepala-sekolah/monitoring-guru/page.tsx`: Supervisi eksekutif manajerial terhadap efektivitas tenaga pendidik.
  * `app/dashboard/kepala-sekolah/monitoring-siswa/page.tsx`: Tab 1 untuk Sebaran Jurusan & Kepadatan Siswa; Tab 2 untuk **Nilai Siswa** dengan transparansi penuh bagi pimpinan sekolah.
  * `app/dashboard/kepala-sekolah/laporan/page.tsx`: Dokumen laporan eksekutif mutu pendidikan dengan stempel/tanda tangan resmi dan tombol cetak PDF.
- [x] **Kepatuhan Desain (Wine Design System & 60-25-15 Rule)**:
  * Menggunakan token resmi: Wine Noir `#260D14`, Crimson `#982040`, kanvas `#FAF7F8`/`#FFFFFF`, serta aksen Champagne Gold (`.card-gold`, `.badge-gold`, predikat nilai $\ge 85$).
- [x] **Verifikasi Kualitas**:
  * `npx tsc --noEmit` &rarr; 0 error.
  * `npm run lint` &rarr; 0 error / 0 warning.

### [SELESAI] Fitur Edit Email pada CRUD User Admin (Siswa, Guru, Kurikulum, Kepsek)
- [x] **Dukungan Edit Email di Form Modal (`components/admin/CrudPage.tsx`)**:
  * Menambahkan utilitas `getNestedValue` untuk membaca dot-notation path (seperti `User.Email`) dari objek data profil pengguna saat modal edit dibuka.
  * Form modal kini merender nilai default email lama secara presisi pada input email.
  * Menambahkan `key={editing ? 'edit-' + editing.ID : 'create'}` pada elemen `<form>` agar state form bersih dan ter-reset sempurna saat berpindah antar data atau mode tambah.
- [x] **Aktivasi Kolom Email pada Seluruh Halaman CRUD Pengguna**:
  * `app/dashboard/admin/siswa/page.tsx`: Melepaskan flag `createOnly: true` pada field email sehingga dapat diubah saat modal edit dibuka.
  * `app/dashboard/admin/guru/page.tsx`: Melepaskan flag `createOnly: true` pada field email.
  * `app/dashboard/admin/kurikulum/page.tsx`: Melepaskan flag `createOnly: true` pada field email.
  * `app/dashboard/admin/kepsek/page.tsx`: Melepaskan flag `createOnly: true` pada field email.
- [x] **Verifikasi Kualitas**:
  * `npx tsc --noEmit` &rarr; 0 error.
  * `npm run lint` &rarr; 0 error / 0 warning.

### [SELESAI] Penyempurnaan Template Excel & Impor Massal CRUD User (Siswa, Guru, Kurikulum, Kepsek)
- [x] **Smart Header & Alias Matching (`components/admin/CrudPage.tsx`)**:
  * Menambahkan kamus alias dan pencocokan case-insensitive/trimmed untuk semua kolom (e.g. `Kelas`, `class_id`, `Nama Lengkap`, `Jenis Kelamin`, `No HP`, dll.).
- [x] **Resolusi Otomatis Kolom Kelas (`class_id`)**:
  * Mendukung input berupa ID angka riil maupun **Nama Kelas teks** (e.g. *"X RPL 1"*, *"XII TKJ 2"*). Sistem otomatis memetakan nama kelas ke ID kelas yang sesuai dari daftar aktif sekolah.
  * Menampilkan pesan ramah jika nama kelas tidak ditemukan beserta daftar nama kelas yang tersedia.
- [x] **Resolusi Otomatis Gender & Nilai Default**:
  * Menormalisasi variasi input: *"Laki-laki"*, *"Pria"*, *"L"* &rarr; `"L"`, serta *"Perempuan"*, *"Wanita"*, *"P"* &rarr; `"P"`.
  * Auto-fill password default (`Veyora@123`) jika kolom password dikosongkan pada baris data Excel.
- [x] **Template Excel Multi-Sheet yang Lebih Informatif**:
  * Baris sampel otomatis menggunakan data ID kelas dan role yang benar-benar aktif di sistem.
  * Menambahkan sheet kedua `"Referensi_Data"` yang memuat daftar ID & nama kelas aktif serta panduan kode gender.
- [x] **Verifikasi Kualitas**:
  * `npx tsc --noEmit` &rarr; 0 error.
  * `npm run lint` &rarr; 0 error / 0 warning.

### [SELESAI] Multi-File Attachment Materi (Screenshot & Paste) & Penjadwalan Assessment Fleksibel (H+1)
- [x] **Multi-File Attachment & Paste Screenshot Materi Guru (`lib/attachments.ts` & `dashboard/guru/materi/page.tsx`)**:
  * Shared parser & serializer `lib/attachments.ts` yang mendukung array JSON lampiran sekaligus backward-compatible 100% dengan single URL lawas.
  * Dropzone interaktif dengan drag & drop dan dukungan paste clipboard gambar (`Ctrl+V` / `Cmd+V`) langsung ke form modal.
  * Live thumbnail preview untuk gambar/screenshot dan dokumen dengan tombol hapus per-lampiran.
  * Kartu materi di guru menampilkan badge lampiran terpasang dan preview file terlampir.
- [x] **Galeri Lampiran & Pratinjau Screenshot Siswa (`dashboard/siswa/materi/page.tsx` & `[id]/page.tsx`)**:
  * Daftar materi siswa menampilkan pill badge lampiran dengan akses cepat unduh.
  * Halaman detail materi dinamis dengan inline image viewer screenshot (klik untuk memperbesar dalam lightbox) serta kartu unduh dokumen pendukung.
- [x] **Default Jadwal Assessment H+1 (07:00 – 14:00 WIB)**:
  * Pembuatan assessment baru otomatis mengisi `start_time` ke hari esok (H+1) pukul 07:00 dan `end_time` pukul 14:00.
- [x] **Tombol Cepat "Atur / Perpanjang Jadwal" (`dashboard/guru/assessment/page.tsx`)**:
  * Tombol aksi cepat beraksen Champagne Gold pada kartu assessment guru untuk membuka modal atur jadwal tanpa memuat form pembuat soal.
  * Tombol pintas preset: `★ Besok (07:00 - 14:00)`, `+3 Hari (07:00 - 14:00)`, `Buka Sekarang`, dan `+2 Jam dari Selesai`.
  * Integrasi ke endpoint backend `PATCH /api/teacher/assessments/:id/schedule`.
- [x] **Proteksi Jadwal & Tampilan Countdown Siswa (`dashboard/siswa/assessment/page.tsx` & `[id]/page.tsx`)**:
  * Kartu ujian siswa menampilkan badge `★ Terjadwal` dan tombol terkunci berikon `Lock` saat `now < start`.
  * Halaman ujian `/dashboard/siswa/assessment/[id]` menampilkan layar kunci ramah jika ujian belum tiba waktunya beserta tanggal dan jam mulai.
- [x] **Verifikasi Kualitas**:
  * `npx tsc --noEmit` &rarr; 0 error.
  * `npm run lint` &rarr; 0 error / 0 warning.

### [SELESAI] Implementasi Formula Warna 60 - 25 - 15 (Golden Harmony Architecture)
- [x] **Dokumentasi Desain & Standarisasi Rasio (`DESIGN.md` & `globals.css`)**:
  * Standarisasi rasio warna seimbang: **60% Dominan** (Kanvas `#FAF7F8`/`#FFFFFF`, teks utama `#260D14`), **25% Struktural** (Crimson Wine `#982040` untuk navigasi, tombol primer, dan kartu standar), dan **15% Luxury Accent** (Champagne Gold `#E5B869`, `#C59B27`, `#FDF8EE`, `#A8791E`).
  * Tokens & Utility classes di `globals.css`: `.badge-gold`, `.card-gold`, `.ring-gold`, dan `.text-gold-gradient`.
- [x] **Featured Stat Card (1 Kartu Unggulan per Dashboard)**:
  * **Admin (`/dashboard/admin`)**: Kartu "Total Siswa" menggunakan `.card-gold` dengan badge `★ Utama` dan wadah ikon emas hangat.
  * **Guru (`/dashboard/guru`)**: Kartu "Kelas Diampu" menggunakan `.card-gold` dengan badge `★ Utama`.
  * **Siswa (`/dashboard/siswa`)**: Kartu "Target Belajar" berformat `.card-gold` dengan ikon `Award` emas.
  * **Kurikulum (`/dashboard/kurikulum`)**: Kartu "Keterisian Silabus" (88% Siap) menggunakan `.card-gold` dengan badge `★ Utama`.
  * **Kepala Sekolah (`/dashboard/kepala-sekolah`)**: Kartu "Capaian Rerata Sekolah" (84.5 / 100) menggunakan `.card-gold` dengan badge `★ Utama`.
- [x] **Meteran Capaian Akademik & Evaluasi ($\ge 85$)**:
  * `dashboard/siswa/page.tsx`: Indikator progress bar mata pelajaran dengan nilai tuntas tinggi ($\ge 85$) bertransformasi ke gradasi emas-ke-wine (`from-[#E5B869] to-[#982040]`).
  * `dashboard/guru/nilai/page.tsx`: Penanda lencana `★ Top` dan skor emas untuk siswa peraih peringkat atas.
- [x] **Grafik Visualisasi Interaktif (`GuruWeeklyActivityChart.tsx`)**:
  * Linear gradient Recharts area fill berevolusi: Sunrise Gold (`#E5B869`, 45% opacity) &rarr; Crimson Wine (`#982040`, 20% opacity) &rarr; Deep Wine Noir (`#260D14`, 0% opacity).
  * Active dot interaktif berganti menjadi emas `#E5B869` dengan ring wine `#982040`.
- [x] **Tabel Data Master Interaktif (`CrudPage.tsx`)**:
  * Header tabel beraksen border bawah emas halus (`border-b-2 border-[#E5B869]/30`).
  * Hover baris tabel interaktif: strip vertikal kiri emas (`border-l-4 border-l-[#E5B869]`) dengan background tint champagne lembut (`#FDF8EE]/60`).
  * Pagination aktif disorot dengan ring emas halus (`ring-1 ring-[#E5B869]/60`).
- [x] **Landing Page & Shell Navigasi Global**:
  * Hero title gradasi teks mewah emas ke wine, badge *"Veyora 2.0 Gold Edition"*, dan card *"500+ Sekolah Terdaftar"*.
  * Shell `Sidebar.tsx`: Badge `v2.0` emas di logo, indikator Tahun Ajaran aktif beraksen emas di footer sidebar.
  * Shell `Topbar.tsx`: Search shortcut `⌘K` beraksen emas, avatar profil dengan ring emas, dan bintang emas khusus role eksekutif (Admin & Kepala Sekolah).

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
- [x] **Implementasi Champagne Gold Luxury Accent Sistemik (Landing Page & Seluruh Dashboard)**:
  - **Standarisasi Tokens (`globals.css`)**:
    * Menambahkan token `--gold` (`#E5B869`), `--gold-hover` (`#C59B27`), `--gold-soft` (`#FDF8EE`), `--gold-border` (`rgba(229, 184, 105, 0.4)`), dan `--gold-text` (`#A8791E`).
    * Menyediakan utility classes: `.badge-gold`, `.card-gold`, `.ring-gold`, dan `.text-gold-gradient`.
  - **Dokumentasi Desain (`DESIGN.md`)**:
    * Memperbarui Bagian 3 COLOR SYSTEM dengan aturan baku **60-30-10 Rule** (maksimal 10% Champagne Gold untuk elemen prestisius, medali nilai, target terlampaui, dan otoritas eksekutif).
  - **Landing Page & Login Page**:
    * Hero pill badge *"Veyora 2.0 Gold Edition"* dengan border dan ring emas halus.
    * Card *"500+ Sekolah Terdaftar"* dengan container emas hangat, ikon award champagne, dan badge "Top".
    * Shimmer ring emas tipis pada tombol CTA utama (Navbar, Hero, dan CTA banner footer).
    * Hover border emas elegan pada kartu fitur di `FeaturesSection.tsx`.
    * Puncak bar chart aktivitas bulanan (Jun 98%) dengan golden cap highlight.
    * Gradasi teks judul Hero pada kata *"Terpadu & Cerdas"* (`#C59B27` &rarr; `#982040` &rarr; `#260D14`).
    * Panel branding kiri `/login`: Badge eksklusif *"★ 2.0 Gold Edition"* dan ring emas pada social proof card.
    * Modal Login `?login=true`: Ring emas halus pada container modal dialog.
  - **Shell Navigasi Global (`Sidebar.tsx` & `Topbar.tsx`)**:
    * `Sidebar.tsx`: Badge versi `v2.0` emas di logo, indikator Tahun Ajaran aktif (`T.A 2026/2027`) beraksen emas di footer sidebar, dan strip indikator aktif emas pada menu yang dipilih.
    * `Topbar.tsx`: Shortcut pencarian `⌘K` beraksen emas hangat, avatar profil dengan ring emas, serta penanda bintang emas khusus role eksekutif (Admin & Kepala Sekolah).
  - **Dashboard Peran (Admin, Siswa, Guru, Kurikulum, Kepsek)**:
    * `dashboard/admin/page.tsx`: Status pill *"Aktual Realtime"* menggunakan `.badge-gold` dengan ikon `Sparkles` emas, serta ring emas pada tombol *"Tambah Data Siswa"*.
    * `dashboard/siswa/page.tsx`: Lencana pencapaian *"★ Target akademik terlampaui"* pada Donut Chart dalam format `.badge-gold`, dan kartu Target Belajar dengan wadah ikon `Award` emas hangat.
    * `dashboard/guru/page.tsx`: Badge header *"Workspace Pendidik"* dengan gradasi emas lembut dan ring emas pada tombol aksi utama.
    * `dashboard/guru/nilai/page.tsx`: Penanda bintang emas `★ Top` dan badge skor emas pada siswa peraih nilai tertinggi ($\ge 85$).
    * `components/dashboard/RoleDashboard.tsx`: Lencana monitoring dan pill semester dalam format `.badge-gold`.
    * `components/admin/CrudPage.tsx`: Ring emas halus pada tombol aksi utama pembuatan data master.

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

### [SELESAI] Superadmin (Hidden Role - User Management Terisolasi)
- [x] **RBAC & Isolasi Rute Superadmin**:
  - Superadmin adalah hidden role (tidak tampil di landing page selector).
  - Mengelola 5 tipe pengguna secara eksklusif: Admin, Guru, Siswa, Kurikulum, dan Kepala Sekolah.
  - Bebas dari pengelolaan master data akademik (hanya mengelola akun/user).
  - Rute terisolasi: `/dashboard/superadmin`, `/dashboard/superadmin/admin`, `/dashboard/superadmin/guru`, `/dashboard/superadmin/siswa`, `/dashboard/superadmin/kurikulum`, `/dashboard/superadmin/kepsek`.
  - Integrasi CrudPage dinamis dengan proteksi session dan sinkronisasi backend.

### [SELESAI] Auto-Scroll Mobile & Sinkronisasi Grid Fitur (`FeaturesSection.tsx`)
- [x] Auto-scroll tombol navigasi role setiap 10 detik secara otomatis di perangkat mobile.
- [x] Grid kartu fitur 3 kolom otomatis berubah dan tersinkronisasi sesuai role aktif dengan animasi transisi halus (`animate-fade-in`).
- [x] Fitur pause auto-scroll saat kursor diarahkan ke area kartu (hover intent) dan auto-resume saat pointer keluar.

### [SELESAI] Dual Theme System: Obsidian Crimson Mode & Semi-Blush Wine Gold Mode
- [x] **Penyelarasan Tema Terang (Semi-Blush, Wine & Gold) vs Tema Gelap (Obsidian Crimson & Liquid Glass)**:
  - **Mode Terang (Light Mode)**: Mengembalikan estetika visual khas Veyora (commit `c808a17`):
    - Background Canvas: Semi-Blush `#FAF7F8` via `#FFFFFF` to `#FAF7F8` dengan ambient mesh rose `#FECDD6`/25, deep wine `#260D14`/8, dan champagne gold `#E5B869`/10.
    - Struktur & Tipografi: Deep Wine Noir `#260D14`, Muted Slate `#574A4F`, dan Clash Display.
    - Gradien Teks Utama: Champagne Gold `#C59B27`, Crimson `#982040`, dan Deep Wine `#260D14`.
    - Kartu & Kontainer: `#FFFFFF` dengan subtle border `#E8E2E4` dan bayangan lembut `#982040`/5.
    - Mockup Browser: Sidebar Wine `#260D14`, chart bar interaktif Wine-Crimson-Gold dengan aksen soft blush `#FFF0F3`.
  - **Mode Gelap (Dark Mode / Crimson Obsidian)**:
    - Kanvas ultra-gelap `#0A0306` (Obsidian Noir) dengan dark liquid glass cards `rgba(24, 8, 12, 0.7)`.
    - Tombol Ruby Glass Gradient `#982040` ke `#B0284D` dengan specular rim lights dan inner gloss.
    - Aksen kemewahan Champagne Gold `#E5B869` / `#F3CA7E`.
  - **Arsitektur Theme Toggle**:
    - `lib/theme-context.tsx` (`ThemeProvider`, `useTheme()`, `localStorage`, `prefers-color-scheme`).
    - `components/ui/ThemeToggle.tsx` (Tombol Sun & Moon dengan aria-label dan smooth icon transition).
    - Terintegrasi di Landing Navbar, Topbar Dashboard seluruh role, Login Modal, dan Halaman Penuh `/login`.
    - Script inline anti-flicker di `<head>` layout root Next.js.

  - **Perbaikan Overlap Gradien Mode Gelap**:
    - Memperbaiki class background pada `HeroSection.tsx` (`dark:from-transparent dark:via-transparent dark:to-transparent dark:bg-none dark:bg-transparent`) sehingga linear gradient putih/semi-blush tidak lagi menutupi latar belakang gelap saat Dark Mode aktif.
    - Menghilangkan `bg-gradient` pill badge pada mode gelap di `HeroSection.tsx` dan `FeaturesSection.tsx`.
    - Memperbaiki kartu statistik Gold ("500+ Sekolah Terdaftar") di `HeroSection.tsx`: mengganti class inline dengan token terpadu `card-gold-glass` yang memiliki gradien obsidian wine mewah (`rgba(38, 18, 12, 0.75)` ke `rgba(26, 10, 15, 0.85)`), specular rim highlight emas `rgba(240, 201, 128, 0.6)`, serta menghilangkan sisa stop `via-[#FFFDF9]` yang sebelumnya menyebabkan kartu berwarna putih/silver mencolok.

### [SELESAI] Pemisahan Tipografi, Dual-Engine Animasi (GSAP + Motion), & Audit 2-Mode Seluruh Role
- [x] **Pemisahan Font Ergonomis (`app/globals.css`, `DESIGN.md`)**: `Plus Jakarta Sans` diterapkan sebagai `--font-sans` untuk `body`, tabel, dan form; `Clash Display` difokuskan pada heading dan `.kpi-number` (`tabular-nums`). Menambahkan dukungan `@media (prefers-reduced-motion: reduce)` serta token status `--color-success-*`, `--color-warning-*`, `--color-danger-*` ke `@theme inline`.
- [x] **Arsitektur Animasi Dual-Engine (`gsap`, `@gsap/react`, `motion`)**:
  - **GSAP (`HeroSection.tsx`, `FeaturesSection.tsx`, `FaqSection.tsx`)**: Entrance timeline hero, number counter statistik (`500+`, `45.000+`, `99.9%`), serta ScrollTrigger reveal pada mockup dashboard, header fitur, dan daftar FAQ.
  - **Motion (`Sidebar.tsx`, `RoleDashboard.tsx`, `FeaturesSection.tsx`, `CommandPalette.tsx`, `NotificationPopover.tsx`, `DeleteDialog.tsx`)**: Active indicator `layoutId` pada Sidebar, staggered reveal kartu KPI, transisi pergantian tab role fitur, serta animasi buka-tutup `AnimatePresence` pada modal & popover.
  - **Perbaikan Scroll Reveal (`FaqSection.tsx`, `FeaturesSection.tsx`, `HeroSection.tsx`)**: Memindahkan animasi *below-the-fold* ke Motion `whileInView` + `viewport={{ once: true, amount: 0.05 }}` dan accordion `AnimatePresence` agar item FAQ tidak terjebak pada `opacity: 0` akibat pergeseran tinggi `FeaturesSection`.
- [x] **Perbaikan Konsistensi 2 Mode (Light & Dark) Seluruh 6 Role**:
  - Memperbaiki modal *light-only* (`guru/nilai`, `guru/tugas`, `guru/assessment`, `siswa/assessment`) dan halaman/komponen *dark-only* (`guru/page.tsx`, `superadmin/page.tsx`, `CrudPage.tsx`, `CommandPalette.tsx`, `NotificationPopover.tsx`, `EmptyState.tsx`, `Skeleton.tsx`, `RoleDashboard.tsx`, `kurikulum/monitoring-akademik`, `kepala-sekolah/monitoring-siswa`, serta `.btn-secondary` / `.btn-outline` di `globals.css`) agar konsisten di Light Mode maupun Dark Mode.

---

### [SELESAI] Perbaikan Audit QA: Logika Assessment, Threshold Kepala Sekolah, UI/2-Mode & Aksesibilitas
- [x] **Alur Assessment Kedaluwarsa Siswa (`app/dashboard/siswa/assessment/[id]/page.tsx`)**:
  - Menambahkan state `isExpired` (`now > end` saat belum mengumpulkan) dan mencegah `useEffect` auto-submit menembak `POST /student/assessments/:id/submit` ketika jadwal ujian sudah berakhir (`400 Bad Request`).
  - Menampilkan layar terkunci *"Jadwal Ujian Telah Berakhir"* dengan tombol kembali ke daftar ujian.
- [x] **Logika Evaluasi Nyata Kepala Sekolah (`kepala-sekolah/{monitoring-guru,monitoring-siswa,laporan}/page.tsx`)**:
  - `monitoring-guru` & `laporan`: guru dengan `material_count === 0 && task_count === 0` ditandai **`Belum Aktif`** (menggantikan label statis sebelumnya).
  - `monitoring-siswa` & `laporan`: jurusan dengan `student_count === 0 || average_score === 0` ditandai **`Belum Ada Data`**, `average_score >= 75` **`Tuntas Memenuhi KKM`** / **`Tuntas Sesuai Standar`**, dan `0 < average_score < 75` **`Di Bawah KKM`**.
- [x] **Perbaikan Auth, Charts, Sidebar, & Command Palette**:
  - `LoginModal.tsx`: memindahkan `ThemeToggle` & tombol tutup `X` ke baris header flex agar tidak menumpuk dengan judul formulir.
  - `LoginForm.tsx`: mengubah `"Lupa password?"` menjadi `<button type="button" disabled>` agar semantik nonaktifnya jelas tanpa menghapus elemen.
  - `SiswaProgressChart.tsx`, `RoleSupervisionChart.tsx`, `AdminDistributionChart.tsx`: menyesuaikan warna label/tick/grid dengan CSS variables 2 mode, mengganti bar `"Standar Target"` dari `#260D14` ke `#E5B869`, serta menambahkan `allowDecimals={false}` pada sumbu Y distribusi Admin.
  - `Sidebar.tsx`: pencocokan eksak untuk root dashboard (`/dashboard/{role}`) agar menu **Dashboard** tidak menyala bersamaan di seluruh submenu.
  - `CommandPalette.tsx`: listener `Escape` capture-phase agar selalu menutup dialog, class `custom-scrollbar` pada hasil pencarian, serta melengkapi rute Admin (`Manajemen Tim Kurikulum`, `Manajemen Kepala Sekolah`) dan Guru (`Mata Pelajaran Saya`).
- [x] **Modal Portal, Landing Below-the-Fold, & Aksesibilitas Form**:
  - Menambahkan `components/ui/ModalPortal.tsx` dan membungkus modal di `guru/{materi,tugas,assessment,nilai}/page.tsx` serta `siswa/{tugas,assessment}/page.tsx` ke `document.body` pada `z-[100]` agar backdrop menutupi seluruh viewport termasuk Sidebar.
  - Menghilangkan `opacity: 0` awal pada blok *below-the-fold* di `HeroSection.tsx`, `FeaturesSection.tsx`, dan `FaqSection.tsx`.
  - Menambahkan atribut `id`, `name`, dan `aria-label` pada input pencarian/filter di `CrudPage.tsx`, `siswa/materi/page.tsx`, `kurikulum/monitoring-guru/page.tsx`, dan `kepala-sekolah/monitoring-guru/page.tsx`.

---

### [SELESAI] Security Hardening & Dashboard Error Boundary
- [x] **Migrasi Sesi ke `HttpOnly` Cookie (`lib/api.ts`, `LoginForm.tsx`, `Sidebar.tsx`)**:
  - Menghapus penyimpanan & pembacaan JWT di `localStorage` (`auth_token`) dan mengaktifkan `credentials: "include"` pada seluruh `fetch` API.
  - Tombol **Keluar Sesi** pada `Sidebar.tsx` memanggil `POST /auth/logout` dan `clearApiCache()` agar tidak ada sisa cache akun sebelumnya.
- [x] **Dashboard Error Boundary (`app/dashboard/error.tsx`)**:
  - Menambahkan error boundary khusus `/dashboard/*` dengan tampilan Light/Dark Mode Wine Design System beserta tombol **"Coba Lagi"** dan **"Kembali ke Beranda"**.

---

## Verifikasi Kualitas
- TypeScript Check: `npx tsc --noEmit` -> **0 Error (Exit Code 0)**
- Next.js Production Build: `npm run build` -> **39/39 Pages Static & Dynamic Rendered (Exit Code 0)**
- ESLint Check: `npm run lint` -> **0 Error / 0 Warning (Exit Code 0)**
