# Spesifikasi Teknis & Fitur Frontend: Ruang Aman

Dokumen ini adalah panduan spesifikasi pengembangan **Frontend Web/PWA Ruang Aman** menggunakan **Next.js (JavaScript)** dan **Material UI (MUI)**. Dokumen ini berfokus pada arsitektur antarmuka, prinsip desain, daftar fitur, serta daftar endpoint API yang dikonsumsi oleh setiap halaman.

## 1. Identitas & Konfigurasi Dasar

**Ruang Aman** adalah aplikasi web pelaporan, pendampingan, dokumentasi bukti, triase risiko, dan perlindungan korban serta saksi kekerasan seksual di lingkungan kampus/institusi pendidikan.

* **Framework:** Next.js (App Router) dengan **JavaScript** (`.js` / `.jsx`).
* **UI Library:** Material UI (MUI v6) + `@mui/material-nextjs`.
* **Icon Library:** **Iconsax** (`iconsax-react`).
* **Konfigurasi API Base URL:** Disimpan pada environment variable `NEXT_PUBLIC_API_BASE_URL` di `.env.local`.
* **Autentikasi Klien:** Header `Authorization: Bearer <jwt>` (opsional untuk publik, wajib untuk area akun, Satgas, dan Super Admin; masa berlaku token 48 jam).

## 2. Prinsip Desain & Pengalaman Pengguna (UX)

### A. Trauma-Informed Design

* **Bahasa Empatik & Non-Victim-Blaming:** Seluruh label, panduan, pesan validasi, dan notifikasi menggunakan bahasa yang tenang, suportif, tidak menghakimi, dan tidak memaksa pengungkapan.
* **Opsi Lewati:** Setiap input non-kritis (seperti detail lokasi, kontak, atau relasi saksi) menyediakan opsi **"Lewati"** dan tidak boleh dipaksa wajib.
* **Alur Bertahap:** Formulir pelaporan dipecah menjadi beberapa langkah menggunakan MUI `Stepper` agar beban kognitif rendah.
* **Tombol Keluar Cepat (*Quick Exit*):** Tombol mengambang (*floating*) yang selalu aktif di halaman publik/pelapor. Saat ditekan (atau pintasan `Esc` 2x), aplikasi menghapus state sensitif dari memori dan langsung mengarahkan ulang dengan `window.location.replace('https://www.google.com')`.

### B. Privasi & Zero-Knowledge

* **Bebas Pelacak:** Tidak menggunakan analitik pihak ketiga (Google Analytics, Meta Pixel, dll.) di seluruh aplikasi, terutama pada alur pelaporan, pelacakan, brankas bukti, dan chat.
* **Proteksi PIN:** `pin` tidak pernah disimpan di `localStorage`, `cookies`, atau dicetak ke `console.log`.
* **Penyamaran Judul Tab (*Disguised Title*):** Pengguna dapat mengaktifkan mode penyamaran judul tab browser saat membuka chat atau riwayat kasus.

### C. Zero Barrier (Tanpa Wajib Login)

* Seluruh fitur utama pelapor (Buat Laporan, Brankas Bukti, Lacak Kasus, Hapus Laporan, Chat Pelapor, Direktori Bantuan, Edukasi, Peta Panas) dapat diakses langsung tanpa registrasi atau login.

## 3. Design System Material UI (MUI) & Iconsax

Tema dikelola secara terpusat di `src/theme/theme.js` melalui `createTheme()`:

* **Palet Warna:**
  * `primary.main`: `#514B7D` (Deep Muted Indigo — tenang, aman, dan suportif)
  * `secondary.main`: `#292738` (Dark Slate Violet — tegas dan elegan)
  * `background.default`: `#FBF8FD` (Soft Lavender Off-White — lembut dan nyaman di mata)
  * `background.paper`: `#FFFFFF`
  * `text.primary`: `#292738`
  * `error.main`: `#C84B31` (Terracotta lembut untuk aksi darurat/hapus)

* **Tipografi & Bentuk:**
  * Font: `Plus Jakarta Sans` / `Inter` (`next/font/google`) dengan `lineHeight: 1.6`.
  * `shape.borderRadius`: `12`.

