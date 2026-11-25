# Dokumentasi Endpoint Baru Ruang Aman (Frontend Integration)

Dokumen ini berisi kontrak API lengkap untuk seluruh endpoint baru yang telah diimplementasikan pada backend **Ruang Aman** sesuai router aktif di `internal/app/app.go`.

---

## Konfigurasi Dasar

| Environment | Base URL |
|---|---|
| Lokal | `http://localhost:<port>` |
| Vercel | `https://ruang-aman-backend.vercel.app` |

### Header Standar

```http
Content-Type: application/json
Authorization: Bearer <jwt>
```

> **Catatan:**
> - Header `Authorization` hanya wajib untuk endpoint dengan akses `JWT super_admin`.
> - Untuk endpoint publik dan penghapusan laporan menggunakan Kode Kasus + PIN, header `Authorization` tidak diperlukan.

---

## Ringkasan Endpoint Baru

| Metode | Endpoint | Akses | Deskripsi Singkat |
|---|---|---|---|
| `DELETE` | `/api/reports/delete` | Kode Kasus + PIN | Menghapus laporan beserta riwayat & bukti terkait |
| `GET` | `/api/public/heatmap` | Publik | Data peta panas agregat berbasis *k-anonymity* |
| `POST` | `/api/admin/directory` | JWT `super_admin` | Menambah layanan direktori bantuan |
| `PUT` | `/api/admin/directory/{id}` | JWT `super_admin` | Memperbarui layanan direktori bantuan |
| `DELETE` | `/api/admin/directory/{id}` | JWT `super_admin` | Menghapus layanan direktori bantuan |
| `GET` | `/api/articles` | Publik | Mengambil daftar artikel edukasi |
| `GET` | `/api/articles/{id}` | Publik | Mengambil detail artikel berdasarkan ID |
| `GET` | `/api/public/education` | Publik | Alias publik untuk daftar artikel edukasi |
| `POST` | `/api/admin/articles` | JWT `super_admin` | Menambah artikel edukasi baru |
| `PUT` | `/api/admin/articles/{id}` | JWT `super_admin` | Memperbarui artikel edukasi |
| `DELETE` | `/api/admin/articles/{id}` | JWT `super_admin` | Menghapus artikel edukasi |

---

## 1. Pelaporan & Peta Panas

### 1.1 Hapus Laporan
- **Endpoint:** `DELETE /api/reports/delete`
- **Akses:** Pelapor (memerlukan Kode Kasus + PIN)
- **Proteksi:** Dilengkapi *rate limiter* per `case_code` untuk mencegah brute-force PIN.

