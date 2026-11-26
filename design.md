# DESIGN.md
# EduLMS — Design Guidelines

Dokumen ini merupakan pedoman utama UI/UX dan implementasi frontend EduLMS. Seluruh developer dan AI coding agent WAJIB mengikuti aturan desain di bawah ini ketika membuat, mengubah, atau mengembangkan halaman.

Tujuan utama:
- Menjaga konsistensi visual seluruh halaman.
- Menggunakan reusable components.
- Menghindari duplikasi desain dan kode.
- Memastikan pengalaman pengguna konsisten pada setiap role.
- Menjaga tampilan profesional, minimalis, dan responsif.

---

# 1. DESIGN PRINCIPLES

Gunakan prinsip desain berikut:

1. **Clean Interface** — Tampilan bersih, tidak penuh dekorasi.
2. **Consistency** — Semua halaman harus menggunakan design system yang sama.
3. **Minimalism** — Hindari elemen visual yang tidak memiliki fungsi.
4. **Visual Hierarchy** — Informasi penting harus lebih mudah ditemukan.
5. **Accessibility** — Pastikan teks terbaca dan komponen mudah digunakan.
6. **Responsive Design** — Layout harus menyesuaikan berbagai ukuran layar.
7. **Reusability** — Prioritaskan komponen yang dapat digunakan kembali.

Jangan membuat desain berbeda untuk setiap role. Admin, Guru, Siswa, Kurikulum, dan Kepala Sekolah harus menggunakan sistem visual yang sama.

# 2. VISUAL STYLE

Gunakan gaya visual:

- Modern SaaS Dashboard.
- Professional Enterprise Interface.
- Clean and Minimalist.
- Desktop-first, mobile-responsive.
- Light theme.
- Outline icons.
- Subtle borders.
- Minimal shadows.
- Spacious layout.

Hindari:
- Gradient berlebihan.
- Shadow yang terlalu tebal.
- Warna terlalu mencolok.
- Border radius yang tidak konsisten.
- Terlalu banyak warna dalam satu halaman.
- Dekorasi yang tidak memiliki fungsi.
- Penggunaan emoji sebagai pengganti icon UI.

# 3. COLOR & LIQUID GLASS SYSTEM

Veyora LMS menggunakan **Obsidian Wine & Liquid Glass System** dengan perpaduan kanvas ultra-gelap, material kaca cair multi-dimensi, dan aksen emas mewah:

1. **#0A0306** — *Deep Obsidian Noir* (Kanvas Utama Aplikasi & Latar Belakang Gelap Luar)
2. **#18080C / rgba(24, 8, 12, 0.75)** — *Dark Wine Glass* (Material Permukaan Kaca Cair, Sidebar, dan Kartu)
3. **#982040** — *Crimson Carmine* (Aksi Utama, Tombol Kaca Rubi, Sorotan Aktif)
4. **#E5B869** — *Champagne Gold* (Aksen Kemewahan 15%, Ring Specular, Status Eksekutif)

| Token | Color / CSS Value | Usage |
|---|---|---|
| Background Canvas | #0A0306 | Kanvas utama seluruh aplikasi (Obsidian Noir) |
| Glass Panel | rgba(20, 7, 10, 0.75) + blur(24px) | Navigasi melayang, sidebar, header, dan modal dialog |
| Glass Card | rgba(26, 9, 14, 0.55) + blur(16px) | Kartu modul, kartu tugas, metrik KPI, dan form containers |
| Specular Rim Light | border-t: rgba(255,255,255,0.2) | Garis cahaya 1px di sisi atas kartu/tombol efek pantulan kaca |
| Inner Gloss Highlight | shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] | Efek ketebalan fisik lempengan akrilik/kaca cair |
| Primary Action | #982040 (Ruby Glass Gradient) | Tombol utama kaca rubi (.glass-btn-primary), link aktif |
| Text Primary | #FFFFFF (Crisp White) | Judul utama, heading tabel, teks berbobot tebal (solid) |
| Text Secondary | #E2D9DC (Soft Platinum) | Body text, penjelasan materi, petunjuk tugas (solid) |
| Text Muted | #9C8E93 (Rose Ash) | Metadata, timestamp, placeholder form |
| Gold Accent | #E5B869 / #F3CA7E | Aksen mewah (15%), badge ranking, ring tombol, ikon top |
| Semantic Success | #34D399 / rgba(16,185,129,0.15) | Status berhasil, lulus ujian, server online |
| Semantic Warning | #FBBF24 / rgba(245,158,11,0.15) | Status deadline dekat, peringatan waktu ujian |
| Semantic Danger | #F87171 / rgba(239,68,68,0.15) | Pesan error validasi, tombol hapus data master |