* **Ikonografi (`iconsax-react`):**
  * Seluruh ikon aplikasi menggunakan paket **`iconsax-react`** (tanpa `@mui/icons-material`).
  * **Gaya Varian:** Gunakan varian `Bulk` untuk ilustrasi fitur/kartu dan varian `Linear` untuk tombol aksi, input, serta navigasi agar selaras dengan estetika *trauma-informed* yang lembut.
  * **Integrasi MUI:** Render ikon Iconsax di dalam Client Component (`'use client'`) sebagai `startIcon` / `endIcon` pada MUI `Button` atau di dalam MUI `IconButton` dengan `color="currentColor"` dan ukuran standar `20` atau `24`.
  * **Pemetaan Ikon Utama:** `ShieldSecurity` (keamanan/privasi), `DocumentUpload` (unggah bukti), `Lock1` (brankas/PIN), `Copy` (salin kode kasus), `MessageText` (chat aman), `Call` & `Whatsapp` (direktori bantuan), `Eye` / `EyeSlash` (penyamaran tampilan), `Trash` (hapus laporan/data), `LogoutCurve` (Quick Exit / keluar).

* **Komponen Status & Prioritas (MUI `Chip`):**
  * **Prioritas Triase:** `Darurat / Kritis` (`error`), `Tinggi` (`warning`), `Sedang` (`info`), `Standar` (`default`).
  * **Status Kasus:** `Diterima` (biru), `Ditinjau` (kuning/amber), `Dalam Pendampingan` (ungu), `Selesai` (hijau).

## 4. Matriks Fitur & Endpoint yang Digunakan

| Halaman / Modul Frontend | Route Next.js | Fitur Utama | Endpoint API yang Digunakan | Akses |
|---|---|---|---|---|
| **Beranda** | `/` | CTA Lapor & Lacak, status layanan, pintasan darurat | `GET /`, `GET /api/directory` | Publik |
| **Buat Laporan** | `/lapor` | Form 5 langkah (Stepper), upload bukti (maks. 10 MB), tautan `vault_key`, layar Kode Kasus & PIN | `POST /api/reports/create` | Publik / JWT |
| **Brankas Bukti Pra-Lapor** | `/brankas` | Unggah bukti sebelum siap melapor & dapatkan `vault_key` | `POST /api/vault/upload` | Publik |
| **Lacak & Hapus Laporan** | `/lacak` | Cek status, prioritas, riwayat status, dan hapus permanen | `POST /api/reports/track`, `DELETE /api/reports/delete` | Kode Kasus + PIN |
| **Chat Aman** | `/chat` | Komunikasi terikat kasus (Pelapor & Satgas) | `GET /api/chat/messages`, `POST /api/chat/send` | Kode Kasus + PIN / JWT |
| **Direktori Bantuan** | `/direktori` | Daftar layanan & kontak darurat, filter kategori/kota | `GET /api/directory?category=&city=` | Publik |
| **Pusat Edukasi** | `/edukasi`, `/edukasi/[id]` | Daftar artikel edukasi, filter kategori, baca detail | `GET /api/public/education?category=`, `GET /api/articles?category=`, `GET /api/articles/{id}` | Publik |
| **Peta Panas Kampus** | `/peta-panas` | Visualisasi area risiko dengan ambang *k-anonymity* | `GET /api/public/heatmap?k=5` | Publik |
| **Autentikasi** | `/masuk`, `/daftar` | Login & registrasi opsional (multi-role) | `POST /api/auth/login`, `POST /api/auth/register` | Publik |
| **Riwayat Saya** | `/riwayat` | Daftar laporan milik akun teridentifikasi | `GET /api/reports/my-reports` | JWT (`pelapor`, `saksi`) |
| **Dashboard Satgas** | `/satgas/dashboard` | Daftar seluruh kasus + filter status, prioritas, kategori | `GET /api/satgas/reports?status=&priority=&category=` | JWT (`satgas`, `super_admin`) |
| **Detail Kasus Satgas** | `/satgas/kasus/[case_code]` | Detail kasus, preview bukti, update status, catatan internal, chat | `GET /api/satgas/reports/{case_code}`, `POST /api/satgas/reports/update-status`, `POST /api/satgas/reports/notes`, `GET /api/chat/messages`, `POST /api/chat/send`, `GET /uploads/{file}` | JWT (`satgas`, `super_admin`) |
| **Dashboard Admin** | `/admin/dashboard` | Statistik agregat laporan & distribusi grafik | `GET /api/admin/stats` | JWT (`super_admin`) |
| **Manajemen Pengguna** | `/admin/pengguna` | Lihat daftar user & aktif/nonaktif akun | `GET /api/admin/users`, `POST /api/admin/users/toggle` | JWT (`super_admin`) |
| **Manajemen Direktori** | `/admin/direktori` | Tambah, ubah, dan hapus data direktori bantuan | `GET /api/directory`, `POST /api/admin/directory`, `PUT /api/admin/directory/{id}`, `DELETE /api/admin/directory/{id}` | JWT (`super_admin`) |
| **Manajemen Artikel** | `/admin/artikel` | Tambah, ubah, dan hapus artikel edukasi | `GET /api/articles`, `POST /api/admin/articles`, `PUT /api/admin/articles/{id}`, `DELETE /api/admin/articles/{id}` | JWT (`super_admin`) |

