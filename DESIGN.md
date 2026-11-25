# Design System: Ruang Aman

> **Dokumen Panduan Desain & Standar Visual Frontend**  
> Sumber Kebenaran Desain (*Single Source of Truth*) untuk seluruh layar, komponen, dan alur aplikasi **Ruang Aman** (Next.js 16 + Material UI).  
> Selaras 1:1 dengan Figma Workspace (`ZPYucan9y4jWqZcshvfGQV`).

---

## 1. Visual Theme & Atmosphere

Ruang Aman adalah platform layanan pendampingan, pelaporan aman, brankas bukti digital, dan direktori konseling bagi sivitas akademika. Pendekatan visual dibangun berdasarkan prinsip **Keamanan Psikologis (*Psychological Safety*)**, **Ketenangan Klinis yang Hangat (*Dignified Calm*)**, dan **Integritas Institusional Tinggi**.

### Profil Desain (*Taste Spectrum Metrics*)
- **Density (Kerapatan):** `4/10` (*Balanced & Airy*). Ruang napas lapang, tidak sesak, mengurangi beban kognitif korban atau pelapor yang sedang mengalami tekanan emosional.
- **Variance (Variasi Layout):** `6/10` (*Structured Asymmetry*). Menggabungkan grid editorial terstruktur dengan aksen asimetris dinamis (seperti kartu hero island membulat dan kartu mockup bersudut miring halus `rotate(1deg)`).
- **Motion (Interaktivitas Gerak):** `5/10` (*Tactile & Reassuring*). Transisi halus berbobot pegas (*spring physics*), tanpa gerakan mendadak (*abrupt jumps*) atau animasi berlebihan yang memicu kecemasan.

---

## 2. Color Palette & Semantic Roles

Warna dikalibrasi secara ketat untuk menghindari estetika AI generik (dilarang menggunakan gradien neon, cyan/magenta elektrik, atau glow ungu neon).

### Palette Token Utama

| Nama Token | Nilai Hex | Peran & Penggunaan Fungsional |
| :--- | :--- | :--- |
| **Deep Plum Slate** (Primary Brand) | `#514B7D` | Tombol CTA utama, status aktif, overline tracking, aksen judul, ikon primer. |
| **Deep Forest Emerald** (Safe Accent) | `#305F4E` | Status sukses, badge terverifikasi, lingkaran langkah selesai `✓`, tombol aman. |
| **Charcoal Ink** (Heading Dark) | `#252538` | Teks judul utama (H1–H3), label formulir tebal, kontras tinggi yang nyaman dibaca. |
| **Muted Slate Ink** (Body / Secondary) | `#626477` | Teks paragraf, deskripsi bantuan, subjudul penjelasan, placeholder sekunder. |
| **Muted Dust Gray** (Tertiary / Meta) | `#85818C` | Waktu baca, metadata tanggal/jam, penghitung karakter, label langkah non-aktif. |
| **Canvas Background** (Off-White) | `#FAFAFC` / `#FBF8FD` | Latar belakang seluruh halaman canvas. Mencegah silau putih murni (*clinical glare*). |
| **Pure White Surface** (Card / Input) | `#FFFFFF` | Latar belakang kartu konten, input formulir, accordion, dan modal. |
| **Structural Divider Border** | `#E7E3EB` | Garis batas 1px pada kartu, input, pemisah list riwayat, dan garis tabel. |

### Tint & Background Accents

| Nama Token | Nilai Hex | Penggunaan Spesifik |
| :--- | :--- | :--- |
| **Soft Lavender Fill** | `#F0EDF5` / `#F2EEFA` | Latar kartu pulau hero, box informasi "Pesan kasus", badge kategori. |
| **Sage Mint Fill** | `#E1EEE7` / `#EBF4F0` | Badge status "Dalam Pendampingan", box bantuan aman, lingkaran checkmark selesai. |
| **Amber Warning Surface** | `#FFFBF3` | Kotak peringatan keamanan (misal: pengingat penyimpanan kode laporan & PIN). |
| **Amber Warning Border** | `rgba(185, 135, 38, 0.25)` | Border box peringatan keamanan. |
| **Amber Warning Text** | `#B98726` | Judul box peringatan keamanan. |

> [!IMPORTANT]
> **Larangan Warna Mutlak:**
> - Jangan pernah menggunakan hitam murni (`#000000`). Selalu gunakan Charcoal Ink (`#252538`).
> - Dilarang menambahkan efek *neon glow*, *drop shadow* berwarna ungu neon, atau gradien warna-warni yang mencolok.

