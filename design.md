# Veyora Frontend Design System

## Konsep UI/UX
- **Sistem Grid & Layout**: Menggunakan Tailwind CSS dengan pendekatan Desktop-first (1440px), namun fully responsive (siap untuk tablet dan mobile).
- **Deep Navy**: `#00264F` — sidebar, kartu metrik navy, dan identitas brand.
- **Vibrant Cobalt**: `#006ADB` — CTA, menu aktif, fokus input, dan kartu metrik utama.
- **Midnight Shade**: `#00274F` — hover/border kontras pada sidebar.
- **Soft Blue Tint**: `#EBF3FC` — badge, state lembut, dan aksen tabel.
- **Warna Teks**:
  - Primary: `#0F172A` (Slate 900)
  - Secondary: `#475569` (Slate 600)
- **Background & Border**:
  - Background App: `#F8FAFC` (Slate 50)
  - Card/Surface: `#FFFFFF` (White)
  - Border: `#E2E8F0` (Slate 200)

## Komponen Utama
- `Sidebar.tsx`: Navigasi dinamis seluruh role dengan Dark Navy Sidebar, logo Veyora, teks putih, dan state aktif Cobalt. Dikonfigurasi melalui `lib/menu-config.ts`.
- `Topbar.tsx`: Menampilkan informasi user aktif dan tombol aksi cepat.
- `LoginForm.tsx`: Menangani autentikasi, mengumpulkan kredensial, dan meneruskannya ke state/API, lalu me-redirect user berdasarkan rolenya.

## Utility Global
- Layout: `.page-container`, `.page-header`, `.card-padding`.
- Typography: `.heading-display`, `.page-title`, `.section-title`, `.card-title`, `.page-description`.
- Surface: `.card`, `.card-interactive`, `.card-highlight-blue`, `.card-highlight-navy`.
- Controls: `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-outline`, `.input-field`, dan keluarga `.badge-*`.

## Struktur Halaman Role
### 1. Role Admin
- Halaman berpusat pada pengelolaan (CRUD) master data: Jurusan, Kelas, Mata Pelajaran, dan Manajemen Pengguna (Siswa, Guru, dll).
- Desain berfokus pada tabel data dan form modal/halaman.

### 2. Role Siswa
- **Dashboard**: Menampilkan rangkuman (total mapel, tugas mendatang, materi baru).
- **Materi**: Menampilkan daftar semua materi dari semua kelas yang diikuti, dengan badge mata pelajaran untuk filter/visualisasi.
- **Tugas**: Menampilkan daftar semua tugas yang harus dikerjakan, diurutkan berdasarkan batas waktu (deadline) dengan indikator status (pending/submitted).
- **Assessment**: Halaman untuk kuis dan ujian.

## Integrasi & Fetching Data (Rencana Masa Depan)
- Akan menggunakan Fetch API standar atau React Query untuk menarik data dari endpoint Golang Backend.
- State auth (JWT token) rencananya akan disimpan di cookie atau local storage, lalu disisipkan ke Header `Authorization: Bearer <token>` pada setiap request.