**Request Body:**
```json
{
  "case_code": "RA-1234-5678",
  "pin": "123456"
}
```

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `case_code` | `string` | Ya | Kode kasus laporan (otomatis di-trim dan diubah ke huruf kapital) |
| `pin` | `string` | Ya | PIN kasus yang dibuat saat pelaporan |

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Laporan beserta riwayat dan bukti terkait telah dihapus."
}
```

**Kemungkinan Error:**
- `400 Bad Request`: Body JSON tidak valid atau `case_code` / `pin` kosong.
- `401 Unauthorized`: PIN belum sesuai.
- `404 Not Found`: Laporan dengan `case_code` tersebut tidak ditemukan.
- `429 Too Many Requests`: Terlalu banyak percobaan untuk `case_code` tersebut.
- `500 Internal Server Error`: Gagal menghapus laporan di penyimpanan.

---

### 1.2 Peta Panas Publik (k-Anonymity)
- **Endpoint:** `GET /api/public/heatmap`
- **Akses:** Publik

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `k` | `integer` | Tidak | `5` | Ambang batas *k-anonymity* (`k > 0`). Jika tidak valid atau `<= 0`, backend memakai `5`. |

**Contoh Request:**
```http
GET /api/public/heatmap?k=5
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "k_anonymity_threshold": 5,
    "total_reports": 18,
    "visible_areas": [
      {
        "campus_area": "Fakultas Teknik",
        "report_count": 7,
        "meets_k_anonymity": true,
        "time_distribution": {
          "Pagi": 2,
          "Siang": 3,
          "Malam": 2
        },
        "risk_level": "Tinggi",
        "lat_offset": -6.921,
        "lng_offset": 107.772
      }
    ],
    "masked_areas_count": 2,
    "masked_reports_total": 4,
    "privacy_notice": "Area dengan jumlah laporan di bawah ambang k-anonymity disamarkan untuk melindungi privasi pelapor."
  }
}
```

**Kemungkinan Error:**
- `500 Internal Server Error`: `{"success": false, "message": "Data peta panas belum dapat ditampilkan. Silakan coba kembali."}`

---

## 2. Manajemen Direktori Bantuan (Super Admin)

Seluruh endpoint di bagian ini membutuhkan header `Authorization: Bearer <jwt>` dengan role `super_admin`.

### 2.1 Tambah Layanan Bantuan
- **Endpoint:** `POST /api/admin/directory`
- **Akses:** JWT `super_admin`

**Request Body:**
```json
{
  "name": "Satgas PPKS Kampus Utama",
  "category": "Satgas PPKS",
  "city_or_unit": "Gedung Rektorat Lt. 2",
  "phone": "022-1234567",
  "whatsapp": "081234567890",
  "service_hour": "Senin - Jumat, 08:00 - 16:00 WIB",
  "description": "Layanan pelaporan dan pendampingan resmi kampus.",
  "is_emergency": false
}
```

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `name` | `string` | Ya | Nama layanan atau instansi bantuan |
| `category` | `string` | Ya | Jenis layanan (contoh: `Satgas PPKS`, `Konselor & Psikolog`, `Bantuan Hukum (LBH)`, `Hotline Darurat`) |
| `city_or_unit` | `string` | Tidak | Kota atau unit/lokasi layanan |
| `phone` | `string` | Kondisional | Wajib diisi jika `whatsapp` kosong |
| `whatsapp` | `string` | Kondisional | Wajib diisi jika `phone` kosong |
| `service_hour` | `string` | Tidak | Jam operasional layanan |
| `description` | `string` | Tidak | Deskripsi singkat layanan |
| `is_emergency` | `boolean` | Tidak | Penanda layanan darurat (`true`/`false`) |

**Response `201 Created`:**
```json
{
  "success": true,
  "message": "Layanan bantuan berhasil ditambahkan.",
  "data": {
    "id": "dir-123456",
    "name": "Satgas PPKS Kampus Utama",
    "category": "Satgas PPKS",
    "city_or_unit": "Gedung Rektorat Lt. 2",
    "phone": "022-1234567",
    "whatsapp": "081234567890",
    "service_hour": "Senin - Jumat, 08:00 - 16:00 WIB",
    "description": "Layanan pelaporan dan pendampingan resmi kampus.",
    "is_emergency": false
  }
}
```

---

### 2.2 Perbarui Layanan Bantuan
- **Endpoint:** `PUT /api/admin/directory/{id}`
- **Akses:** JWT `super_admin`
- **Path Parameter:** `id` (`string`, ID layanan direktori)

**Request Body:** Sama seperti `POST /api/admin/directory`.

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Layanan bantuan berhasil diperbarui.",
  "data": {
    "id": "dir-123456",
    "name": "Satgas PPKS Kampus Utama",
    "category": "Satgas PPKS",
    "city_or_unit": "Gedung Rektorat Lt. 2",
    "phone": "022-1234567",
    "whatsapp": "081234567890",
    "service_hour": "Senin - Jumat, 08:00 - 17:00 WIB",
    "description": "Layanan pelaporan dan pendampingan resmi kampus.",
    "is_emergency": false
  }
}
```

**Kemungkinan Error:**
- `400 Bad Request`: JSON tidak valid atau validasi field wajib gagal.
- `404 Not Found`: Layanan bantuan dengan `id` tersebut tidak ditemukan.

---