---

## 3. Typographic Architecture & Hierarchy

Sistem tipografi memadukan font sans-serif modern yang bersahabat namun tegas dengan keterbacaan tinggi.

### Font Stacks
- **Display & Headings:** `Plus Jakarta Sans`, sans-serif (`var(--font-plus-jakarta)`)
- **Body, Forms & UI Text:** `Inter`, system-ui, sans-serif (`var(--font-inter)`)
- **Monospace (Code & PIN):** `JetBrains Mono`, `Roboto Mono`, monospace

### Skala Tipografi (*Type Scale*)

| Elemen | Ukuran (px / rem) | Weight | Line Height | Tracking | Karakter Visual |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Overline Category / Kicker** | `11px` | `800` (Bold) | `1.2` | `+1.43px` (Uppercase) | Tegas, memandu pembaca, warna `#514B7D`. |
| **Display / Hero H1** | `44px` – `52px` | `650` – `700` | `1.15` – `1.2` | `-0.02em` | Masif, bersahabat, tanpa wrap berlebih. |
| **Section Heading (H2)** | `28px` – `32px` | `650` | `1.25` | `-0.01em` | Warna `#252538`, Plus Jakarta Sans. |
| **Card / Widget Title (H3)** | `16px` – `20px` | `700` | `1.3` | normal | Tegas, jelas, kontras langsung dengan deskripsi. |
| **Body Primary** | `14px` – `15px` | `400` – `500` | `1.6` | normal | Maksimal 65–75 karakter per baris (*comfortable reading*). |
| **Body Secondary / Caption** | `12px` – `13px` | `400` – `500` | `1.55` | normal | Warna `#626477`, penjelasan formulir & catatan. |
| **Meta / Timestamps** | `10px` – `11px` | `500` – `600` | `1.3` | normal | Warna `#85818C`, waktu dan tanggal riwayat. |

---

## 4. Component Standards & Anatomy

### A. Navigation Architecture (Pemisahan Ketat `PublicNav` vs `QuietHeader`)
Untuk mencegah terjadinya *bug* navigasi ganda (*dual navbar*), sistem menerapkan aturan ketat:

1. **`Navbar` (Public Navigation Bar):**
   - Digunakan secara eksklusif pada halaman informasi publik: **Beranda (`/`)**, **Direktori Layanan (`/direktori`)**, **Edukasi (`/edukasi`)**, dan **Dashboard Kasus setelah login**.
   - Berisi logo `Ruang Aman`, menu navigasi (`Beranda`, `Cara Kerja`, `Layanan Bantuan`, `Edukasi`), tombol `Lacak Laporan`, dan tombol `Mulai Melapor`.
2. **`QuietHeader` (Alur Terfokus / Confidential Flow):**
   - Digunakan pada alur sensitif: **Pelaporan (`/lapor`)**, **Akses Lacak Laporan (`/lacak`)**, dan **Pesan Kasus / Chat (`/chat`)**.
   - Menggunakan mode `clean={true}`: hanya merender Logo `Ruang Aman` di sisi kiri dan label status/nomor kasus/subjudul di sisi kanan.
   - **Shell Rule:** Diatur melalui `isQuietFlow` pada `PublicShell.jsx` sehingga shell tidak pernah menyelipkan `Navbar` umum secara ganda pada halaman-halaman ini.

### B. Tombol & Aksi (*Button System*)
- **Primary Contained Button:**
  - Latar: `#514B7D`, teks putih, `fontWeight: 700`, radius `10px` (atau `100px` untuk pill).
  - Bayangan: `0 8px 24px rgba(81, 75, 125, 0.25)`.
  - Hover: `#3E3960`, tanpa pembesaran skala yang ekstrem.
- **Secondary Outlined Button:**
  - Latar: `#FFFFFF`, border `1px solid #E7E3EB`, teks `#252538`, radius `10px`.
  - Hover: border `#D1CED8`, latar `#F5F3F7`.
- **Standar Ikon Panah (`<ArrowIcon />`):**
  - **Dilarang keras** menggunakan simbol panah teks Unicode seperti `→`, `->`, atau `&rarr;`.
  - Wajib menggunakan komponen SVG kustom `ArrowIcon` ([src/components/common/ArrowIcon.jsx](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/components/common/ArrowIcon.jsx)) dengan sudut siku bersih (*clean arrowhead*), `strokeWidth` `1.4 – 2.0`, serta `strokeLinecap="round"`.

