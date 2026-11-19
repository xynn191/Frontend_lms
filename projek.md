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

---

## Verifikasi Kualitas
- TypeScript Check: `npx tsc --noEmit` -> **0 Error (Exit Code 0)**
- ESLint Check: `npm run lint` -> **0 Error / 0 Warning (Exit Code 0)**
