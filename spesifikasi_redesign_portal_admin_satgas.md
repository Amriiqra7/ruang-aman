# Spesifikasi Redesign UI: Portal Admin & Satgas (Ruang Aman)

Dokumen ini menjadi panduan teknis dan visual untuk merombak antarmuka **Portal Admin** dan **Portal Satgas** agar tampil tenang, rapi, padat informasi, dan bebas dari pola desain generik (*AI slop*). Fokus perubahan terbatas pada direktori `components/dashboard/`, `app/admin/`, dan `app/satgas/` tanpa mengubah halaman publik.

---

## 1. Prinsip Desain (Anti-AI Slop)

### Yang Harus Dihapus
* **Dekorasi berlebih:** Gradien ungu/biru generik pada *header* atau kartu, *glassmorphism*, dan *drop shadow* tebal (`boxShadow` besar).
* **Kartu di dalam kartu:** Menghindari *nested card* yang memboroskan ruang.
* **Ikon raksasa di dalam lingkaran warna-warni:** Terutama pada kartu statistik/KPI.
* **Tipografi terlalu besar & renggang:** Judul halaman yang memakan ruang vertikal terlalu banyak sehingga data utama terdorong ke bawah.
* **Badge/Pill berlebihan:** Tidak semua metadata perlu dibungkus *chip* berwarna mencolok.

### Prinsip Pengganti
* **Permukaan Datar & Hairline Borders:** Pisahkan elemen dengan garis tipis `1px solid #E8E5F0` di atas kanvas `#FBF8FD` dan permukaan `#FFFFFF`.
* **Warna Terukur & Tenang:** Warna aksen (`#514B7D`) hanya dipakai untuk aksi utama (*primary CTA*) dan status aktif navigasi.
* **Kepadatan Operasional:** Portal Admin dan Satgas adalah alat kerja harian. Prioritaskan pemindaian cepat (*scannability*), tabel yang rapi, dan filter satu baris.
* **Radius Konsisten:** `8px` untuk kontainer/kartu, `6px` untuk tombol, input, dan item navigasi.

---

## 2. Token Visual & Aturan Styling

Gunakan nilai berikut secara konsisten di seluruh komponen Admin dan Satgas:

| Token | Nilai | Penggunaan |
| :--- | :--- | :--- |
| `bg.canvas` | `#FBF8FD` | Latar belakang utama halaman |
| `bg.surface` | `#FFFFFF` | Sidebar, kartu konten, tabel, drawer |
| `bg.subtle` | `#F6F4FA` | Hover baris tabel, header tabel |
| `border.default` | `#E8E5F0` | Garis batas luar kartu, sidebar, input |
| `border.subtle` | `#F0EDF6` | Divider internal, garis antar baris tabel |
| `text.primary` | `#292738` | Judul, data utama tabel, angka metrik |
| `text.secondary` | `#575366` | Teks deskripsi, item navigasi non-aktif |
| `text.muted` | `#78748A` | Label kolom tabel, timestamp, helper text |
| `accent.primary` | `#514B7D` | Tombol utama, teks menu aktif |
| `accent.soft` | `rgba(81, 75, 125, 0.08)` | Latar menu aktif, badge peran |
| `status.danger` | `#C62828` | Aksi hapus, status mendesak/darurat |
| `status.warning` | `#B45309` | Status menunggu/perlu tinjauan |
| `status.success` | `#15803D` | Status selesai/terverifikasi |

### Skala Tipografi Operasional
* **Judul Halaman (`h1`):** `1.35rem` (21.6px), `fontWeight: 700`, `letterSpacing: '-0.02em'`
* **Subjudul Halaman:** `0.85rem` (13.6px), warna `#6B687A`
* **Judul Seksi / Kartu:** `0.92rem` (14.7px), `fontWeight: 600`
* **Header Tabel:** `0.72rem` (11.5px), `fontWeight: 600`, `textTransform: 'uppercase'`, `letterSpacing: '0.04em'`, warna `#78748A`
* **Sel Tabel / Body:** `0.84rem` (13.4px), warna `#292738`
* **Kode Kasus / ID:** Gunakan *monospace* (`fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace'`), `0.8rem`

---

## 3. Redesign Shell & Sidebar

### Target File
* `components/dashboard/PortalShell.jsx`
* `components/dashboard/AdminLayout.jsx`
* `components/dashboard/SatgasLayout.jsx`