### C. Sistem Darurat "Keluar Cepat" (*Quick Exit & Disguise System*)
- Komponen mengambang (*floating pill*) yang tersemat permanen di pojok kanan bawah layar:
  - Posisi: `fixed`, `bottom: 24px`, `right: 24px`, `zIndex: 9999`.
  - Warna: `#252538`, teks putih, radius `999px`, ikon keluar `[→`.
  - Hotkey: Menekan tombol `Escape` dua kali berturut-turut langsung mengaktifkan mode penyamaran (*Disguise Mode*) seketika ke halaman portal pencarian artikel akademik netral.

### D. Kartu & Wadah Konten (*Cards & Surfaces*)
- **Radius Standar:**
  - `10px` – `12px`: Tombol, input teks, badge status, box info kecil.
  - `16px`: Kartu dashboard riwayat, timeline stepper, box pesan obrolan.
  - `20px` – `24px`: Kartu opsi pelaporan, modal sukses, kartu pulau hero.
- **Batas Border:** `1px solid #E7E3EB` seragam.
- **Bayangan Halus:** `0 20px 48px rgba(37, 37, 56, 0.06)` (hanya pada kartu mengambang utama).

### E. Formulir & Masukan (*Forms & Inputs*)
- Input teks berlatar putih dengan border `1px solid #E7E3EB` dan radius `10px`.
- Fokus: border berubah tegas menjadi `#514B7D`.
- Badge Keharusan Kolom:
  - `Wajib`: Latar `#F2EEFA`, teks `#514B7D`, ukuran `10px`, tebal `700`.
  - `Opsional`: Latar `#F0EDF5`, teks `#514B7D`, ukuran `10px`, tebal `700`.
- Dropdown Material UI menggunakan `slotProps={{ select: { displayEmpty: true, renderValue: ... } }}` untuk mencegah atribut DOM ilegal.

### F. Sistem Stepper & Linimasa Progres
1. **Vertical Stepper (Alur Pelaporan Multi-Langkah):**
   - Kolom sidebar kiri selebar `260px`.
   - Garis vertikal menghubungkan lingkaran langkah.
   - Langkah selesai: Lingkaran hijau mint `#E1EEE7` dengan centang hijau `#305F4E` (`✓`).
   - Langkah aktif: Terbungkus kartu putih berelevasi (`boxShadow: '0 8px 24px rgba(37, 37, 56, 0.04)'`), lingkaran ungu `#514B7D` dengan angka putih.
   - Status otomatis di bagian bawah: `📄 Draf tersimpan otomatis · Baru saja`.
2. **Horizontal Circle Milestone (Alur Penanganan Kasus):**
   - Linimasa 4 tahap horizontal di dalam kartu putih: `Diterima` → `Ditinjau` → `Dalam Pendampingan` → `Ditutup`.
   - Jalur progres hijau solid (`#305F4E`) hingga tahap aktif saat ini.

### G. Antarmuka Obrolan Kasus (*Case Chat UI*)
- Layout 2 kolom layar penuh (`height: '100vh'`, `overflow: 'hidden'`):
  - **Sidebar Kiri (295px):** Menampilkan tombol kembali ke laporan, badge nomor laporan aktif, dan pengingat privasi enkripsi.
  - **Area Obrolan Kanan:** 
    - Header petugas dengan avatar `PA` dan indikator respons waktu nyata.
    - Bubble pesan petugas: `#F5F3F7` (abu-abu lavender), teks `#252538`.
    - Bubble pesan pengguna: `#514B7D` (ungu tua), teks `#FFFFFF`, tanda centang ganda dibaca (`Dibaca ✓✓`).
    - Input bar bawah: Tombol klip berkas `📎`, input teks lapang, tombol kirim pesawat kertas, dan disclaimer keamanan.

---

## 5. Layout & Responsive Principles

- **Lebar Kontainer Maksimum:** Kontainer utama dibatasi `1200px` (`Container maxWidth="lg"`).
- **Aturan Lebar Penuh (*No Artificial Width Cuts*):**
  - Komponen seperti daftar FAQ, kartu hero island, dan tabel harus mengisi penuh lebar `100%` dari kontainer `1200px` untuk menghindari ruang kosong asimetris yang canggung.
  - Untuk konten yang sengaja dipusatkan (misalnya kartu login lacak laporan atau kartu modal sukses), gunakan pembungkus yang terpusat secara eksplisit (`maxWidth: 480px` atau `620px` dengan `mx: 'auto'`).