### 2.3 Hapus Layanan Bantuan
- **Endpoint:** `DELETE /api/admin/directory/{id}`
- **Akses:** JWT `super_admin`
- **Path Parameter:** `id` (`string`, ID layanan direktori)

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Layanan bantuan berhasil dihapus."
}
```

**Kemungkinan Error:**
- `400 Bad Request`: `id` kosong.
- `404 Not Found`: Layanan bantuan dengan `id` tersebut tidak ditemukan.

---

## 3. Artikel & Edukasi Publik

### 3.1 Daftar Artikel / Edukasi Publik
- **Endpoint:**
  - `GET /api/articles`
  - `GET /api/public/education` *(alias dengan handler & respons identik)*
- **Akses:** Publik

**Query Parameters:**

| Parameter | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `category` | `string` | Tidak | Filter artikel berdasarkan kategori |

**Contoh Request:**
```http
GET /api/articles?category=Hak%20Korban
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": [
    {
      "id": "art-001",
      "category": "Hak Korban",
      "title": "Mengenal Hak Pendampingan Korban Kekerasan Seksual",
      "short_description": "Panduan ringkas mengenai hak perlindungan dan pendampingan.",
      "content": "Isi lengkap artikel edukasi...",
      "read_time_minutes": 4,
      "created_at_iso": "2026-11-23T07:00:00Z",
      "updated_at_iso": "2026-11-23T07:00:00Z"
    }
  ]
}
```

---

### 3.2 Detail Artikel
- **Endpoint:** `GET /api/articles/{id}`
- **Akses:** Publik
- **Path Parameter:** `id` (`string`, ID artikel)

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "id": "art-001",
    "category": "Hak Korban",
    "title": "Mengenal Hak Pendampingan Korban Kekerasan Seksual",
    "short_description": "Panduan ringkas mengenai hak perlindungan dan pendampingan.",
    "content": "Isi lengkap artikel edukasi...",
    "read_time_minutes": 4,
    "created_at_iso": "2026-11-23T07:00:00Z",
    "updated_at_iso": "2026-11-23T07:00:00Z"
  }
}
```

**Kemungkinan Error:**
- `404 Not Found`: `{"success": false, "message": "Materi edukasi yang kamu cari tidak ditemukan."}`

---

### 3.3 Tambah Artikel (Super Admin)
- **Endpoint:** `POST /api/admin/articles`
- **Akses:** JWT `super_admin`

**Request Body:**
```json
{
  "category": "Hak Korban",
  "title": "Mengenal Hak Pendampingan Korban Kekerasan Seksual",
  "short_description": "Panduan ringkas mengenai hak perlindungan dan pendampingan.",
  "content": "Isi lengkap artikel edukasi...",
  "read_time_minutes": 4
}
```

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `category` | `string` | Ya | Kategori artikel |
| `title` | `string` | Ya | Judul artikel |
| `short_description` | `string` | Ya | Ringkasan/deskripsi singkat artikel |
| `content` | `string` | Ya | Konten lengkap artikel |
| `read_time_minutes` | `integer` | Ya | Estimasi waktu baca dalam menit (minimal `1`) |

**Response `201 Created`:**
```json
{
  "success": true,
  "message": "Artikel berhasil ditambahkan.",
  "data": {
    "id": "art-001",
    "category": "Hak Korban",
    "title": "Mengenal Hak Pendampingan Korban Kekerasan Seksual",
    "short_description": "Panduan ringkas mengenai hak perlindungan dan pendampingan.",
    "content": "Isi lengkap artikel edukasi...",
    "read_time_minutes": 4,
    "created_at_iso": "2026-11-23T07:00:00Z",
    "updated_at_iso": "2026-11-23T07:00:00Z"
  }
}
```

**Kemungkinan Error:**
- `400 Bad Request`: JSON tidak valid atau salah satu field wajib belum lengkap / `read_time_minutes < 1`.
- `500 Internal Server Error`: Gagal menyimpan artikel.

---

### 3.4 Perbarui Artikel (Super Admin)
- **Endpoint:** `PUT /api/admin/articles/{id}`
- **Akses:** JWT `super_admin`
- **Path Parameter:** `id` (`string`, ID artikel)

**Request Body:** Sama seperti `POST /api/admin/articles`.

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Artikel berhasil diperbarui.",
  "data": {
    "id": "art-001",
    "category": "Hak Korban",
    "title": "Mengenal Hak Pendampingan Korban Kekerasan Seksual (Revisi)",
    "short_description": "Panduan ringkas mengenai hak perlindungan dan pendampingan.",
    "content": "Isi lengkap artikel edukasi yang telah diperbarui...",
    "read_time_minutes": 5,
    "created_at_iso": "2026-11-23T07:00:00Z",
    "updated_at_iso": "2026-11-23T08:30:00Z"
  }
}
```

**Kemungkinan Error:**
- `400 Bad Request`: JSON tidak valid atau validasi field wajib gagal.
- `404 Not Found`: Artikel dengan `id` tersebut tidak ditemukan.

---

### 3.5 Hapus Artikel (Super Admin)
- **Endpoint:** `DELETE /api/admin/articles/{id}`
- **Akses:** JWT `super_admin`
- **Path Parameter:** `id` (`string`, ID artikel)

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Artikel berhasil dihapus."
}
```

**Kemungkinan Error:**
- `404 Not Found`: Artikel dengan `id` tersebut tidak ditemukan.
