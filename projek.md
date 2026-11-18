# EduLMS Frontend Project Tracker & Context

## [SELESAI] Design System Veyora
- [x] Global design tokens untuk Navy `#00264F`, Cobalt `#006ADB`, Midnight `#00274F`, dan Soft Blue `#EBF3FC`.
- [x] Sidebar dashboard seluruh role menggunakan Dark Navy, logo Veyora, dan menu aktif Cobalt.
- [x] Metadata, favicon, landing, dan login distandarkan ke brand Veyora.

## Konteks Proyek
EduLMS adalah Learning Management System untuk sekolah berbasis Role-Based Access Control.
Frontend dibangun menggunakan **Next.js 15 (App Router)**, React, TypeScript, Tailwind CSS, dan Lucide Icons.
Backend terhubung via REST API Golang di `http://localhost:8080`.

## Tech Stack
- Framework: Next.js 15 (App Router)
- Styling: Tailwind CSS
- Icons: Lucide React
- Language: TypeScript
- Auth: JWT (simulasi, belum terhubung ke backend)

## Struktur Direktori Penting
- `app/` — Semua halaman (route)
- `components/` — Komponen reusable (Sidebar, Topbar, LoginForm, dll)
- `lib/` — Konfigurasi (auth.ts, menu-config.ts)

---

## Riwayat Pembuatan

### [SELESAI] Fondasi & Auth
- [x] Inisialisasi proyek Next.js + Tailwind
- [x] Setup struktur folder (app/, components/, lib/)
- [x] Halaman Landing Page (`/`) — Hero, Features, FAQ, Footer
- [x] Halaman Login (`/login`) — UI + simulasi redirect berdasarkan role

### [SELESAI] Layout Dashboard Global
- [x] `components/dashboard/Sidebar.tsx` — Navigasi dinamis per role
- [x] `components/dashboard/Topbar.tsx` — Header dashboard
- [x] `app/dashboard/layout.tsx` — Layout wrapper untuk semua dashboard
- [x] `lib/menu-config.ts` — Konfigurasi menu untuk semua role (Admin, Guru, Siswa, Kurikulum, Kepsek)

### [SELESAI] Role: Admin
- [x] `app/dashboard/admin/page.tsx` — Dashboard Admin (Statistik, Aktivitas terbaru, Aksi cepat)

### [SELESAI] Role: Siswa
- [x] `app/dashboard/siswa/page.tsx` — Dashboard Siswa (Statistik, Daftar Mapel, Tugas Mendatang)
- [x] `app/dashboard/siswa/materi/page.tsx` — Daftar Materi (Grid kartu + search)
- [x] `app/dashboard/siswa/materi/[id]/page.tsx` — Detail Materi (Baca konten + download lampiran)
- [x] `app/dashboard/siswa/tugas/page.tsx` — Daftar Tugas (List + badge status pending/submitted)
- [x] `app/dashboard/siswa/tugas/[id]/page.tsx` — Detail Tugas (Instruksi + form submit link/file)
- [x] `app/dashboard/siswa/assessment/page.tsx` — Daftar Assessment (Kartu ujian + status)
- [x] `app/dashboard/siswa/assessment/[id]/page.tsx` — Pengerjaan Ujian (Multiple choice, timer, navigasi soal, halaman hasil)

---

## Todo Berikutnya
- [ ] CRUD Admin: Halaman Jurusan, Kelas, Mata Pelajaran, Siswa, Guru
- [ ] Role Guru: Dashboard, Manajemen Kelas, Buat Materi, Buat Tugas, Penilaian
- [ ] Role Kurikulum: Monitoring Guru, Monitoring Akademik, Laporan
- [ ] Role Kepala Sekolah: Monitoring & Laporan
- [ ] Integrasi real fetching API ke Backend Golang (JWT Cookie/Header)
