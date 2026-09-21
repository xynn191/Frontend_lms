# EduLMS - Single Source of Truth

## 1. Gambaran Umum Project

Nama project yang pernah digunakan:
* **Eduverse LMS** — nama konsep/project sebelumnya.
* **EduLMS** — nama yang muncul pada desain terbaru.

Project ini adalah **Learning Management System (LMS) untuk sekolah**, dengan sistem akses berdasarkan role.

### Role utama

```text
EduLMS
│
├── Admin
├── Guru
├── Siswa
├── Kurikulum
└── Kepala Sekolah
```

Tujuan utama:
* Mengelola data sekolah.
* Mengelola pembelajaran.
* Menyediakan materi.
* Mengelola tugas.
* Menyediakan assessment.
* Mengelola dan memonitor nilai.
* Monitoring guru dan siswa.
* Menyediakan laporan akademik.

---

## 2. Konsep Akses Sistem

Sistem menggunakan **Role-Based Access Control (RBAC)**.

```text
ADMIN
│
├── Mengelola data sistem
├── Master data
└── Manajemen user

GURU
│
├── Mengelola pembelajaran
├── Materi
├── Tugas
├── Assessment
└── Nilai

SISWA
│
├── Melihat materi
├── Mengerjakan tugas
└── Mengerjakan assessment

KURIKULUM
│
├── Monitoring guru
├── Monitoring akademik
└── Laporan

KEPALA SEKOLAH
│
├── Monitoring guru
├── Monitoring siswa
└── Laporan
```

---

## 3. Aturan Penting Nilai

Ini merupakan salah satu keputusan terbaru.
**Siswa tidak memiliki akses ke nilai.**
Nilai siswa hanya dapat dilihat oleh: Guru, Kurikulum, Kepala Sekolah.

| Role           | Akses Nilai |
| -------------- | ----------- |
| Admin          | ❌           |
| Guru           | ✅           |
| Siswa          | ❌           |
| Kurikulum      | ✅           |
| Kepala Sekolah | ✅           |

Untuk **Kurikulum**: Monitoring Akademik > Nilai Siswa
Untuk **Kepala Sekolah**: Monitoring Siswa > Nilai Siswa
Untuk **Guru**: Mata Pelajaran Saya > Nilai

---

## 4. Landing Page

Flow:
```text
Landing Page -> Login -> Authentication -> Role Detection -> Dashboard sesuai Role
```
Tidak ada menu **Profile** sebagai menu utama yang berdiri sendiri.

---

## 5. Role Admin

Admin bertugas mengelola data sistem.

```text
ADMIN
│
├── Dashboard
├── Master Data
│   ├── Jurusan
│   ├── Kelas
│   └── Mata Pelajaran
├── Manajemen User
│   ├── Siswa
│   ├── Guru
│   ├── Kurikulum
│   └── Kepala Sekolah
└── Logout
```

---

## 6. Role Guru

Guru merupakan role yang menangani **operasional pembelajaran**.

```text
GURU
│
├── Dashboard
├── Kelas Saya
├── Mata Pelajaran Saya
│   ├── Materi
│   ├── Tugas / Project
│   ├── Assessment
│   └── Nilai
├── Notifikasi
└── Logout
```

---

## 7. Role Siswa

Siswa adalah pengguna yang mengikuti proses pembelajaran.

```text
SISWA
│
├── Dashboard
├── Materi
├── Tugas
├── Assessment
├── Notifikasi
└── Logout
```
❌ Tidak ada fitur Nilai dan Profile untuk siswa.

---

## 8. Role Kurikulum

Kurikulum fokus pada **monitoring guru dan akademik**.

```text
KURIKULUM
│
├── Dashboard
├── Monitoring Guru
├── Monitoring Akademik
├── Laporan
├── Notifikasi
└── Logout
```

---

## 9. Role Kepala Sekolah

Kepala Sekolah fokus pada **monitoring guru, siswa, dan laporan**.

```text
KEPALA SEKOLAH
│
├── Dashboard
├── Monitoring Guru
├── Monitoring Siswa
├── Laporan
├── Notifikasi
└── Logout
```

---

## 10. Struktur Sidebar Keseluruhan

Semua role menggunakan **komponen sidebar yang sama secara visual**. Yang berbeda adalah isi berdasarkan role.

---

## 11. Design System & 12. Warna & 13. Style Dashboard

* **Font**: Inter
* **Typography**: Menggunakan ukuran aktual/numerik di Figma (bukan class name di desain).
* **Primary Color**: `#004CCD` (Royal Blue - Utama)
* **Primary Hover**: `#003AA3`
* **Primary Tint / Soft Background**: `#EEF4FF` (Untuk badge aktif, highlight menu, background soft)
* **Background App**: `#F8FAFC` (Off-white / Slate 50) atau `#F4F6FB` (Light Lavender Tint)
* **Card Surface**: `#FFFFFF` (Pure White)
* **Border**: `#E2E8F0` (Light Slate Gray)
* **Text Primary**: `#0F172A` (Deep Slate / Navy Charcoal)
* **Text Secondary**: `#475569` (Muted Slate)
* **Karakter Desain**: Desktop-first (1440px), Sidebar kiri, Topbar, Content area luas, Card putih, Border tipis, Shadow minimal, Icon outline, Banyak whitespace.

---

## 14. Sidebar Design & 15. Reusable Components

Gunakan **satu komponen Sidebar** dengan konfigurasi menu yang berbeda berdasarkan role, bukan membuat komponen sidebar terpisah untuk tiap role.
Pastikan komponen UI (Button, Input, Select, Card, Table, dll.) reusable dan konsisten.

---

## 16. Responsive & 17. Data Realistis

* Target utama Desktop (1440px) dan Responsive-ready (Tablet, Mobile).
* Gunakan data dummy yang realistis dengan konteks Indonesia (Budi Santoso, X RPL 1, dll.).

---

## 18. Konsep Fitur Learning (Future Scope)

Terdapat rencana untuk fitur LearnFlow (Video + AI) di masa mendatang, tapi bukan untuk struktur sidebar final saat ini.

---

## 19. Teknologi & 20. Arsitektur Backend

* **Frontend**: Next.js, React, TypeScript, Tailwind CSS, ESLint, shadcn/ui, React Hook Form, Zod, TanStack Query, Recharts, Lucide React.
* **Backend**: Golang (REST API, JWT, RBAC).
* **Database**: (Belum dikunci).

---

## 21. Struktur Route

Secara konsep, akan ada `/landing`, `/login`, dan rute berlapis di `/dashboard/[role]/...`.

---

## 22. Figma & 23. Stitch AI

Selalu tekankan desain yang konsisten mengikuti screenshot Admin Dashboard sebagai referensi utama saat menggunakan Stitch AI atau mendesain di Figma.

---

## 24. Footer & 25. Prinsip UX

* Footer sederhana: `© 2026 EduLMS. All rights reserved.`
* UX: Clean, minimal, profesional, hierarki visual jelas. Jangan membuat UI generik berulang kali.