## 5. Rincian Fitur & Spesifikasi Antarmuka per Halaman

### A. Area Publik & Pelapor

#### 1. Beranda (`/`)

* **Endpoint:** `GET /` (cek status layanan opsional), `GET /api/directory` (menampilkan kontak `is_emergency: true`).
* **Komponen MUI & Iconsax:** `Container`, `Typography`, `Stack`, `Button`, `Card`, `Grid`, ikon `ShieldSecurity`, `SearchNormal1`, `CallCalling`.
* **Fungsi:** Menyediakan 2 tombol aksi utama (**Buat Laporan Aman** & **Lacak Laporan**), pintasan cepat ke Brankas Bukti, Edukasi, Peta Panas, serta kartu nomor darurat.

#### 2. Buat Laporan (`/lapor`)

* **Endpoint:** `POST /api/reports/create` (`multipart/form-data`, sertakan JWT hanya jika pengguna sedang login).
* **Komponen MUI & Iconsax:** `Stepper`, `Step`, `StepLabel`, `RadioGroup`, `Select`, `TextField`, `Switch`, `Alert`, `Card`, `IconButton` dengan ikon `DocumentUpload`, `Copy`, `TickCircle`.
* **Alur 5 Langkah:**
  1. **Peran & Privasi:** `reporter_type` (`korban` / `saksi`), `witness_relation` (opsional jika saksi), `privacy_mode` (`anonim`, `anonim_terlindung`, `teridentifikasi`), serta `contact_name` dan `contact_channel` (opsional, disembunyikan pada mode anonim).
  2. **Detail Kejadian:** `incident_category` (wajib), `incident_time_range`, `campus_area`, `location_detail` (opsional), `perpetrator_relation`, `description`.
  3. **Evaluasi Keamanan:** Pertanyaan Ya/Tidak untuk `immediate_threat`, `power_imbalance`, dan persetujuan `external_consent`.
  4. **Lampiran Bukti:** Multi-file upload `evidence_files[]` (validasi total ukuran maksimal **10 MB** di klien) dan input opsional `vault_key`.
  5. **Konfirmasi Kredensial:** Setelah berhasil (`200`), tampilkan `case_code` (`RA-XXXX-XXXX`) dan `pin` sekali-muncul lengkap dengan tombol **Salin** (`Copy` dari Iconsax) serta pengingat bahwa PIN tidak dapat dilihat kembali.

#### 3. Brankas Bukti Pra-Lapor (`/brankas`)

* **Endpoint:** `POST /api/vault/upload` (`multipart/form-data`, field `evidence_file`).
* **Komponen MUI & Iconsax:** `Paper` (area *drag-and-drop*), `LinearProgress`, `Alert`, `IconButton` dengan ikon `FolderCloud` dan `Copy`.
* **Fungsi:** Mengamankan bukti digital sebelum pengguna siap melapor. Menampilkan `vault_key` dan `file_id` untuk disalin dan digunakan di halaman `/lapor`.

#### 4. Lacak & Hapus Laporan (`/lacak`)

* **Endpoint:** `POST /api/reports/track` dan `DELETE /api/reports/delete` (body JSON: `case_code` & `pin`).
* **Komponen MUI & Iconsax:** `TextField`, `Button`, `Card`, `Chip`, `Stepper` vertikal (lini masa `status_history`), `Dialog` konfirmasi hapus, ikon `SearchStatus`, `MessageText`, `Trash`.
* **Fungsi:**
  * Menampilkan `status`, `priority_level`, jumlah bukti (`evidence_count`), dan riwayat perkembangan kasus.
  * Tombol pintasan langsung ke **Chat Aman** (`/chat`) dengan menyimpan kredensial hanya di memori state sementara.
  * Menangani respons error secara empatik: `401` (kode/PIN salah), `404` (tidak ditemukan), `429` (terlalu banyak percobaan PIN).
  * Fitur **Hapus Laporan Permanen** dengan dialog konfirmasi ganda.