### Spesifikasi Layout
1. **Sidebar Tetap (`240px`)** di desktop (`md` ke atas), menjadi `Drawer` tanpa bayangan berlebih di mobile.
2. **Latar Sidebar Putih (`#FFFFFF`)** dengan garis kanan `1px solid #E8E5F0`.
3. **Header Sidebar (`56px`):** Menampilkan nama *brand* (`Ruang Aman`) dan *tag* peran kecil (`Admin` atau `Satgas`).
4. **Menu Navigasi:**
   * Padding item: `px: 1.5, py: 0.9`, `borderRadius: '6px'`.
   * Tidak ada garis indikator tebal di samping; cukup latar lembut `rgba(81, 75, 125, 0.08)` dan teks `#514B7D` saat aktif.
   * Kelompokkan menu jika lebih dari 5 item menggunakan label grup kecil (`0.7rem`, uppercase, muted).
5. **Footer Sidebar:** Profil ringkas pengguna (Avatar `32px`, nama, email) + tombol ikon keluar di sisi kanan.
6. **Area Konten Utama:**
   * Tanpa *topbar* raksasa di desktop (hemat ruang vertikal). Topbar hanya muncul di mobile untuk tombol menu *hamburger*.
   * `maxWidth: 1200`, `mx: 'auto'`, padding responsif `px: { xs: 2, sm: 3, md: 4 }`, `py: { xs: 2.5, md: 3.5 }`.

### Referensi Implementasi `components/dashboard/PortalShell.jsx`

```jsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Avatar,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { HambergerMenu, LogoutCurve } from 'iconsax-react';

const SIDEBAR_WIDTH = 240;

export default function PortalShell({
  roleLabel = 'Admin',
  navItems = [],
  user = { name: 'Pengguna', email: '' },
  onLogout,
  children,
}) {
  const pathname = usePathname();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FFFFFF',
        borderRight: '1px solid #E8E5F0',
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          height: 56,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #F0EDF6',
        }}
      >
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: '0.95rem',
            color: '#292738',
            letterSpacing: '-0.02em',
          }}
        >
          Ruang Aman
        </Typography>
        <Box
          component="span"
          sx={{
            fontSize: '0.68rem',
            fontWeight: 600,
            color: '#514B7D',
            bgcolor: 'rgba(81, 75, 125, 0.08)',
            px: 1,
            py: 0.25,
            borderRadius: '4px',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          {roleLabel}
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;

            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                onClick={() => !isDesktop && setMobileOpen(false)}
                sx={{
                  borderRadius: '6px',
                  px: 1.5,
                  py: 0.9,
                  color: active ? '#514B7D' : '#575366',
                  bgcolor: active ? 'rgba(81, 75, 125, 0.08)' : 'transparent',
                  '&:hover': {
                    bgcolor: active
                      ? 'rgba(81, 75, 125, 0.12)'
                      : 'rgba(41, 39, 56, 0.04)',
                    color: '#292738',
                  },
                }}
              >
                {Icon && (
                  <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>
                    <Icon
                      size={18}
                      variant={active ? 'Bulk' : 'Linear'}
                      color="currentColor"
                    />
                  </ListItemIcon>
                )}
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.85rem',
                    fontWeight: active ? 600 : 500,
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: '#F0EDF6' }} />

      {/* User Footer */}
      <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Avatar
          sx={{
            width: 32,
            height: 32,
            fontSize: '0.8rem',
            fontWeight: 600,
            bgcolor: '#514B7D',
            color: '#FFFFFF',
          }}
        >
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: '0.82rem', fontWeight: 600, color: '#292738' }}>
            {user?.name}
          </Typography>
          <Typography noWrap sx={{ fontSize: '0.72rem', color: '#78748A' }}>
            {user?.email}
          </Typography>
        </Box>
        {onLogout && (
          <IconButton
            size="small"
            onClick={onLogout}
            title="Keluar"
            sx={{ color: '#78748A', '&:hover': { color: '#C62828' } }}
          >
            <LogoutCurve size={18} />
          </IconButton>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#FBF8FD' }}>
      {isDesktop ? (
        <Box sx={{ width: SIDEBAR_WIDTH, flexShrink: 0 }}>
          <Box sx={{ position: 'fixed', width: SIDEBAR_WIDTH, height: '100vh' }}>
            {sidebarContent}
          </Box>
        </Box>
      ) : (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          PaperProps={{ sx: { width: SIDEBAR_WIDTH, boxShadow: 'none' } }}
        >
          {sidebarContent}
        </Drawer>
      )}

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {!isDesktop && (
          <Box
            sx={{
              height: 52,
              px: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              bgcolor: '#FFFFFF',
              borderBottom: '1px solid #E8E5F0',
              position: 'sticky',
              top: 0,
              zIndex: 10,
            }}
          >
            <IconButton size="small" onClick={() => setMobileOpen(true)}>
              <HambergerMenu size={20} color="#292738" />
            </IconButton>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#292738' }}>
              Ruang Aman · {roleLabel}
            </Typography>
          </Box>
        )}

        <Box
          component="main"
          sx={{
            flex: 1,
            width: '100%',
            maxWidth: 1200,
            mx: 'auto',
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 2.5, md: 3.5 },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
```

