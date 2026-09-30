# EduLMS Frontend Project Tracker & Context

## Konteks Proyek
EduLMS adalah Learning Management System untuk sekolah yang menggunakan sistem Role-Based Access Control (Admin, Guru, Siswa, Kurikulum, Kepala Sekolah). 
Frontend ini dibangun menggunakan **Next.js (App Router)**, React, TypeScript, Tailwind CSS, dan Lucide Icons.

## Riwayat & Status (Frontend)
- [x] Inisialisasi proyek Next.js + Tailwind
- [x] Setup struktur folder (app/, components/, lib/)
- [x] Pembuatan Landing Page (Hero, Features, FAQ, Footer)
- [x] Halaman Autentikasi (Login UI & simulasi redirect)
- [x] Kerangka Dashboard Global (Sidebar dinamis, Topbar, Layout Wrapper)
- [x] Konfigurasi Menu Sidebar (`lib/menu-config.ts`) untuk semua Role
- [x] **Role Admin**: Dashboard Overview (Statistik statis, Aktivitas terbaru)
- [x] **Role Siswa**: Dashboard Overview (Statistik, Mapel, Tugas Mendatang)
- [x] **Role Siswa**: Halaman Daftar Materi Pembelajaran
- [x] **Role Siswa**: Halaman Daftar Tugas & Project
- [x] **Role Siswa**: Halaman Assessment (Ujian/Kuis)

## Todo Berikutnya
- Pembuatan halaman CRUD Admin (Jurusan, Kelas, User)
- Pembuatan halaman Role Guru (Manajemen kelas, pembuatan materi & tugas)
- Pembuatan halaman Kurikulum & Kepala Sekolah
- Integrasi *real fetching* API dengan Backend Golang (menggunakan JWT JWT/Cookie)