#### 5. Chat Aman (`/chat`)

* **Endpoint:** `GET /api/chat/messages` (`?case_code=&pin=` untuk pelapor, atau JWT untuk Satgas) dan `POST /api/chat/send`.
* **Komponen MUI & Iconsax:** `Paper`, `Box`, `TextField`, `IconButton`, `Chip`, `Switch` (*Disguised Title*), ikon `Send2`, `EyeSlash`, `Lock`.
* **Fungsi:** Ruang pesan dua arah terikat kasus yang menampilkan `sender_alias`, `sender_role`, isi `message`, dan waktu `created_at_iso`. Mendukung pembaruan berkala (*polling*) dan penyamaran judul tab.

#### 6. Direktori Bantuan (`/direktori`)

* **Endpoint:** `GET /api/directory?category=&city=`.
* **Komponen MUI & Iconsax:** `TextField` (cari kota/unit), `Select` (kategori), `Grid`, `Card`, `Chip`, `Button`, ikon `Call`, `Whatsapp`, `Location`, `Clock`.
* **Fungsi:** Menampilkan daftar layanan pendampingan (`name`, `category`, `city_or_unit`, `service_hour`, `description`) dengan penanda khusus untuk layanan darurat (`is_emergency: true`), serta tombol langsung **Telepon** (`tel:`) dan **WhatsApp** (`wa.me/`).

#### 7. Pusat Edukasi & Artikel (`/edukasi` & `/edukasi/[id]`)

* **Endpoint:** `GET /api/public/education?category=` / `GET /api/articles?category=` dan `GET /api/articles/{id}`.
* **Komponen MUI & Iconsax:** `Chip` filter kategori, `Card`, `CardActionArea`, `Typography`, `Skeleton`, ikon `Book1`, `Clock`, `ArrowLeft`.
* **Fungsi:** Menampilkan daftar materi edukasi dengan ringkasan (`short_description`) dan estimasi waktu baca (`read_time_minutes`), serta halaman baca detail yang bersih dan nyaman.

#### 8. Peta Panas Kampus (`/peta-panas`)

* **Endpoint:** `GET /api/public/heatmap?k=5`.
* **Komponen MUI & Iconsax:** `Alert` (menampilkan `privacy_notice`), `Grid`, `Card`, `Chip` (`risk_level`), grafik distribusi waktu (`time_distribution`), ikon `Map1`, `ShieldTick`.
* **Fungsi:** Menampilkan daftar/visualisasi area kampus (`visible_areas`) yang memenuhi ambang *k-anonymity*, beserta ringkasan area yang disamarkan (`masked_areas_count` & `masked_reports_total`).

### B. Autentikasi & Riwayat Pengguna (Opsional)

#### 9. Masuk & Daftar (`/masuk`, `/daftar`)

* **Endpoint:** `POST /api/auth/login` dan `POST /api/auth/register`.
* **Komponen MUI & Iconsax:** `Card`, `TextField`, `Button`, `Alert`, ikon `User`, `Key`, `Eye`, `EyeSlash`.
* **Validasi Klien:** `username` minimal 3 karakter, `password` minimal 6 karakter, `display_name` opsional (boleh nama samaran), `email`, `phone`. Tangani error `409` jika username sudah dipakai.
* **Redirect Role Setelah Login:**
  * `pelapor` / `saksi` → `/riwayat`
  * `satgas` → `/satgas/dashboard`
  * `super_admin` → `/admin/dashboard`

#### 10. Riwayat Laporan Saya (`/riwayat`)

* **Endpoint:** `GET /api/reports/my-reports` (wajib JWT).
* **Komponen MUI & Iconsax:** `Table` / `Card` list, `StatusChip`, `PriorityChip`, ikon `DocumentText`, `FolderOpen`.
* **Fungsi:** Menampilkan daftar laporan teridentifikasi milik akun (`case_code`, `incident_category`, `priority_level`, `status`, `created_at_iso`, daftar `evidence_files`, dan `status_history`).

### C. Portal Satgas (`satgas` & `super_admin`)

#### 11. Dashboard Kasus Satgas (`/satgas/dashboard`)