### Aturan Ergonomi LMS (Anti-Eye Strain):
1. **Material Kaca Hanya pada Kontainer & Kontrol**: Efek translusen dan blur hanya digunakan pada permukaan kartu, modal dialog, panel navigasi, dan tombol.
2. **Teks Konten Wajib Solid**: Dilarang membuat teks bacaan modul, butir soal ujian, atau tabel nilai menjadi semi-transparan / refraktif. Gunakan selalu Crisp White (`#FFFFFF`) atau Soft Platinum (`#E2D9DC`) berdaya kontras tinggi ($\ge 4.5:1$ WCAG AA).
3. **Pencahayaan Nebula di Balik Kanvas**: Selalu pertahankan layer ambient blur melingkar (*nebula wine & gold*) redup di latar belakang agar pembiasan kaca cair tetap berdimensi 3D saat konten di-scroll.

# 4. TYPOGRAPHY (CLASH DISPLAY SYSTEM)

Sistem tipografi resmi Veyora mengadopsi **`Clash Display`** sebagai font utama di seluruh halaman:
- **Font Utama (Global):** **`Clash Display`** (Weights: 400 Regular, 500 Medium, 600 SemiBold, 700 Bold). Font display neo-grotesque ultra-luxury dari Fontshare/ITF dengan kontras garis dramatis dan lekukan khas yang sangat mencolok (*high-fashion & tech-elite*). Diterapkan pada seluruh Heading (`h1`-`h4`), angka metrik KPI, tombol, brand title, hingga teks navigasi dan kartu kaca di seluruh halaman (Landing, Login, Dashboard Admin, Guru, Siswa, Kurikulum, dan Kepala Sekolah).
- **Fallback & Extended Legibility Layer:** **`Plus Jakarta Sans`** (Weights: 400, 500, 600) disiapkan sebagai pendukung pembacaan ergonomis (*anti-eye strain*) pada blok konten panjang.

Gunakan typography scale berikut:

| Element | Font Size | Weight |
|---|---:|---:|
| H1 | 28px | 700 |
| H2 | 24px | 600 |
| H3 | 20px | 600 |
| H4 | 18px | 600 |
| Body Large | 16px | 400 |
| Body | 14px | 400 |
| Body Small | 13px | 400 |
| Caption | 12px | 400 |
| Button | 14px | 500 |

Rules:
- Gunakan H1 untuk judul utama halaman.
- Gunakan H2 untuk judul section.
- Gunakan H3/H4 untuk sub-section.
- Jangan menggunakan ukuran font secara acak.
- Hindari terlalu banyak variasi font weight.
- Gunakan line-height yang nyaman dibaca.
- Heading harus memiliki hierarki yang jelas.

# 5. SPACING SYSTEM

Gunakan sistem spacing berbasis kelipatan 4px.

| Token | Size |
|---|---:|
| 1 | 4px |
| 2 | 8px |
| 3 | 12px |
| 4 | 16px |
| 5 | 20px |
| 6 | 24px |
| 8 | 32px |
| 10 | 40px |
| 12 | 48px |
| 16 | 64px |

Rules:
- Gunakan spacing token secara konsisten.
- Jarak antar-komponen dalam satu kelompok harus lebih kecil daripada jarak antar-section.
- Jangan menggunakan margin dan padding secara sembarangan.
- Hindari layout yang terlalu rapat.

# 6. BORDER RADIUS & SHADOW

Border radius:

| Component | Radius |
|---|---:|
| Small Button | 6px |
| Input | 8px |
| Card | 12px |
| Modal | 12px |
| Large Container | 16px |
| Badge | 6px |