---

## 4. Primitif UI Bersama (`components/dashboard/PortalUI.jsx`)

Seluruh halaman Admin dan Satgas wajib menggunakan primitif berikut agar tampilan seragam:

1. **`PageHeader`**: Baris judul halaman (kiri) + tombol aksi utama (kanan).
2. **`MetricStrip`**: Strip statistik menyatu dalam satu kontainer berborder (bukan 4 kartu terpisah dengan ikon bulat besar).
3. **`SurfaceCard`**: Kontainer konten utama (tabel, form, daftar) dengan header tipis opsional.
4. **`StatusDotBadge`**: Indikator status menggunakan titik kecil (`6px`) + teks ringkas, bukan chip warna solid yang mencolok.

### Referensi Implementasi `components/dashboard/PortalUI.jsx`

```jsx
'use client';

import { Box, Typography } from '@mui/material';

export function PageHeader({ title, subtitle, action }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        mb: 3,
      }}
    >
      <Box>
        <Typography
          component="h1"
          sx={{
            fontSize: '1.35rem',
            fontWeight: 700,
            color: '#292738',
            letterSpacing: '-0.02em',
            lineHeight: 1.25,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ fontSize: '0.85rem', color: '#6B687A', mt: 0.4 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
}

export function MetricStrip({ items = [] }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          lg: `repeat(${Math.min(items.length, 4)}, 1fr)`,
        },
        bgcolor: '#FFFFFF',
        border: '1px solid #E8E5F0',
        borderRadius: '8px',
        overflow: 'hidden',
        mb: 3,
      }}
    >
      {items.map((item, idx) => (
        <Box
          key={item.label}
          sx={{
            px: 2.5,
            py: 2,
            borderRight: {
              lg: idx < items.length - 1 ? '1px solid #F0EDF6' : 'none',
            },
            borderBottom: {
              xs: idx < items.length - 1 ? '1px solid #F0EDF6' : 'none',
              lg: 'none',
            },
          }}
        >
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 500, color: '#6B687A', mb: 0.5 }}>
            {item.label}
          </Typography>
          <Typography
            sx={{
              fontSize: '1.5rem',
              fontWeight: 700,
              color: '#292738',
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
            }}
          >
            {item.value}
          </Typography>
          {item.helper && (
            <Typography sx={{ fontSize: '0.72rem', color: '#8A869B', mt: 0.4 }}>
              {item.helper}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}

export function SurfaceCard({ title, action, noPadding = false, children }) {
  return (
    <Box
      sx={{
        bgcolor: '#FFFFFF',
        border: '1px solid #E8E5F0',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {(title || action) && (
        <Box
          sx={{
            px: 2.5,
            py: 1.75,
            borderBottom: '1px solid #F0EDF6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Typography sx={{ fontSize: '0.92rem', fontWeight: 600, color: '#292738' }}>
            {title}
          </Typography>
          {action}
        </Box>
      )}
      <Box sx={{ p: noPadding ? 0 : 2.5 }}>{children}</Box>
    </Box>
  );
}

const STATUS_MAP = {
  neutral: { dot: '#78748A', text: '#575366', bg: '#F4F3F8' },
  info: { dot: '#514B7D', text: '#514B7D', bg: 'rgba(81, 75, 125, 0.08)' },
  success: { dot: '#15803D', text: '#166534', bg: '#F0FDF4' },
  warning: { dot: '#B45309', text: '#92400E', bg: '#FFFBEB' },
  danger: { dot: '#C62828', text: '#991B1B', bg: '#FEF2F2' },
};

export function StatusDotBadge({ label, tone = 'neutral' }) {
  const colors = STATUS_MAP[tone] || STATUS_MAP.neutral;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1,
        py: 0.35,
        borderRadius: '4px',
        bgcolor: colors.bg,
        color: colors.text,
        fontSize: '0.74rem',
        fontWeight: 600,
        lineHeight: 1,
      }}
    >
      <Box
        component="span"
        sx={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: colors.dot,
          flexShrink: 0,
        }}
      />
      {label}
    </Box>
  );
}
```