* **Endpoint:** `GET /api/satgas/reports?status=&priority=&category=`.
* **Komponen MUI & Iconsax:** `Drawer` (sidebar), `Select` (filter `status`, `priority`, `category`), `Table` / `DataGrid`, `StatusChip`, `PriorityChip`, ikon `Filter`, `Danger`.
* **Fungsi:** Menampilkan seluruh laporan masuk dengan penekanan visual pada prioritas `Darurat / Kritis` dan indikator ancaman segera (`immediate_threat`).

#### 12. Detail & Penanganan Kasus (`/satgas/kasus/[case_code]`)

* **Endpoint:**
  * `GET /api/satgas/reports/{case_code}`
  * `POST /api/satgas/reports/update-status` (`case_code`, `status`, `verification_status`, `public_note`)
  * `POST /api/satgas/reports/notes` (`case_code`, `note`, `verification_flag`)
  * `GET /api/chat/messages` & `POST /api/chat/send` (JWT Satgas, tanpa PIN)
  * `GET /uploads/{file}` (tautan berkas bukti fallback lokal jika bukan URL Cloudinary)
* **Komponen MUI & Iconsax:** `Grid` 2 kolom, `Tabs`, `Card`, `List`, `TextField`, `Select`, `Button`, `Chip`, ikon `Verify`, `NoteText`, `DocumentDownload`, `MessageText`.
* **Fungsi:** Menampilkan detail laporan, skor triase (`risk_score`), daftar bukti beserta hash `sha256_hash` & timestamp `uploaded_at_iso`, panel pembaruan status publik, panel catatan internal rahasia, dan tab chat langsung dengan pelapor.

### D. Portal Super Admin (`super_admin`)

#### 13. Dashboard Statistik (`/admin/dashboard`)

* **Endpoint:** `GET /api/admin/stats`.
* **Komponen MUI & Iconsax:** `Grid`, `Card` KPI (`total_reports`, `immediate_threat_count`, `total_satgas_users`), grafik distribusi (`status_distribution`, `priority_distribution`, `category_distribution`), ikon `Chart2`, `People`, `Warning2`.

#### 14. Manajemen Pengguna (`/admin/pengguna`)

* **Endpoint:** `GET /api/admin/users` dan `POST /api/admin/users/toggle` (`{ user_id }`).
* **Komponen MUI & Iconsax:** `Table`, `Switch` (aktif/nonaktif akun), `Chip` role, `Dialog` konfirmasi, ikon `UserTick`, `UserRemove`.

#### 15. Manajemen Direktori Bantuan (`/admin/direktori`)

* **Endpoint:** `GET /api/directory`, `POST /api/admin/directory`, `PUT /api/admin/directory/{id}`, `DELETE /api/admin/directory/{id}`.
* **Komponen MUI & Iconsax:** `Table`, `Dialog` form CRUD (`name`, `category`, `city_or_unit`, `phone`, `whatsapp`, `service_hour`, `description`, `is_emergency`), `Switch`, `IconButton` dengan ikon `Add`, `Edit2`, `Trash`.

#### 16. Manajemen Artikel Edukasi (`/admin/artikel`)

* **Endpoint:** `GET /api/articles`, `POST /api/admin/articles`, `PUT /api/admin/articles/{id}`, `DELETE /api/admin/articles/{id}`.
* **Komponen MUI & Iconsax:** `Table`, `Dialog` form CRUD (`category`, `title`, `short_description`, `content`, `read_time_minutes >= 1`), `IconButton` dengan ikon `Add`, `Edit2`, `Trash`.

## 6. Aturan Client HTTP & Penanganan Error

Seluruh panggilan API dipusatkan melalui wrapper `src/services/apiClient.js`:

1. **Header Otomatis:**
   * Request JSON menggunakan `Content-Type: application/json`.
   * Request `FormData` (`/api/reports/create`, `/api/vault/upload`) **tidak boleh** menetapkan `Content-Type` secara manual agar browser membuat *boundary* secara otomatis.
   * Tambahkan `Authorization: Bearer <jwt>` hanya jika sesi login aktif.

2. **Fallback Parsing Error:** Periksa `Content-Type` respons. Jika JSON, tampilkan `data.message`; jika `text/plain`, tampilkan teks respons sebagai fallback menggunakan MUI `Snackbar` / `Alert`.

3. **Penanganan Kode Status:**
   * `401`: Sesi habis atau PIN/kredensial tidak cocok.
   * `403`: Akun dinonaktifkan atau role tidak berwenang.
   * `409`: Username sudah terdaftar.
   * `429`: Batas percobaan PIN tercapai (tampilkan pesan tunggu yang tenang).