Shadow:
- Gunakan shadow secara minimal.
- Card lebih mengutamakan border daripada shadow.
- Modal dapat menggunakan shadow yang sedikit lebih kuat.
- Hindari efek floating berlebihan.

# 7. ICON SYSTEM

Gunakan **Lucide React** sebagai library icon utama.

Rules:
- Gunakan outline icons.
- Ukuran icon standar: 16px, 18px, 20px, dan 24px.
- Icon dalam sidebar: 20px.
- Icon dalam button: 16px atau 18px.
- Icon harus memiliki makna yang sesuai dengan fungsinya.
- Jangan mencampur berbagai icon library.
- Jangan menggunakan emoji sebagai icon aplikasi.

# 8. APPLICATION LAYOUT

Gunakan struktur layout dashboard yang konsisten.

```text
Dashboard Layout
├── Sidebar
├── Main Container
│   ├── Topbar
│   ├── Breadcrumb
│   ├── Page Header
│   ├── Page Content
│   └── Footer
```

## Sidebar

Ketentuan:
- Fixed sidebar pada desktop.
- Lebar standar: 250px.
- Background putih.
- Border kanan tipis.
- Logo dan nama aplikasi di bagian atas.
- Menu dikelompokkan berdasarkan kategori.
- Active menu menggunakan Primary Light.
- Active icon dan text menggunakan Primary.
- Logout berada di bagian bawah.
- Sidebar harus konsisten pada seluruh role.

Sidebar menu harus bersifat configuration-driven. Jangan membuat komponen sidebar terpisah untuk setiap role.

## Topbar

Ketentuan:
- Tinggi standar: 64px.
- Background putih.
- Border bawah tipis.
- Menampilkan breadcrumb atau informasi halaman.
- Menampilkan notifikasi dan informasi pengguna.
- Tidak perlu menampilkan terlalu banyak elemen.

## Main Content

Ketentuan:
- Background menggunakan Background token.
- Padding desktop: 32px.
- Gunakan PageHeader untuk setiap halaman.
- Konten disusun berdasarkan prioritas informasi.
- Hindari penggunaan terlalu banyak card dalam satu halaman.

## Footer

Gunakan footer sederhana:

© 2026 EduLMS. All rights reserved.

# 9. REUSABLE COMPONENTS

Semua komponen UI yang digunakan berulang kali WAJIB dibuat sebagai reusable components.

Komponen dasar:

### Buttons
- Primary Button
- Secondary Button
- Outline Button
- Ghost Button
- Danger Button
- Icon Button

### Form
- Input
- Textarea
- Select
- Search Input
- Checkbox
- Radio
- Date Picker
- File Upload

### Data Display
- Card
- Statistic Card
- Badge
- Table
- Data Table
- Pagination
- Avatar
- Tooltip
- Empty State
- Loading State
- Error State

### Navigation
- Sidebar
- Topbar
- Breadcrumb
- Tabs
- Dropdown
- Pagination

### Overlay
- Modal
- Dialog
- Drawer
- Popover
- Confirmation Dialog

### Feedback
- Toast
- Alert
- Notification
- Success State
- Error State

Jangan membuat komponen baru jika komponen dengan fungsi yang sama sudah tersedia.

Jika membutuhkan variasi, gunakan props atau variants, bukan membuat duplikasi komponen.

# 10. BUTTON RULES

Semua button harus memiliki:
- Default state.
- Hover state.
- Active state.
- Disabled state.
- Loading state jika menjalankan proses asynchronous.

Ketentuan:
- Primary digunakan untuk aksi utama.
- Secondary digunakan untuk aksi pendukung.
- Danger digunakan untuk tindakan destruktif.
- Ghost digunakan untuk aksi ringan.
- Button harus memiliki label yang jelas.
- Jangan menggunakan terlalu banyak primary button dalam satu section.

# 11. FORM RULES

Semua form harus memiliki:
- Label.
- Input yang sesuai.
- Placeholder jika diperlukan.
- Validation message.
- Required indicator jika wajib diisi.