---

## 5. Spesifikasi Redesign Halaman Admin

### A. `app/admin/dashboard/page.js`
* **Header:** `PageHeader` dengan judul *"Ringkasan Sistem"* dan subjudul singkat.
* **Ringkasan Angka:** 1 komponen `MetricStrip` (4 metrik: Total Pengguna, Total Artikel, Layanan Direktori, Kasus Aktif).
* **Layout Bawah:** Grid 2 kolom asimetris (`gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }`, `gap: 3`):
  * **Kolom Kiri (`SurfaceCard`):** Daftar ringkas pembaruan terakhir (artikel baru / pengguna baru) dalam format baris padat (`48px` per baris).
  * **Kolom Kanan (`SurfaceCard`):** Aksi cepat (*Quick Actions*) berupa daftar tautan datar (bukan tombol warna-warni besar): Tambah Artikel, Tambah Direktori, Kelola Pengguna.

### B. `app/admin/artikel/page.js`
* **Header:** `PageHeader` + tombol utama `+ Artikel Baru` (`#514B7D`, `borderRadius: '6px'`).
* **Toolbar Filter (di atas tabel dalam `SurfaceCard`):** Satu baris horizontal berisi input pencarian (`size="small"`), dropdown kategori, dan filter status (*Semua / Terbit / Draf*).
* **Tabel Data:** Ganti grid kartu artikel menjadi tabel bersih:
  * Kolom: **Judul** (dengan ringkasan kategori kecil di bawahnya), **Status** (`StatusDotBadge`), **Tanggal**, **Aksi** (ikon Edit & Hapus ringkas).
* **Form Tambah/Edit:** Gunakan `Drawer` dari kanan (`width: 520px`) atau halaman/panel bersih dengan batas garis tegas, hindari modal dengan header bergradien.

### C. `app/admin/direktori/page.js`
* **Header:** `PageHeader` + tombol `+ Tambah Layanan`.
* **Toolbar Filter:** Pencarian nama lembaga/kota + filter tipe layanan (Hukum, Psikologis, Medis, Rumah Aman).
* **Tabel Data:**
  * Kolom: **Nama Lembaga**, **Tipe Layanan**, **Kontak / Hotline** (monospace), **Wilayah**, **Status**, **Aksi**.
* **Form Tambah/Edit:** Gunakan `Drawer` samping kanan (`width: 480px`) dengan field yang dikelompokkan rapi (Identitas Lembaga, Kontak Darurat, Alamat).

### D. `app/admin/pengguna/page.js`
* **Header:** `PageHeader` + tombol `+ Undang / Tambah Pengguna` (jika ada).
* **Toolbar Filter:** Pencarian nama/email + filter peran (*Semua / Admin / Satgas / Pengguna*).
* **Tabel Data:**
  * Kolom: **Pengguna** (Avatar kecil `28px` + Nama + Email dalam 1 sel), **Peran** (`StatusDotBadge` netral/info), **Status Akun**, **Terdaftar**, **Aksi**.
  * Tinggi baris konsisten (`52px`), hover halus (`#F6F4FA`).

---

## 6. Spesifikasi Redesign Halaman Satgas

### A. `app/satgas/dashboard/page.js`
* **Fokus Utama:** Berfungsi sebagai **Inbox Kasus** yang cepat dipindai, bukan dashboard penuh grafik dekoratif.
* **MetricStrip:** 4 angka operasional penting (Kasus Baru, Sedang Ditangani, Butuh Tindak Lanjut, Selesai Bulan Ini).
* **Tab Filter Status:** Baris tab tipis di bagian atas `SurfaceCard` (*Semua*, *Baru*, *Verifikasi*, *Ditangani*, *Selesai*) disertai input pencarian kode kasus.
* **Tabel Kasus:**
  * Kolom: **Kode Kasus** (monospace, bold, tautan ke detail), **Jenis / Kategori**, **Tingkat Urgensi** (titik warna kecil), **Status** (`StatusDotBadge`), **Tanggal Masuk**, **Aksi** (`Buka →`).
  * Klik pada seluruh baris tabel sebaiknya langsung membuka `/satgas/kasus/[case_code]`.