## 7. Struktur Direktori Proyek Next.js (JavaScript)

```text
ruang-aman-frontend/
├── public/
│   ├── manifest.json
│   └── icons/
├── src/
│   ├── app/
│   │   ├── layout.js                      # AppRouterCacheProvider + ThemeProvider + AuthProvider + QuickExit
│   │   ├── page.js                        # Beranda
│   │   ├── lapor/page.js                  # Form Pelaporan 5 Langkah
│   │   ├── brankas/page.js                # Brankas Bukti Pra-Lapor
│   │   ├── lacak/page.js                  # Lacak & Hapus Laporan
│   │   ├── chat/page.js                   # Chat Aman
│   │   ├── direktori/page.js              # Direktori Bantuan
│   │   ├── edukasi/
│   │   │   ├── page.js                    # Daftar Artikel Edukasi
│   │   │   └── [id]/page.js               # Detail Artikel
│   │   ├── peta-panas/page.js             # Peta Panas Kampus
│   │   ├── masuk/page.js                  # Login
│   │   ├── daftar/page.js                 # Registrasi
│   │   ├── riwayat/page.js                # Riwayat Laporan Saya
│   │   ├── satgas/
│   │   │   ├── layout.js                  # RoleGuard (satgas, super_admin) + Sidebar
│   │   │   ├── dashboard/page.js          # Daftar Kasus Satgas
│   │   │   └── kasus/[case_code]/page.js  # Detail, Status, Catatan Internal, Chat
│   │   └── admin/
│   │       ├── layout.js                  # RoleGuard (super_admin) + Sidebar
│   │       ├── dashboard/page.js          # Statistik Agregat
│   │       ├── pengguna/page.js           # Manajemen Pengguna
│   │       ├── direktori/page.js          # CRUD Direktori
│   │       └── artikel/page.js            # CRUD Artikel
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   ├── QuickExitButton.jsx
│   │   │   ├── DisguiseToggle.jsx
│   │   │   ├── PriorityChip.jsx
│   │   │   ├── StatusChip.jsx
│   │   │   └── RoleGuard.jsx
│   │   ├── report/
│   │   │   ├── ReportStepper.jsx
│   │   │   ├── EvidenceUploader.jsx
│   │   │   └── CaseCredentialCard.jsx
│   │   ├── chat/
│   │   │   └── SecureChatBox.jsx
│   │   └── dashboard/
│   │       ├── StatsCharts.jsx
│   │       └── HeatmapVisualizer.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── services/
│   │   ├── apiClient.js
│   │   ├── authService.js
│   │   ├── reportService.js
│   │   ├── chatService.js
│   │   ├── publicService.js
│   │   ├── satgasService.js
│   │   └── adminService.js
│   ├── theme/
│   │   └── theme.js
│   └── utils/
│       ├── formatters.js
│       └── privacy.js
├── .env.local.example
├── next.config.mjs
└── package.json
```

## 8. Setup Proyek & Checklist Verifikasi

### Setup Cepat

```bash
# 1. Buat proyek Next.js (JavaScript + App Router)
npx create-next-app@latest ruang-aman-frontend --js --app --src-dir --no-tailwind --eslint

# 2. Instal Material UI dan Iconsax
cd ruang-aman-frontend
npm install @mui/material @emotion/react @emotion/styled @mui/material-nextjs iconsax-react

# 3. Konfigurasi base URL API
echo "NEXT_PUBLIC_API_BASE_URL=https://ruang-aman-backend.vercel.app" > .env.local

# 4. Jalankan mode pengembangan
npm run dev
```

### Checklist Verifikasi Frontend

* [ ] Semua halaman publik (`/lapor`, `/brankas`, `/lacak`, `/chat`, `/direktori`, `/edukasi`, `/peta-panas`) berfungsi penuh tanpa login.
* [ ] Tidak ada tracker atau analitik pihak ketiga di aplikasi.
* [ ] `pin` dan narasi laporan tidak pernah disimpan di `localStorage` atau dicetak di `console`.
* [ ] Tombol *Quick Exit* berfungsi cepat dan membersihkan state sensitif.
* [ ] Validasi ukuran total bukti (`<= 10 MB`) berjalan sebelum kirim ke `/api/reports/create`.
* [ ] Proteksi RBAC berjalan ketat untuk route `/riwayat`, `/satgas/*`, dan `/admin/*`.
* [ ] Seluruh pesan error dan validasi menggunakan bahasa empatik dan non-victim-blaming.