Ketentuan:
- Gunakan ukuran input yang konsisten.
- Error message ditampilkan dekat dengan field terkait.
- Jangan hanya mengandalkan warna untuk menunjukkan error.
- Gunakan Zod untuk validasi schema.
- Gunakan React Hook Form untuk pengelolaan form jika sesuai.

# 12. TABLE RULES

Seluruh tabel harus memiliki:
- Header yang jelas.
- Row dengan spacing konsisten.
- Border atau divider tipis.
- Action column jika diperlukan.
- Pagination jika data banyak.
- Search dan filter jika dibutuhkan.

Ketentuan:
- Jangan menampilkan terlalu banyak informasi dalam satu row.
- Gunakan Badge untuk status.
- Gunakan format tanggal dan angka yang konsisten.
- Sediakan Empty State ketika data kosong.
- Pastikan tabel dapat digunakan pada layar kecil melalui responsive container atau alternatif tampilan yang sesuai.

# 13. DASHBOARD RULES

Dashboard setiap role harus menggunakan struktur visual yang sama, tetapi isi informasi disesuaikan dengan tanggung jawab masing-masing role.

Komponen dashboard:
- Page Header.
- Statistic Cards.
- Chart jika relevan.
- Recent Activities.
- Data Summary.
- Relevant Information.

Jangan menampilkan statistik yang tidak relevan dengan role pengguna.

# 14. ROLE-BASED UI

EduLMS memiliki lima role:

1. Admin
2. Guru
3. Siswa
4. Kurikulum
5. Kepala Sekolah

Ketentuan:
- Setiap role memiliki sidebar sesuai hak akses.
- Semua role menggunakan komponen visual yang sama.
- Menu hanya menampilkan fitur yang boleh diakses.
- Jangan menampilkan menu kosong atau tidak relevan.
- Hak akses wajib divalidasi di backend, bukan hanya disembunyikan di frontend.

Struktur menu harus mengikuti konfigurasi role yang sudah ditetapkan dalam project.

Aturan khusus:
- Siswa tidak memiliki menu Nilai.
- Admin berfokus pada master data dan manajemen user.
- Guru mengelola aktivitas pembelajaran dan nilai.
- Kurikulum memonitor guru dan akademik.
- Kepala Sekolah memonitor guru, siswa, dan laporan.

# 15. RESPONSIVE DESIGN

Gunakan pendekatan Desktop-first, mobile-responsive.

Target breakpoint:

| Device | Width |
|---|---:|
| Mobile | < 640px |
| Tablet | 640px–1023px |
| Desktop | 1024px–1439px |
| Large Desktop | >= 1440px |

Ketentuan:
- Target desain utama adalah desktop 1440px.
- Sidebar desktop dapat berubah menjadi drawer pada mobile.
- Card menggunakan responsive grid.
- Table harus tetap dapat diakses pada mobile.
- Form harus menyesuaikan lebar layar.
- Tidak boleh ada horizontal overflow pada halaman secara keseluruhan.
- Ukuran teks dan spacing harus tetap nyaman digunakan pada mobile.

# 16. INTERACTION & ANIMATION

Gunakan interaksi yang sederhana dan konsisten.

Ketentuan:
- Transition standar: 150ms–200ms.
- Hover harus memberikan feedback visual.
- Dropdown dan modal harus memiliki interaksi yang jelas.
- Loading state harus ditampilkan ketika data sedang diproses.
- Gunakan skeleton loading jika sesuai.
- Hindari animasi yang berlebihan.
- Hormati prefers-reduced-motion.

# 17. DATA & CONTENT

Gunakan data realistis sesuai konteks sekolah Indonesia.

Contoh:
- Budi Santoso
- Siti Rahma
- Ahmad Fauzan
- XI RPL 1
- XII TKJ 2
- X DKV 1
- Semester Ganjil
- Tahun Ajaran 2026/2027

Ketentuan:
- Jangan menggunakan Lorem Ipsum.
- Jangan menggunakan data acak yang tidak masuk akal.
- Gunakan format tanggal Indonesia.
- Gunakan Bahasa Indonesia untuk UI.
- Konsisten dalam penamaan menu, label, tombol, dan status.