### B. `app/satgas/kasus/[case_code]/KasusDetailClient.jsx`
* **Breadcrumb / Back Link:** Tautan tipis `← Kembali ke Daftar Kasus` di atas `PageHeader`.
* **Header Kasus:** Kode kasus (monospace) + `StatusDotBadge` di sebelah judul, serta tanggal laporan di subjudul.
* **Layout 2 Kolom Asimetris (`lg: 'minmax(0, 1.8fr) minmax(300px, 1fr)'`, `gap: 3`):**
  * **Kolom Kiri (Area Kerja Utama):**
    1. `SurfaceCard` **Kronologi & Detail Laporan**: Teks bersih dengan `lineHeight: 1.65`, *max-width* baca nyaman, metadata kejadian dalam grid 2 kolom sederhana.
    2. `SurfaceCard` **Bukti Lampiran**: Daftar file padat (nama file, ukuran, tombol unduh/pratinjau), bukan kartu gambar raksasa yang merusak ritme halaman.
    3. `SurfaceCard` **Komunikasi / Catatan Penanganan**: Timeline vertikal minimalis dengan garis `1px solid #E8E5F0` di sisi kiri + form input balasan yang menyatu di bagian bawah kartu.
  * **Kolom Kanan (Panel Kontrol — `position: 'sticky'`, `top: 24`):**
    1. `SurfaceCard` **Kontrol Status & Penugasan**: Dropdown ubah status kasus, penugasan petugas satgas, dan tombol simpan perubahan.
    2. `SurfaceCard` **Informasi Pelapor**: Daftar pasangan *label-value* tipis (tanpa *nested box*), menjaga privasi jika laporan bersifat anonim.

---

## 7. Standar Tabel & Form (Berlaku di Semua Halaman)

* **Tabel:**
  * Bungkus tabel dalam `SurfaceCard` dengan `noPadding={true}` dan `overflowX: 'auto'`.
  * Header tabel berlatar `#FBF8FD` dengan border bawah `1px solid #E8E5F0`.
  * Jangan gunakan zebra striping mencolok; cukup garis bawah `1px solid #F0EDF6` dan hover `#F8F6FC`.
* **Tombol:**
  * Primary: `bgcolor: '#514B7D'`, `color: '#FFFFFF'`, `textTransform: 'none'`, `boxShadow: 'none'`, `borderRadius: '6px'`, `fontSize: '0.84rem'`, `fontWeight: 600`.
  * Secondary/Outline: `border: '1px solid #E8E5F0'`, `color: '#292738'`, `bgcolor: '#FFFFFF'`.
* **Input & Select:**
  * Selalu gunakan `size="small"`, `borderRadius: '6px'`, warna border `#E8E5F0`, fokus `#514B7D`.
* **Empty State:**
  * Cukup teks 1-2 baris terpusat di dalam area tabel dengan warna `#78748A` (tanpa ilustrasi raksasa).

---

## 8. Checklist Eksekusi

- [ ] Refactor `components/dashboard/PortalShell.jsx` menggunakan sidebar ramping `240px` berlatar putih.
- [ ] Perbarui `AdminLayout.jsx` dan `SatgasLayout.jsx` agar menyesuaikan props `PortalShell` baru.
- [ ] Refactor `components/dashboard/PortalUI.jsx` dengan `PageHeader`, `MetricStrip`, `SurfaceCard`, dan `StatusDotBadge`.
- [ ] Terapkan standar tabel & filter pada `app/admin/artikel/page.js`, `app/admin/direktori/page.js`, dan `app/admin/pengguna/page.js`.
- [ ] Rombak `app/admin/dashboard/page.js` menjadi layout `MetricStrip` + 2 kolom asimetris.
- [ ] Rombak `app/satgas/dashboard/page.js` menjadi tampilan *Inbox Kasus* berbasis tabel + tab filter status.
- [ ] Rombak `app/satgas/kasus/[case_code]/KasusDetailClient.jsx` menjadi layout 2 kolom (konten utama kiri + panel kontrol *sticky* kanan).
- [ ] Verifikasi responsivitas di layar mobile (`< 900px`) dan pastikan tidak ada *horizontal overflow* selain di dalam kontainer tabel.