- **Penyusutan Responsif Mobile (< 768px):**
  - Seluruh layout 2 kolom (seperti vertical stepper pada laporan dan sidebar pada chat) mengecil (*collapse*) secara otomatis menjadi 1 kolom vertikal yang bersih.
  - Target sentuh (*touch target*) untuk tombol dan opsi pilihan minimal `44px × 44px`.

---

## 6. Persistensi State & URL Synchronization

Pada alur pemantauan kasus (`/lacak`), status pelacakan tidak boleh hilang saat pengguna melakukan penyegaran halaman (*refresh*):
- Setiap pengiriman formulir kode laporan dan PIN harus menyinkronkan URL melalui parameter:  
  `/lacak?case_code={KODE}&pin={PIN}`
- Komponen menggunakan `useSearchParams()` yang dibungkus dalam batas `<Suspense>` untuk membaca ulang parameter saat halaman dibuka atau dimuat ulang.

---

## 7. Anti-Patterns & Banned AI Clichés (Daftar Larangan)

Dokumen ini melarang pola-pola generik yang sering dihasilkan oleh AI:

1. **Dilarang Emoji dalam Antarmuka:** Jangan menyisipkan emoji (seperti 🚀, 🔒, ✨, 💡, 🛡️) dalam judul atau isi tombol formal. Selalu gunakan ikon SVG monokrom vektor yang presisi.
2. **Dilarang Panah Teks Generik:** Jangan menggunakan `→` atau `->`. Gunakan selalu `<ArrowIcon />`.
3. **Dilarang Gradien Neon & Glow:** Dilarang menggunakan shadow bercahaya neon ungu/biru terang atau efek tombol cyberpunk.
4. **Dilarang Navbar Bertumpuk:** Jangan merender `<Navbar />` publik bersamaan dengan `<QuietHeader />`.
5. **Dilarang Elemen Saling Tumpuk Tidak Teratur:** Setiap komponen harus memiliki zona spasial yang jelas tanpa posisi absolut yang saling menabrak teks.
6. **Dilarang Angka Statistik Palsu yang Klise:** Dilarang mencantumkan angka seperti "100% aman" atau "99.9% uptime" tanpa basis sistem yang nyata.

---

## 8. Index File & Component Directory Mapping

| Komponen / Halaman | Lokasi Berkas | Deskripsi Visual |
| :--- | :--- | :--- |
| **Landing Page** | [src/app/(public)/page.js](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/app/(public)/page.js) | Hero island, value props, mockup browser miring `1deg`, kartu brankas `rotate(-1deg)`. |
| **Layanan Bantuan** | [src/app/(public)/direktori/page.js](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/app/(public)/direktori/page.js) | Hero terpusat, filter wilayah & jenis layanan 3 kolom, emergency callout. |
| **Edukasi** | [src/app/(public)/edukasi/page.js](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/app/(public)/edukasi/page.js) | Hero island card, pil kategori, 3 kartu panduan dengan bentuk geometris, FAQ divider full-width. |
| **Pelaporan Multi-Langkah** | [src/app/(public)/lapor/page.js](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/app/(public)/lapor/page.js) | Layar pemilihan mode anonim/identitas, 2-kolom vertical stepper wizard, layar sukses. |
| **Lacak Laporan** | [src/app/(public)/lacak/page.js](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/app/(public)/lacak/page.js) | Kartu input kode & PIN terpusat 480px, dashboard linimasa kasus terpadu, sinkronisasi URL params. |
| **Obrolan Kasus** | [src/app/(public)/chat/page.js](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/app/(public)/chat/page.js) | Antarmuka obrolan 2 kolom full-height 295px sidebar, bubble pesan berstatus dibaca. |
| **Komponen Panah Ikon** | [src/components/common/ArrowIcon.jsx](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/components/common/ArrowIcon.jsx) | Ikon panah vektor SVG terpadu untuk semua tautan dan tombol. |
| **Tombol Keluar Cepat** | [src/components/common/QuickExitButton.jsx](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/components/common/QuickExitButton.jsx) | Tombol darurat mengambang dengan integrasi penyamaran tab cepat. |
| **Quiet Header** | [src/components/common/QuietHeader.jsx](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/components/common/QuietHeader.jsx) | Navbar bersih tanpa tombol redundan untuk alur privasi tinggi. |
| **Public Shell** | [src/components/common/PublicShell.jsx](file:///c:/Users/ASUS/Documents/PROJECT%20MANDIRI%20AMRI/ruang-aman/src/components/common/PublicShell.jsx) | Shell pembungkus utama yang mengatur penyisipan navbar dan footer publik. |