# 18. TECHNICAL DESIGN RULES

Untuk implementasi frontend:

- Framework: Next.js.
- Language: TypeScript.
- Styling: Tailwind CSS.
- UI Components: shadcn/ui jika sesuai.
- Icons: Lucide React.
- Form: React Hook Form.
- Validation: Zod.
- Data Fetching: TanStack Query jika diperlukan.
- Charts: Recharts jika diperlukan.

Ketentuan:
- Gunakan TypeScript secara konsisten.
- Hindari penggunaan `any` tanpa alasan kuat.
- Pisahkan UI components, layouts, features, dan utilities.
- Gunakan design tokens untuk warna, typography, spacing, dan radius.
- Jangan menulis style berulang jika dapat dijadikan reusable component.
- Jangan mengubah struktur komponen global tanpa memeriksa dampaknya pada halaman lain.
- Jangan membuat data dummy sebagai pengganti API tanpa menandainya dengan jelas.
- Pisahkan business logic dari presentation logic.

# 19. ACCESSIBILITY

Pastikan:
- Setiap input memiliki label.
- Button memiliki nama aksi yang jelas.
- Icon-only button memiliki accessible label.
- Navigasi dapat digunakan dengan keyboard.
- Focus state terlihat.
- Kontras warna teks memadai.
- Modal memiliki perilaku keyboard yang benar.
- Jangan mengandalkan warna saja untuk menyampaikan informasi.

# 20. STRICT RULES FOR AI CODING AGENT

AI coding agent WAJIB mengikuti ketentuan berikut:

1. Baca DESIGN.md sebelum membuat atau mengubah UI.
2. Jangan membuat design system baru tanpa persetujuan.
3. Jangan mengubah warna utama, typography, spacing, atau layout global secara sembarangan.
4. Gunakan reusable components yang sudah tersedia.
5. Jangan membuat komponen duplikat dengan fungsi yang sama.
6. Pertahankan konsistensi sidebar, topbar, card, table, dan form.
7. Jangan mengubah tampilan halaman lain ketika mengerjakan satu halaman, kecuali memang diperlukan.
8. Jangan menghapus fitur atau komponen yang sudah berjalan tanpa alasan.
9. Jangan menambahkan dekorasi yang tidak dibutuhkan.
10. Pastikan setiap halaman mengikuti responsive design.
11. Pastikan semua button dan interaksi memiliki fungsi nyata.
12. Jangan membuat halaman hanya berdasarkan estetika; perhatikan usability dan kebutuhan pengguna.
13. Jika ada kebutuhan desain yang belum diatur, ikuti pola komponen yang sudah ada.
14. Jika terdapat konflik antara implementasi dan DESIGN.md, prioritaskan DESIGN.md kecuali ada instruksi eksplisit yang lebih baru.

# 21. FINAL DESIGN CHECKLIST

Sebelum menyelesaikan halaman, pastikan:

- [ ] Warna mengikuti color system.
- [ ] Typography mengikuti typography scale.
- [ ] Spacing konsisten.
- [ ] Border radius konsisten.
- [ ] Icon menggunakan Lucide React.
- [ ] Layout mengikuti struktur aplikasi.
- [ ] Sidebar dan topbar menggunakan komponen global.
- [ ] Reusable components digunakan.
- [ ] Tidak ada duplikasi komponen.
- [ ] Tidak ada Lorem Ipsum.
- [ ] Semua interaksi berfungsi.
- [ ] Loading, error, dan empty state tersedia jika diperlukan.
- [ ] Responsive pada desktop, tablet, dan mobile.
- [ ] Tidak ada horizontal overflow.
- [ ] Role-based UI sesuai hak akses.

---

**FINAL PRINCIPLE**

Consistency over creativity.

Jangan mengorbankan konsistensi desain demi membuat satu halaman terlihat berbeda. Setiap halaman EduLMS harus terasa sebagai bagian dari satu produk yang sama.

Setiap pengembangan harus mempertahankan identitas visual, usability, accessibility, dan struktur komponen yang telah ditetapkan dalam dokumen ini.
