# KONTRAK API

## Sistem Pengaduan Fasilitas Fakultas

### Dokumentasi Sprint 5

**Versi:** 1.9.0
**Backend:** PHP Native  
**Database:** MySQL  
**Autentikasi:** PHP Session  
**Format response:** JSON  
**Format upload:** multipart/form-data

**Deskripsi:** Dokumen ini adalah kontrak antara frontend dan backend Sistem Pengaduan Fasilitas Fakultas. Isinya mendefinisikan endpoint API, format request dan response, aturan validasi, kode status HTTP, pesan error, mekanisme autentikasi session, serta skenario pengujian. Endpoint yang tercakup: registrasi, login, logout, dashboard, detail pengaduan, daftar fasilitas, pembuatan pengaduan, vote (upvote/downvote), komentar, riwayat pengaduan (daftar dan detail), login admin, dashboard admin (ringkasan, daftar pengaduan per status, dan pencarian), verifikasi pengaduan oleh admin (daftar pengaduan diajukan, penerimaan, dan penolakan), dan detail pengaduan untuk admin.

---

# 1. Informasi Umum

## 1.1 Base URL

Development:

```text
http://localhost:8000/backend/api
```

Base URL production harus disesuaikan dengan konfigurasi deployment aktual.

## 1.2 Daftar Endpoint

| No  | Method | Endpoint                | Fungsi                                                 | Auth  | Bab |
| --- | ------ | ----------------------- | ------------------------------------------------------ | ----- | --- |
| 1   | POST   | `/registrasi.php`       | Registrasi pengguna                                    | Tidak | 3   |
| 2   | POST   | `/login.php`            | Login pengguna                                         | Tidak | 4   |
| 3   | POST   | `/logout.php`           | Logout pengguna                                        | Ya    | 5   |
| 4   | GET    | `/dashboard.php`        | Mengambil data dashboard                               | Ya    | 6   |
| 5   | GET    | `/pengaduan.php`        | Mengambil daftar fasilitas                             | Ya    | 8   |
| 6   | POST   | `/pengaduan.php`        | Membuat pengaduan                                      | Ya    | 9   |
| 7   | GET    | `/detail_pengaduan.php` | Mengambil detail pengaduan berdasarkan ID              | Ya    | 7   |
| 8   | POST   | `/vote.php`             | Menambahkan, mengubah, atau membatalkan vote pengaduan | Ya    | 11  |
| 9   | GET    | `/komentar.php`         | Mengambil daftar komentar berdasarkan pengaduan        | Ya    | 12  |
| 10  | POST   | `/komentar.php`         | Menyimpan komentar baru pada pengaduan                 | Ya    | 12  |
| 11  | GET    | `/riwayat.php`          | Riwayat pengaduan milik pengguna (daftar dan detail)   | Ya    | 13  |
| 12  | POST   | `/login_admin.php`      | Login admin                                            | Tidak | 14  |
| 13  | GET    | `/dashboard_admin.php`  | Data dashboard admin (ringkasan, daftar, pencarian)    | Admin | 15  |
| 14  | GET    | `/verifikasi_pengaduan.php` | Daftar pengaduan berstatus diajukan untuk diverifikasi | Admin | 16  |
| 15  | POST   | `/verifikasi_pengaduan.php` | Menerima atau menolak pengaduan diajukan            | Admin | 16  |
| 16  | GET    | `/detail_pengaduan_admin.php` | Detail pengaduan untuk admin (data, vote, komentar)  | Admin | 17  |

Kolom **Bab** menunjukkan bab yang menjelaskan endpoint tersebut. Nilai `Admin` pada kolom **Auth** berarti wajib login dengan akun ber-role `admin`.

---

# 2. Standar Request dan Response

## 2.1 Format Response Sukses

Response sukses menggunakan helper `successResponse()`.

```json
{
  "status": "success",
  "message": "Pesan",
  "data": {}
}
```

Properti:

| Field   | Tipe              | Keterangan          |
| ------- | ----------------- | ------------------- |
| status  | string            | Status response     |
| message | string            | Pesan hasil request |
| data    | object/array/null | Data response       |

## 2.2 Format Response Error

Response error menggunakan helper `errorResponse()`.

```json
{
  "status": "error",
  "message": "Pesan error"
}
```

Response error tidak menyertakan properti `data`.

## 2.3 HTTP Status Code

| Status | Keterangan                                 |
| ------ | ------------------------------------------ |
| 200    | Request berhasil                           |
| 201    | Data berhasil dibuat                       |
| 400    | Request tidak valid                        |
| 401    | Pengguna belum login atau kredensial salah |
| 403    | Akun tidak memiliki hak akses admin        |
| 404    | Resource tidak ditemukan                   |
| 405    | Method tidak diizinkan                     |
| 409    | Konflik data                               |
| 413    | Ukuran request terlalu besar               |
| 500    | Kesalahan internal server                  |

HTTP status aktual mengikuti implementasi endpoint.

## 2.4 Autentikasi Session

Endpoint privat menggunakan session PHP.

Setelah login berhasil, server mengirimkan cookie session. Client harus menyimpan cookie tersebut dan mengirimkannya pada request privat.

Contoh:

```http
Cookie: PHPSESSID=<session_id>
```

Konfigurasi session pada backend:

- Strict mode aktif.
- Cookies only.
- HttpOnly aktif.
- SameSite menggunakan Lax.
- Flag Secure aktif hanya jika variabel lingkungan `APP_ENV` bernilai `production`. Pada development (HTTP localhost) flag Secure nonaktif.
- Deployment HTTPS harus menetapkan `APP_ENV=production` agar cookie hanya dikirim melalui HTTPS.

---

# 3. API Registrasi

## 3.1 Informasi Endpoint

| Atribut        | Nilai             |
| -------------- | ----------------- |
| Method         | POST              |
| Endpoint       | `/registrasi.php` |
| Authentication | Tidak diperlukan  |
| Content-Type   | application/json  |

## 3.2 Request Body

```json
{
  "nama": "Tester Postman",
  "email": "tester@example.com",
  "password": "Password123!",
  "confirm_password": "Password123!"
}
```

## 3.3 Parameter Request

| Field            | Tipe   | Wajib | Keterangan          |
| ---------------- | ------ | ----- | ------------------- |
| nama             | string | Ya    | Nama pengguna       |
| email            | string | Ya    | Email pengguna      |
| password         | string | Ya    | Password akun       |
| confirm_password | string | Ya    | Konfirmasi password |

## 3.4 Validasi

- Nama wajib diisi.
- Nama maksimal 100 karakter.
- Nama menerima huruf, spasi, titik, apostrof, dan tanda hubung.
- Email wajib diisi.
- Email maksimal 254 karakter.
- Email harus memiliki format valid.
- Password minimal 8 karakter.
- Password maksimal 128 karakter.
- Password harus mengandung huruf besar, huruf kecil, angka, dan simbol (karakter selain huruf dan angka ASCII).
- Konfirmasi password harus sama dengan password.

## 3.5 Response Berhasil

HTTP Status: `201 Created`

```json
{
  "status": "success",
  "message": "Registrasi berhasil",
  "data": {
    "id_user": 31,
    "nama": "Tester Postman",
    "email": "tester@example.com",
    "role": "user"
  }
}
```

Nilai `id_user` merupakan contoh. Nilai aktual berasal dari database.

## 3.6 Response Error

| HTTP | Message                                                                     |
| ---- | --------------------------------------------------------------------------- |
| 405  | Method not allowed                                                          |
| 400  | Format JSON tidak valid                                                     |
| 400  | Data request tidak valid                                                    |
| 400  | Nama, email, password, dan konfirmasi password harus diisi                  |
| 400  | Nama hanya boleh mengandung huruf, spasi, titik, apostrof, dan tanda hubung |
| 400  | Nama maksimal 100 karakter                                                  |
| 400  | Email maksimal 254 karakter                                                 |
| 400  | Format email tidak valid                                                    |
| 400  | Password minimal 8 karakter                                                 |
| 400  | Password maksimal 128 karakter                                              |
| 400  | Konfirmasi password tidak sesuai                                            |
| 400  | Password harus mengandung huruf besar, huruf kecil, angka, dan simbol       |
| 409  | Email sudah terdaftar                                                       |
| 500  | Terjadi kesalahan pada server                                               |
| 500  | Registrasi gagal                                                            |

## 3.7 Contoh Response Error

```json
{
  "status": "error",
  "message": "Email sudah terdaftar"
}
```

---

# 4. API Login

## 4.1 Informasi Endpoint

| Atribut        | Nilai            |
| -------------- | ---------------- |
| Method         | POST             |
| Endpoint       | `/login.php`     |
| Authentication | Tidak diperlukan |
| Content-Type   | application/json |

## 4.2 Request Body

```json
{
  "email": "tester@example.com",
  "password": "Password123!"
}
```

## 4.3 Parameter Request

| Field    | Tipe   | Wajib | Keterangan    |
| -------- | ------ | ----- | ------------- |
| email    | string | Ya    | Email akun    |
| password | string | Ya    | Password akun |

## 4.4 Response Berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "id_user": 31,
    "nama": "Tester Postman",
    "email": "tester@example.com",
    "role": "user"
  }
}
```

Login berhasil membuat session pengguna.

Server mengirimkan cookie session melalui header `Set-Cookie`.

Contoh:

```http
Set-Cookie: PHPSESSID=<session_id>; HttpOnly; SameSite=Lax
```

Client harus menyimpan cookie untuk request berikutnya.

## 4.5 Response Error

| HTTP | Message                        |
| ---- | ------------------------------ |
| 405  | Method not allowed             |
| 400  | Format JSON tidak valid        |
| 400  | Data request tidak valid       |
| 400  | Email dan password harus diisi |
| 400  | Format email tidak valid       |
| 401  | Email atau password salah      |
| 500  | Terjadi kesalahan pada server  |
| 500  | Gagal memulai session          |
| 500  | Gagal memperbarui session      |

## 4.6 Contoh Response Login Gagal

```json
{
  "status": "error",
  "message": "Email atau password salah"
}
```

---

# 5. API Logout

## 5.1 Informasi Endpoint

| Atribut        | Nilai                 |
| -------------- | --------------------- |
| Method         | POST                  |
| Endpoint       | `/logout.php`         |
| Authentication | Wajib                 |
| Content-Type   | Tidak memerlukan body |

## 5.2 Request

```http
POST /logout.php
Cookie: PHPSESSID=<session_id>
```

## 5.3 Response Berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Logout berhasil",
  "data": null
}
```

Logout mengakhiri session pengguna dan menghapus cookie session.

## 5.4 Response Error

| HTTP | Message                  |
| ---- | ------------------------ |
| 405  | Method not allowed       |
| 401  | Pengguna belum login     |
| 500  | Gagal memulai session    |
| 500  | Gagal mengakhiri session |

## 5.5 Contoh Response Logout Tanpa Session

```json
{
  "status": "error",
  "message": "Pengguna belum login"
}
```

---

# 6. API Dashboard

## 6.1 Informasi Endpoint

| Atribut        | Nilai            |
| -------------- | ---------------- |
| Method         | GET              |
| Endpoint       | `/dashboard.php` |
| Authentication | Wajib            |

Dashboard menampilkan pengaduan terbaru dari seluruh pengguna, **kecuali pengaduan berstatus `ditolak`**. Pengaduan yang ditolak admin hanya ditampilkan pada riwayat pembuatnya, bukan pada dashboard.

Dashboard bukan halaman riwayat pribadi.

## 6.2 Query Parameters

| Parameter | Tipe    | Default | Keterangan                  |
| --------- | ------- | ------- | --------------------------- |
| page      | integer | 1       | Nomor halaman               |
| limit     | integer | 5       | Jumlah data per halaman     |
| search    | string  | Kosong  | Pencarian judul atau lokasi |
| status    | string  | Kosong  | Filter status pengaduan     |

Ketentuan pagination:

- Page kurang dari 1 atau tidak valid akan menggunakan nilai default.
- Limit kurang dari 1 atau tidak valid akan menggunakan nilai default.
- Limit maksimum adalah 100.
- Search dilakukan pada judul atau lokasi.

Status valid untuk filter:

```text
diajukan
dalam perbaikan
selesai
```

- Status `dalam perbaikan` menggantikan status lama `diproses`. Nilai `diproses` bukan filter yang valid dan dijawab HTTP 400 `Status pengaduan tidak valid`.
- `ditolak` bukan filter yang valid pada dashboard. Request `?status=ditolak` dijawab HTTP 400 `Status pengaduan tidak valid`.
- Jumlah data pada `pagination.total_data` tidak menghitung pengaduan berstatus `ditolak`.

## 6.3 Contoh Request

```http
GET /dashboard.php?page=1&limit=5
Cookie: PHPSESSID=<session_id>
```

Contoh pencarian:

```http
GET /dashboard.php?page=1&limit=5&search=Lab
Cookie: PHPSESSID=<session_id>
```

Contoh filter:

```http
GET /dashboard.php?page=1&limit=5&status=diajukan
Cookie: PHPSESSID=<session_id>
```

## 6.4 Response Berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Data dashboard berhasil diambil",
  "data": {
    "user": {
      "id_user": 31,
      "nama": "Tester Postman",
      "email": "tester@example.com",
      "role": "user"
    },
    "pengaduan": [],
    "pagination": {
      "current_page": 1,
      "per_page": 5,
      "total_data": 0,
      "total_pages": 0
    }
  }
}
```

Struktur data pengaduan mengikuti hasil query dashboard.

Field yang tersedia dapat mencakup:

| Field          | Keterangan                                       |
| -------------- | ------------------------------------------------ |
| id_pengaduan   | ID pengaduan                                     |
| id_user        | ID pengguna pembuat                              |
| judul          | Judul pengaduan                                  |
| lokasi         | Lokasi kerusakan                                 |
| status         | Status pengaduan                                 |
| foto           | URL foto (data lama: path relatif `uploads/...`) |
| created_at     | Waktu pembuatan                                  |
| nama_fasilitas | Nama fasilitas                                   |
| upvote_count   | Jumlah upvote                                    |
| downvote_count | Jumlah downvote                                  |
| comment_count  | Jumlah komentar                                  |

Nilai count berasal dari query database.

Nilai `upvote_count` dan `downvote_count` mencerminkan vote yang dikelola oleh endpoint Vote (Bab 11). Hubungan lengkap dengan Detail Pengaduan dijelaskan pada subbab 11.14.

## 6.5 Response Error

| HTTP | Message                        |
| ---- | ------------------------------ |
| 405  | Method tidak diizinkan         |
| 401  | Silakan login terlebih dahulu  |
| 500  | Gagal memulai session          |
| 404  | Pengguna tidak ditemukan       |
| 500  | Gagal mengambil data pengguna  |
| 400  | Status pengaduan tidak valid   |
| 500  | Gagal mengambil data pengaduan |

## 6.6 Contoh Error Status Tidak Valid

```json
{
  "status": "error",
  "message": "Status pengaduan tidak valid"
}
```

---

# 7. API Detail Pengaduan

## 7.1 Informasi Endpoint

| Atribut        | Nilai                   |
| -------------- | ----------------------- |
| Method         | GET                     |
| Endpoint       | `/detail_pengaduan.php` |
| Authentication | Wajib                   |

Endpoint ini digunakan untuk mengambil detail pengaduan yang dipilih pengguna dari Dashboard. Data diambil berdasarkan `id_pengaduan` yang dikirim melalui query parameter. Pengguna yang sudah login dapat meminta detail pengaduan sesuai aturan akses backend.

## 7.2 Query Parameters

| Parameter      | Tipe    | Wajib | Keterangan                          |
| -------------- | ------- | ----- | ----------------------------------- |
| `id_pengaduan` | integer | Ya    | ID pengaduan yang ingin ditampilkan |

ID harus berupa integer positif.

## 7.3 Contoh Request

```http
GET /detail_pengaduan.php?id_pengaduan=8
Cookie: PHPSESSID=<session_id>
```

Contoh tersebut meminta detail pengaduan dengan ID `8`. Backend menggunakan parameter tersebut untuk mengambil data yang sesuai dari database.

## 7.4 Response Berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Detail pengaduan berhasil diambil",
  "data": {
    "pengaduan": {
      "id_pengaduan": 8,
      "judul": "Komputer Lab A Tidak Menyala",
      "nama_fasilitas": "Komputer Lab A",
      "lokasi": "Lab Komputer A",
      "deskripsi": "Komputer tidak dapat dinyalakan ketika digunakan.",
      "foto": "https://res.cloudinary.com/<cloud_name>/image/upload/<path>/contoh.webp",
      "status": "diajukan",
      "created_at": "2026-11-02 11:55:57"
    },
    "penanganan": [],
    "vote": {
      "upvote": 0,
      "downvote": 0,
      "pilihan_user": null
    },
    "komentar": []
  }
}
```

Nilai ID, isi data, URL foto, dan waktu pada contoh merupakan ilustrasi. Pengaduan baru menyimpan `foto` sebagai URL https Cloudinary, sedangkan pengaduan lama dapat berisi path relatif seperti `uploads/pengaduan/<nama_file>.png`. Client harus menangani kedua bentuk tersebut. Nilai aktual berasal dari database. Field `id_user` tidak disertakan pada objek `pengaduan`.

Objek `vote` berisi jumlah upvote dan downvote yang dikelola oleh endpoint Vote (Bab 11), serta `pilihan_user`, yaitu vote aktif milik pengguna yang sedang login pada pengaduan tersebut. Hubungan lengkap dijelaskan pada subbab 11.14.

| Field vote     | Tipe             | Keterangan                                                                                            |
| -------------- | ---------------- | ----------------------------------------------------------------------------------------------------- |
| `upvote`       | integer          | Jumlah upvote seluruh pengguna                                                                        |
| `downvote`     | integer          | Jumlah downvote seluruh pengguna                                                                      |
| `pilihan_user` | string atau null | `upvote` atau `downvote` jika pengguna yang login memiliki vote aktif, `null` jika belum memberi vote |

`pilihan_user` ditentukan dari `id_user` pada session. Client tidak mengirim `id_user`. Frontend memakai nilai ini untuk menandai tombol yang aktif saat halaman detail dimuat, sehingga pengguna mengetahui jenis vote yang sudah diberikan sebelum menekan tombol vote.

### Struktur data detail

| Bagian       | Field utama                                                                                      | Keterangan                                                                |
| ------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `pengaduan`  | `id_pengaduan`, `judul`, `nama_fasilitas`, `lokasi`, `deskripsi`, `foto`, `status`, `created_at` | Data utama pengaduan dan nama fasilitas                                   |
| `penanganan` | `id_penanganan`, `status`, `foto`, `keterangan`, `created_at`                                    | Riwayat penanganan admin, diurutkan terbaru lebih dahulu                  |
| `vote`       | `upvote`, `downvote`, `pilihan_user`                                                             | Jumlah vote dan pilihan vote pengguna yang login (`null` jika belum vote) |
| `komentar`   | `id_komentar`, `nama`, `isi_komentar`, `created_at`                                              | Komentar beserta nama pengguna, diurutkan dari yang paling awal           |

## 7.5 Response Error

| HTTP | Message                          | Kondisi                                |
| ---- | -------------------------------- | -------------------------------------- |
| 405  | Method tidak diizinkan           | Method selain GET                      |
| 401  | Silakan login terlebih dahulu    | Session tidak ada atau tidak valid     |
| 400  | ID pengaduan tidak valid         | ID tidak berupa integer positif        |
| 404  | Pengaduan tidak ditemukan        | Tidak ada pengaduan dengan ID tersebut |
| 500  | Gagal memulai session            | Session gagal dimulai                  |
| 500  | Gagal mengambil detail pengaduan | Query detail atau data terkait gagal   |

Contoh response error:

```json
{
  "status": "error",
  "message": "Pengaduan tidak ditemukan"
}
```

Response error tidak menyertakan properti `data`, sesuai standar response API.

---

# 8. API Daftar Fasilitas

## 8.1 Informasi Endpoint

| Atribut        | Nilai            |
| -------------- | ---------------- |
| Method         | GET              |
| Endpoint       | `/pengaduan.php` |
| Authentication | Wajib            |

Endpoint digunakan untuk mengambil daftar fasilitas yang dapat dipilih ketika membuat pengaduan.

## 8.2 Request

```http
GET /pengaduan.php
Cookie: PHPSESSID=<session_id>
```

## 8.3 Response Berhasil

Response sukses menggunakan format helper `successResponse()`.

```json
{
  "status": "success",
  "message": "Daftar fasilitas berhasil diambil",
  "data": {
    "fasilitas": [
      {
        "id_fasilitas": 1,
        "nama_fasilitas": "Komputer Lab A"
      }
    ]
  }
}
```

Data berisi objek `fasilitas`, yaitu array daftar fasilitas dari database. Setiap item memiliki `id_fasilitas` dan `nama_fasilitas`. Nilai pada contoh merupakan ilustrasi.

## 8.4 Response Error

| HTTP | Message                          |
| ---- | -------------------------------- |
| 405  | Method tidak diizinkan           |
| 401  | Silakan login terlebih dahulu    |
| 500  | Gagal memulai session            |
| 500  | Gagal mengambil daftar fasilitas |

---

# 9. API Membuat Pengaduan

## 9.1 Informasi Endpoint

| Atribut        | Nilai               |
| -------------- | ------------------- |
| Method         | POST                |
| Endpoint       | `/pengaduan.php`    |
| Authentication | Wajib               |
| Content-Type   | multipart/form-data |

Endpoint digunakan untuk membuat pengaduan fasilitas kampus.

Pengguna wajib login sebelum mengirimkan pengaduan. Backend memvalidasi data, memeriksa fasilitas, memproses foto, dan menyimpan pengaduan ke database.

## 9.2 Request Headers

```http
Cookie: PHPSESSID=<session_id>
Content-Type: multipart/form-data
```

Client harus menyertakan cookie session yang diperoleh setelah login.

Endpoint ini tidak menggunakan header `Idempotency-Key`.

Backend menggunakan mekanisme concurrent request lock berbasis `id_user` untuk mencegah beberapa proses pengaduan dari pengguna yang sama berjalan secara bersamaan.

## 9.3 Request Body

Format request:

```text
multipart/form-data
```

| Field        | Tipe    | Wajib | Keterangan                 |
| ------------ | ------- | ----- | -------------------------- |
| id_fasilitas | integer | Ya    | ID fasilitas yang diadukan |
| judul        | string  | Ya    | Judul pengaduan            |
| lokasi       | string  | Ya    | Lokasi kerusakan           |
| deskripsi    | string  | Ya    | Deskripsi pengaduan        |
| foto         | file    | Ya    | Foto bukti pengaduan       |

Field kompatibilitas lama:

- `kategori` dapat digunakan sebagai fallback ID atau nama fasilitas.
- `id_fasilitas_legacy` dapat digunakan sebagai fallback ID fasilitas.
- Integrasi baru sebaiknya menggunakan `id_fasilitas`.

## 9.4 Contoh Form Data

```text
id_fasilitas: 1
judul: Komputer Lab A Tidak Menyala
lokasi: Lab Komputer A
deskripsi: Komputer tidak dapat dinyalakan ketika digunakan.
foto: komputer.jpg
```

## 9.5 Validasi

### Validasi pengguna

- Pengguna wajib login.
- Session harus valid.
- ID pengguna harus berupa integer positif.

### Validasi fasilitas

- ID fasilitas harus valid.
- Fasilitas harus tersedia di database.

### Validasi judul

- Judul wajib diisi.
- Judul harus berupa teks.
- Judul maksimal 150 karakter.

### Validasi lokasi

- Lokasi wajib diisi.
- Lokasi harus berupa teks.
- Lokasi maksimal 255 karakter.

### Validasi deskripsi

- Deskripsi wajib diisi.
- Deskripsi harus berupa teks.
- Deskripsi maksimal 5000 karakter.

### Validasi foto

- Foto wajib diunggah.
- Ukuran foto maksimal 10 MB.
- Batas upload PHP (`upload_max_filesize` dan `post_max_size`) harus sama atau lebih besar dari batas aplikasi. Konfigurasi Docker proyek memakai 10M dan 12M.
- Format yang diterima JPEG, JPG, PNG, dan WebP.
- File harus merupakan gambar valid.
- MIME file diperiksa.
- Konten gambar diperiksa.
- Dimensi maksimum 6000 x 6000 piksel. Batas ini berlaku terpisah pada lebar dan tinggi.
- Maksimum 20 megapiksel (lebar x tinggi).
- Orientasi foto (portrait atau landscape) tidak dibatasi. Foto portrait diterima selama ukuran file, format, dan dimensinya memenuhi batas di atas. Contoh: 1200 x 1600 diterima; 1 x 6001 ditolak (tinggi melebihi 6000); 4001 x 5001 ditolak (20,009 megapiksel).
- Tidak ada batas dimensi minimum.
- Gambar diproses ulang sebelum disimpan.
- Foto disimpan di Cloudinary dan `foto` pada response berisi URL https.
- Server lokal yang dijalankan dengan `php -S` memakai konfigurasi PHP bawaan (pada Ubuntu: `post_max_size` 8M dan `upload_max_filesize` 5M), bukan konfigurasi Docker. Akibatnya foto di atas 5 MB ditolak dengan HTTP 413, dan request di atas 8 MB menghasilkan HTTP 400 `Data kosong. Gunakan multipart/form-data dan sertakan foto.` sehingga skenario 15.7 nomor 7 tidak menghasilkan pesan `maksimal 10 MB`. Atur `upload_max_filesize=10M` dan `post_max_size=12M` pada server lokal, misalnya melalui `/etc/php/<versi>/cli/conf.d/99-uploads.ini` atau opsi `php -d upload_max_filesize=10M -d post_max_size=12M -S localhost:8000`.

## 9.6 Response Berhasil

HTTP Status: `201 Created`

```json
{
  "status": "success",
  "message": "Pengaduan berhasil dibuat",
  "data": {
    "id_pengaduan": 24,
    "id_user": 28,
    "id_fasilitas": 1,
    "judul": "Komputer Lab A Tidak Menyala",
    "lokasi": "Lab Komputer A",
    "deskripsi": "Komputer tidak dapat dinyalakan ketika digunakan.",
    "foto": "https://res.cloudinary.com/<cloud_name>/image/upload/<path>/contoh.jpg",
    "status": "diajukan",
    "created_at": "2026-11-02 11:55:57"
  }
}
```

Nilai ID, URL foto, dan waktu di atas merupakan contoh. Nilai aktual berasal dari database.

Foto disimpan di Cloudinary. Field `foto` berisi URL https dari Cloudinary, bukan path lokal.

## 9.7 Response Error

| HTTP | Message                                                                    |
| ---- | -------------------------------------------------------------------------- |
| 405  | Method tidak diizinkan                                                     |
| 401  | Silakan login terlebih dahulu                                              |
| 400  | Data kosong. Gunakan multipart/form-data dan sertakan foto.                |
| 400  | ID fasilitas tidak valid                                                   |
| 500  | Gagal memeriksa data fasilitas                                             |
| 404  | Fasilitas tidak ditemukan                                                  |
| 400  | Judul/Lokasi/Deskripsi harus berupa teks                                   |
| 400  | Judul pengaduan wajib diisi                                                |
| 400  | Judul pengaduan maksimal 150 karakter                                      |
| 400  | Lokasi wajib diisi                                                         |
| 400  | Lokasi maksimal 255 karakter                                               |
| 400  | Deskripsi pengaduan wajib diisi                                            |
| 400  | Deskripsi maksimal 5000 karakter                                           |
| 400  | Foto bukti pengaduan wajib diunggah                                        |
| 400  | Data unggahan foto tidak valid                                             |
| 413  | Ukuran foto maksimal 10 MB                                                 |
| 400  | Foto gagal diunggah. Silakan coba lagi.                                    |
| 400  | Ukuran foto harus lebih dari 0 dan maksimal 10 MB                          |
| 400  | File foto yang diunggah tidak valid                                        |
| 500  | Server gagal memeriksa tipe foto                                           |
| 400  | Format foto harus JPEG, PNG, atau WebP                                     |
| 400  | File yang diunggah bukan gambar yang valid                                 |
| 400  | Isi file tidak sesuai dengan format foto yang diizinkan                    |
| 400  | Dimensi foto terlalu besar. Maksimal 6000 x 6000 piksel dan 20 megapiksel. |
| 400  | Gambar gagal diproses oleh server                                          |
| 500  | Gagal menyiapkan file sementara                                            |
| 500  | Gambar gagal disimpan ulang                                                |
| 500  | Foto gagal disimpan ke server penyimpanan                                  |
| 500  | Gagal memeriksa proses pengaduan. Silakan coba lagi.                       |
| 409  | Pengaduan Anda sedang diproses. Tunggu hingga selesai.                     |
| 500  | Gagal membuat pengaduan                                                    |
| 500  | Pengaduan tersimpan, tetapi gagal mengambil data hasil penyimpanan         |

Catatan:

- Kesalahan upload yang melebihi `upload_max_filesize` dibalas HTTP 413 (`Ukuran foto maksimal 10 MB`). Foto yang melebihi 10 MB tetapi lolos batas PHP dibalas HTTP 400 (`Ukuran foto harus lebih dari 0 dan maksimal 10 MB`).
- Jika total request melebihi `post_max_size`, PHP tidak mengisi `$_POST` dan `$_FILES`, sehingga backend membalas HTTP 400 `Data kosong. Gunakan multipart/form-data dan sertakan foto.`
- Pesan terkait direktori penyimpanan lokal pada versi sebelumnya sudah tidak dipakai karena foto disimpan di Cloudinary.

## 9.8 Contoh Response Error: Request Bersamaan

HTTP Status: `409 Conflict`

```json
{
  "status": "error",
  "message": "Pengaduan Anda sedang diproses. Tunggu hingga selesai."
}
```

Response tersebut diberikan ketika pengguna mengirimkan request pengaduan baru saat proses pengaduan sebelumnya dari pengguna yang sama masih berlangsung.

Request yang ditolak tidak membuat data pengaduan baru.

## 9.9 Contoh Response Error: Format Foto

HTTP Status: `400 Bad Request`

```json
{
  "status": "error",
  "message": "Format foto harus JPEG, PNG, atau WebP"
}
```

---

# 10. Mekanisme Pencegahan Request Pengaduan Bersamaan

## 10.1 Tujuan

Mencegah beberapa proses pengaduan dari pengguna yang sama berjalan secara bersamaan.

Mekanisme ini digunakan untuk menangani kondisi seperti:

- Pengguna menekan tombol submit beberapa kali dengan cepat.
- Client mengirimkan beberapa request pengaduan secara bersamaan.
- Request pertama masih diproses ketika request kedua dikirimkan.
- Pengguna mengirimkan request baru sebelum proses sebelumnya selesai.

Mekanisme ini bukan deduplikasi permanen berdasarkan isi pengaduan.

## 10.2 Cara Kerja

Backend menggunakan MySQL advisory lock melalui fungsi `GET_LOCK()` dan `RELEASE_LOCK()`.

Lock dibuat berdasarkan `id_user`.

Alur proses:

1. Backend memvalidasi session pengguna.
2. Backend mengambil `id_user` dari session.
3. Backend melepaskan PHP session lock agar request lain dapat mencapai pengecekan lock database.
4. Backend mencoba mengambil advisory lock berdasarkan `id_user`.
5. Jika lock berhasil diperoleh, request melanjutkan proses validasi, upload foto, dan penyimpanan pengaduan.
6. Jika lock sedang dipegang request lain dari pengguna yang sama, backend mengembalikan HTTP `409 Conflict`.
7. Setelah request selesai, backend melepaskan lock.

## 10.3 Perilaku Lock

| Kondisi                                                       | Perilaku                        |
| ------------------------------------------------------------- | ------------------------------- |
| Tidak ada proses pengaduan aktif dari pengguna                | Request dapat diproses          |
| Request pertama berhasil memperoleh lock                      | Proses pengaduan dilanjutkan    |
| Request kedua dari pengguna yang sama masuk ketika lock aktif | Request ditolak dengan HTTP 409 |
| Request baru dikirim setelah proses sebelumnya selesai        | Request dapat diproses kembali  |
| Request dari pengguna berbeda                                 | Dapat diproses secara bersamaan |
| Terjadi kegagalan saat memeriksa lock                         | Backend mengembalikan HTTP 500  |

## 10.4 Batasan Mekanisme

Mekanisme concurrent request lock memiliki batasan berikut:

- Lock hanya berlaku selama proses request berlangsung.
- Lock dibuat berdasarkan ID pengguna, bukan berdasarkan isi pengaduan.
- Request baru setelah proses sebelumnya selesai tetap dianggap sebagai pengaduan baru.
- Pengguna tetap dapat membuat pengaduan dengan judul, lokasi, deskripsi, atau foto yang sama setelah proses sebelumnya selesai.
- Mekanisme ini tidak menjamin pencegahan retry setelah request pertama selesai tetapi response tidak diterima client.
- Mekanisme ini tidak menggunakan `Idempotency-Key`.
- Mekanisme ini tidak menggunakan fingerprint payload untuk mendeteksi kesamaan isi pengaduan.

Dengan demikian, fitur ini berfokus pada pencegahan proses pengaduan yang berjalan secara bersamaan, bukan deduplikasi permanen.

---

# 11. API Vote

## 11.1 Informasi Endpoint

| Atribut        | Nilai                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------- |
| Method         | POST                                                                                      |
| Endpoint       | `/vote.php`                                                                               |
| Authentication | Wajib (PHP Session)                                                                       |
| Content-Type   | `application/x-www-form-urlencoded` atau `multipart/form-data` (bukan `application/json`) |

Endpoint digunakan untuk memberikan upvote atau downvote pada pengaduan. Satu endpoint menangani tiga aksi, yaitu menambahkan, mengubah, dan membatalkan vote, berdasarkan mekanisme toggle pada subbab 11.6.

Urutan pemeriksaan pada backend: method, autentikasi session, validasi `id_pengaduan`, validasi `tipe_vote`, lalu proses vote.

## 11.2 Authentication

Endpoint wajib menggunakan session PHP yang diperoleh setelah login (lihat subbab 2.4 dan Bab 4).

Identitas pengguna diperoleh dari session. Client tidak boleh menentukan `id_user` melalui request, dan field `id_user` yang dikirim client tidak dibaca oleh backend.

## 11.3 Request Headers

```http
Cookie: PHPSESSID=<session_id>
Content-Type: application/x-www-form-urlencoded
```

## 11.4 Request Body

Request dikirim sebagai form data. Backend membaca nilai dari `$_POST`.

Contoh request upvote:

```http
POST /vote.php
Cookie: PHPSESSID=<session_id>
Content-Type: application/x-www-form-urlencoded

id_pengaduan=33&tipe_vote=upvote
```

Contoh request downvote:

```http
POST /vote.php
Cookie: PHPSESSID=<session_id>
Content-Type: application/x-www-form-urlencoded

id_pengaduan=33&tipe_vote=downvote
```

Nilai `33` pada contoh merupakan ilustrasi. Gunakan ID pengaduan yang ada di database.

**Penting:** body `application/json` tidak dibaca oleh endpoint ini. Jika client mengirim `{"id_pengaduan": 33, "tipe_vote": "upvote"}` sebagai JSON, `$_POST` kosong sehingga backend membalas HTTP 400 dengan pesan `ID pengaduan tidak valid`. Ini berbeda dari endpoint Registrasi dan Login yang memakai JSON. Lihat subbab 11.15.

## 11.5 Parameter Request

| Field        | Tipe    | Wajib | Keterangan                                                                                       |
| ------------ | ------- | ----- | ------------------------------------------------------------------------------------------------ |
| id_pengaduan | integer | Ya    | ID pengaduan yang akan diberikan suara. Harus integer, minimal 1                                 |
| tipe_vote    | string  | Ya    | Hanya `upvote` atau `downvote` (huruf kecil). Spasi di awal atau akhir dihapus sebelum diperiksa |

Field `id_user` tidak diterima dari client. Tipe vote `remove` tidak tersedia. Pembatalan vote dilakukan dengan mekanisme toggle.

## 11.6 Aturan Bisnis Toggle Vote

| Kondisi                                                     | Aksi                            | Nilai aksi | Message                   |
| ----------------------------------------------------------- | ------------------------------- | ---------- | ------------------------- |
| Pengguna belum memiliki vote pada pengaduan tersebut        | Menambahkan vote                | `added`    | Vote berhasil disimpan    |
| Pengguna mengirim jenis vote yang sama dengan vote aktifnya | Membatalkan vote sebelumnya     | `removed`  | Vote berhasil dibatalkan  |
| Pengguna mengirim jenis vote berbeda dari vote aktifnya     | Mengubah vote sebelumnya        | `changed`  | Vote berhasil diubah      |
| Pengaduan tidak ditemukan                                   | Request ditolak dengan HTTP 404 | -          | Pengaduan tidak ditemukan |

Ketentuan:

- Satu pengguna hanya memiliki satu vote aktif pada satu pengaduan.
- Vote yang sama jika dikirim kembali akan membatalkan vote sebelumnya.
- Vote berbeda akan menggantikan vote sebelumnya.
- Sistem hanya menerima `upvote` dan `downvote`.
- Tidak ada tipe vote `remove`.
- Jumlah upvote dan downvote harus sesuai dengan data database.

## 11.7 Response Berhasil

HTTP Status: `200 OK` untuk ketiga aksi. Response mengikuti format standar pada subbab 2.1.

Struktur `data`:

| Field             | Tipe             | Keterangan                                                                          |
| ----------------- | ---------------- | ----------------------------------------------------------------------------------- |
| id_pengaduan      | integer          | ID pengaduan yang divote                                                            |
| aksi              | string           | `added`, `changed`, atau `removed`                                                  |
| vote              | object           | Jumlah vote terbaru dan pilihan pengguna                                            |
| vote.upvote       | integer          | Jumlah upvote pengaduan                                                             |
| vote.downvote     | integer          | Jumlah downvote pengaduan                                                           |
| vote.pilihan_user | string atau null | `upvote` atau `downvote` jika pengguna masih memiliki vote aktif, `null` jika tidak |

### Vote ditambahkan (`added`)

```json
{
  "status": "success",
  "message": "Vote berhasil disimpan",
  "data": {
    "id_pengaduan": 33,
    "aksi": "added",
    "vote": {
      "upvote": 1,
      "downvote": 0,
      "pilihan_user": "upvote"
    }
  }
}
```

### Vote diubah (`changed`)

Contoh: pengguna mengubah upvote menjadi downvote.

```json
{
  "status": "success",
  "message": "Vote berhasil diubah",
  "data": {
    "id_pengaduan": 33,
    "aksi": "changed",
    "vote": {
      "upvote": 0,
      "downvote": 1,
      "pilihan_user": "downvote"
    }
  }
}
```

### Vote dibatalkan (`removed`)

```json
{
  "status": "success",
  "message": "Vote berhasil dibatalkan",
  "data": {
    "id_pengaduan": 33,
    "aksi": "removed",
    "vote": {
      "upvote": 0,
      "downvote": 0,
      "pilihan_user": null
    }
  }
}
```

Nilai pada contoh merupakan ilustrasi. Jumlah vote berasal dari database dan mencakup vote seluruh pengguna pada pengaduan tersebut. Jumlah diambil setelah transaksi vote selesai, melalui query terpisah.

## 11.8 Response Error

Response error mengikuti format standar pada subbab 2.2 dan tidak menyertakan properti `data`.

```json
{
  "status": "error",
  "message": "Jenis vote tidak valid"
}
```

| HTTP | Message                           | Kondisi                                                                    |
| ---- | --------------------------------- | -------------------------------------------------------------------------- |
| 405  | Method tidak diizinkan            | Method selain POST. Header `Allow: POST` dikirim                           |
| 500  | Gagal memulai session             | Session gagal dimulai                                                      |
| 401  | Silakan login terlebih dahulu     | Session tidak ada atau tidak valid                                         |
| 400  | ID pengaduan tidak valid          | `id_pengaduan` kosong, tidak dikirim, bukan integer, atau kurang dari 1    |
| 400  | Jenis vote tidak valid            | `tipe_vote` tidak dikirim, bukan teks, atau selain `upvote` dan `downvote` |
| 404  | Pengaduan tidak ditemukan         | Tidak ada pengaduan dengan ID tersebut                                     |
| 500  | Gagal memproses vote              | Transaksi vote gagal dan di-rollback                                       |
| 500  | Gagal mengambil data vote terbaru | Vote sudah tersimpan, tetapi pengambilan jumlah vote terbaru gagal         |

Pada error `Gagal mengambil data vote terbaru`, perubahan vote sudah tersimpan di database. Client sebaiknya memuat ulang data vote melalui Detail Pengaduan (Bab 7) atau Dashboard (Bab 6).

## 11.9 HTTP Status Code

| HTTP | Keterangan pada endpoint Vote                               |
| ---- | ----------------------------------------------------------- |
| 200  | Vote berhasil diproses (`added`, `changed`, atau `removed`) |
| 400  | `id_pengaduan` atau `tipe_vote` tidak valid                 |
| 401  | Pengguna belum login                                        |
| 404  | Pengaduan tidak ditemukan                                   |
| 405  | Method tidak diizinkan                                      |
| 500  | Kesalahan internal server                                   |

Daftar status code umum ada pada subbab 2.3.

## 11.10 Validasi Request

- Method harus POST. Pemeriksaan method dilakukan sebelum autentikasi, sehingga method selain POST menghasilkan HTTP 405 meskipun pengguna belum login.
- Pengguna wajib login.
- `id_pengaduan` harus integer minimal 1. Nilai kosong, teks, nol, negatif, atau desimal menghasilkan HTTP 400.
- `tipe_vote` harus teks dan bernilai `upvote` atau `downvote` setelah spasi awal dan akhir dihapus. Perbandingan bersifat case-sensitive. Nilai lain, termasuk `remove`, menghasilkan HTTP 400.
- Pengaduan dengan `id_pengaduan` tersebut harus ada. Jika tidak ada, HTTP 404.
- Data dibaca dari form data. Body JSON tidak dibaca (lihat subbab 11.4).

## 11.11 Keamanan Session

- Endpoint hanya dapat diakses oleh pengguna yang memiliki session valid.
- Identitas pengguna diambil dari `$_SESSION['id_user']`, bukan dari request.
- Client tidak boleh mengirim atau menentukan `id_user`.
- Konfigurasi cookie session mengikuti subbab 2.4.
- Setelah logout, session lama tidak dapat dipakai untuk vote (lihat skenario 12 dan 13 pada subbab 19.8).

## 11.12 Konsistensi Database

- Satu pengguna hanya memiliki satu vote aktif pada satu pengaduan. Backend memeriksa vote lama pengguna di dalam transaksi sebelum menambah, mengubah, atau menghapus.
- Skema database memiliki constraint unik `uq_vote_user_pengaduan` pada (`id_pengaduan`, `id_user`) sebagai pengaman tambahan di level database. Kolom `tipe_vote` bertipe `enum('upvote','downvote')`. Vote ikut terhapus jika pengaduan dihapus (`ON DELETE CASCADE`).
- Perubahan vote (`changed`) memperbarui jenis vote yang sudah ada, sehingga tidak terbentuk dua vote aktif dari pengguna yang sama.
- Pembatalan vote (`removed`) menghapus vote aktif pengguna pada pengaduan tersebut.
- Jumlah upvote dan downvote pada Dashboard dan Detail Pengaduan harus sesuai dengan data vote di database.
- Proses vote menggunakan transaksi database. Jika terjadi kegagalan, transaksi di-rollback dan backend membalas HTTP 500.

## 11.13 Penanganan Request Bersamaan

Proses vote berjalan dalam satu transaksi database dengan dua penguncian baris (`SELECT ... FOR UPDATE`): baris pengaduan, lalu baris vote milik pengguna pada pengaduan tersebut. Request vote pada pengaduan yang sama berjalan bergantian, termasuk ketika pengguna mengklik bersamaan.

- Tidak ada status khusus seperti HTTP 409 untuk request vote yang bersamaan. Setiap request diproses secara berurutan dan hasilnya mengikuti aturan toggle pada subbab 11.6.
- Mekanisme ini berbeda dari advisory lock berbasis `id_user` pada Bab 10, yang berlaku untuk pembuatan pengaduan.
- Jumlah vote pada response diambil setelah transaksi selesai melalui query terpisah. Pada request yang sangat berdekatan, nilai tersebut mencerminkan kondisi database saat query dijalankan.

## 11.14 Hubungan dengan Dashboard dan Detail Pengaduan

| Endpoint                    | Field vote                                                         | Keterangan                                                                             |
| --------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `POST /vote.php`            | `data.vote.upvote`, `data.vote.downvote`, `data.vote.pilihan_user` | Mengubah data vote (menulis) dan mengembalikan jumlah terbaru beserta pilihan pengguna |
| `GET /dashboard.php`        | `upvote_count`, `downvote_count`, `comment_count`                  | Jumlah vote per pengaduan pada daftar dashboard (membaca)                              |
| `GET /detail_pengaduan.php` | `vote.upvote`, `vote.downvote`, `vote.pilihan_user`                | Jumlah vote dan pilihan vote pengguna pada detail satu pengaduan (membaca)             |

- Vote ditulis hanya melalui `/vote.php`. Dashboard dan Detail Pengaduan bersifat read-only terhadap data vote.
- Perbedaan nama field (`upvote_count` dan `downvote_count` pada Dashboard, `upvote` dan `downvote` pada Detail Pengaduan dan response Vote) dipertahankan sesuai implementasi dan tidak diseragamkan.
- Setelah vote berhasil, nilai pada Dashboard dan Detail Pengaduan harus mengikuti data database terbaru.
- `pilihan_user` tersedia pada response Vote (Bab 11) dan Detail Pengaduan (subbab 7.4). Dashboard (subbab 6.4) tidak memuat `pilihan_user`; Dashboard hanya menampilkan jumlah vote.
- Alur frontend yang disarankan: saat halaman detail dimuat, tandai tombol sesuai `data.vote.pilihan_user` dari `GET /detail_pengaduan.php`. Setelah pengguna menekan tombol, perbarui angka dan tombol aktif dari `data.vote` pada response `POST /vote.php`.

## 11.15 Catatan Keputusan dan Konfirmasi

| No  | Item                         | Keterangan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Format request Vote          | Kontrak mengikuti implementasi backend dan Postman: `application/x-www-form-urlencoded` (atau `multipart/form-data`), bukan JSON. Frontend belum terhubung ke endpoint ini (tombol vote pada `detail-pengaduan.js` masih dinonaktifkan). Saat integrasi, client harus mengirim `URLSearchParams` atau `FormData`, bukan `JSON.stringify`. Jika tim memilih mengubah backend agar membaca JSON, perbarui subbab 11.1, 11.3, 11.4, 11.10, 15.8, dan seluruh request Vote di Postman                                                                                                            |
| 2   | Constraint unik tabel `vote` | **Terkonfirmasi.** Skema `database/pengaduan_fasilitas_fakultasDB.sql` memuat `UNIQUE KEY uq_vote_user_pengaduan (id_pengaduan, id_user)`, foreign key ke `pengaduan` (`ON DELETE CASCADE`) dan ke `users` (`ON DELETE RESTRICT`)                                                                                                                                                                                                                                                                                                                                                            |
| 3   | Hasil pengujian aktual       | Seluruh 15 request pada folder **07 Vote** memiliki contoh response tersimpan (6 November 2026 untuk request Vote). Pesan, status, dan struktur `data` pada contoh tersebut cocok dengan subbab 11.7 dan 11.8. Contoh **V07** (Detail Pengaduan) menunjukkan `vote` = 1 upvote, 2 downvote, `pilihan_user` = `downvote`, sama dengan response V06. Test `DTL-01` (10 dari 10) dan `DTL-05` lulus setelah penambahan `pilihan_user` Perbandingan jumlah vote terhadap isi tabel `vote`, Detail Pengaduan, dan Dashboard belum terdokumentasi sebagai bukti tersendiri                         |
| 4   | Prasyarat data uji Postman   | Variabel environment `fixture_vote_id` bernilai kosong pada file environment dan **tidak diisi oleh script**. Isi manual dengan ID pengaduan uji yang ada di database sebelum menjalankan folder 07 Vote. Pengaduan uji sebaiknya sudah memiliki vote dari pengguna lain (contoh response Postman memakai kondisi awal 1 upvote dan 1 downvote). Variabel `fixture_upvote` dan `fixture_downvote` (dipakai `DTL-03`) harus sama dengan jumlah vote di database. Jika vote akun uji dari folder 07 Vote belum dibersihkan, jumlah downvote bertambah satu dan `DTL-03` gagal dengan selisih 1 |
| 5   | Penamaan request Postman     | Nama request pada folder 07 Vote tidak seragam (`01.`, `V01.` sampai `V06.`, `07.` sampai `11.`, `LOG-01`, `LGN-01`) dan nomor pada nama tidak sama dengan nomor langkah. Kontrak memakai nama persis seperti di Postman (subbab 19.8). Penyeragaman nama bersifat opsional; jika dilakukan, perbarui subbab 19.8                                                                                                                                                                                                                                                                            |
| 6   | `pilihan_user` pada Detail   | **Diputuskan (opsi A).** `GET /detail_pengaduan.php` mengembalikan `vote.pilihan_user`. Alasan: pengguna yang membuka detail pengaduan perlu tahu apakah ia sudah vote dan jenis vote-nya sebelum menekan tombol. Test Postman `DTL-01`, `DTL-05`, dan `V07` disesuaikan                                                                                                                                                                                                                                                                                                                     |

---

# 12. API Komentar

Endpoint komentar digunakan untuk mengambil daftar komentar suatu pengaduan dan menyimpan komentar baru dari mahasiswa atau pegawai yang sudah login. Komentar ditampilkan pada halaman Detail Pengaduan, dan jumlahnya ditampilkan pada Dashboard.

## 12.1 Informasi Endpoint

| Item            | Nilai                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------- |
| Endpoint        | `/komentar.php`                                                                             |
| Method          | `GET` (daftar komentar) dan `POST` (simpan komentar)                                        |
| Authentication  | Wajib login (PHP Session)                                                                   |
| Format request  | `GET`: query string. `POST`: `application/x-www-form-urlencoded` atau `multipart/form-data` |
| Format response | JSON                                                                                        |

Method selain `GET` dan `POST` ditolak dengan HTTP 405 dan header `Allow: GET, POST`. Endpoint untuk mengubah atau menghapus komentar tidak tersedia karena belum termasuk cakupan fitur.

## 12.2 Authentication

- Kedua method memerlukan session PHP yang valid. Cookie `PHPSESSID` dikirim otomatis oleh browser (`credentials: "same-origin"`).
- Tanpa session, backend membalas HTTP 401 `Silakan login terlebih dahulu`. Pada `POST`, komentar tidak disimpan.
- Identitas penulis diambil dari session. Client tidak mengirim `id_user`, dan field `id_user` yang tetap dikirim client diabaikan.

## 12.3 Request

### Mengambil daftar komentar

```http
GET /komentar.php?id_pengaduan=33
Cookie: PHPSESSID=<session_id>
```

### Menyimpan komentar

```http
POST /komentar.php
Content-Type: application/x-www-form-urlencoded
Cookie: PHPSESSID=<session_id>
```

Body (x-www-form-urlencoded):

```text
id_pengaduan=33
isi_komentar=Ruangan ini memang sering panas saat siang hari
```

Pada JavaScript, kirim body dengan `URLSearchParams` atau `FormData`, bukan `JSON.stringify`:

```javascript
const body = new URLSearchParams({
  id_pengaduan: String(idPengaduan),
  isi_komentar: teksKomentar,
});

const response = await fetch("/backend/api/komentar.php", {
  method: "POST",
  credentials: "same-origin",
  body,
});
```

## 12.4 Parameter Request

| Parameter      | Method | Lokasi       | Tipe    | Wajib | Aturan                                                                       |
| -------------- | ------ | ------------ | ------- | ----- | ---------------------------------------------------------------------------- |
| `id_pengaduan` | GET    | query string | integer | Ya    | Bilangan bulat minimal 1                                                     |
| `id_pengaduan` | POST   | body         | integer | Ya    | Bilangan bulat minimal 1                                                     |
| `isi_komentar` | POST   | body         | string  | Ya    | Tidak kosong setelah spasi di awal dan akhir dibuang, maksimal 1000 karakter |

Aturan isi komentar:

- Spasi, tab, dan baris kosong di awal dan akhir dibuang sebelum divalidasi dan disimpan.
- Komentar yang kosong atau hanya berisi spasi ditolak.
- Panjang dihitung dalam karakter (bukan byte), sehingga emoji dan huruf non-Latin dihitung sebagai karakter.
- Isi komentar disimpan apa adanya (tanpa menghapus tag HTML). Frontend wajib menampilkannya sebagai teks, misalnya dengan `textContent`, bukan `innerHTML`.

## 12.5 Aturan Bisnis

- Satu pengguna boleh mengirim lebih dari satu komentar pada pengaduan yang sama.
- Komentar tidak dapat diubah atau dihapus melalui API.
- Daftar komentar diurutkan dari yang paling lama ke yang paling baru (`created_at` naik, lalu `id_komentar` naik). Urutan ini sama dengan `data.komentar` pada Detail Pengaduan.
- Daftar komentar tidak dipaginasi; seluruh komentar pengaduan dikembalikan.
- Jumlah komentar selalu dihitung dari tabel `komentar` di database.
- Komentar ikut terhapus jika pengaduannya dihapus (`ON DELETE CASCADE`).

## 12.6 Response Berhasil

### Daftar komentar: HTTP 200

```json
{
  "status": "success",
  "message": "Daftar komentar berhasil diambil",
  "data": {
    "id_pengaduan": 33,
    "total_komentar": 2,
    "komentar": [
      {
        "id_komentar": 10,
        "nama": "Salsa",
        "isi_komentar": "Saat perkuliahan ruangan sangat panas",
        "created_at": "2026-11-08 10:00:00"
      },
      {
        "id_komentar": 11,
        "nama": "Budi",
        "isi_komentar": "Sudah seminggu AC tidak dingin",
        "created_at": "2026-11-08 11:30:00"
      }
    ]
  }
}
```

Jika pengaduan ada tetapi belum memiliki komentar, backend tetap membalas HTTP 200 dengan hasil kosong:

```json
{
  "status": "success",
  "message": "Daftar komentar berhasil diambil",
  "data": {
    "id_pengaduan": 33,
    "total_komentar": 0,
    "komentar": []
  }
}
```

### Simpan komentar: HTTP 201

```json
{
  "status": "success",
  "message": "Komentar berhasil disimpan",
  "data": {
    "id_pengaduan": 33,
    "komentar": {
      "id_komentar": 12,
      "nama": "Salsa",
      "isi_komentar": "Ruangan ini memang sering panas saat siang hari",
      "created_at": "2026-11-10 14:05:00"
    },
    "total_komentar": 3
  }
}
```

| Field            | Tipe    | Keterangan                                                             |
| ---------------- | ------- | ---------------------------------------------------------------------- |
| `id_pengaduan`   | integer | ID pengaduan yang dikomentari                                          |
| `total_komentar` | integer | Jumlah komentar pengaduan setelah penyimpanan (dihitung dari database) |
| `komentar`       | object  | Komentar yang baru tersimpan                                           |
| `id_komentar`    | integer | ID komentar                                                            |
| `nama`           | string  | Nama penulis, dari akun yang login                                     |
| `isi_komentar`   | string  | Isi komentar setelah spasi di awal dan akhir dibuang                   |
| `created_at`     | string  | Waktu komentar dibuat, format `YYYY-MM-DD HH:MM:SS`                    |

`id_user` penulis tidak dikembalikan. Struktur satu komentar sama dengan item `data.komentar` pada Detail Pengaduan (subbab 7.4), sehingga frontend dapat memakai fungsi tampilan yang sama. Data hanya dikembalikan setelah komentar benar-benar tersimpan.

## 12.7 Response Error

```json
{
  "status": "error",
  "message": "Komentar wajib diisi"
}
```

| HTTP | Pesan                             | Kondisi                                                                                          |
| ---- | --------------------------------- | ------------------------------------------------------------------------------------------------ |
| 400  | `ID pengaduan tidak valid`        | `id_pengaduan` kosong, bukan bilangan bulat, nol, atau negatif (GET dan POST)                    |
| 400  | `Komentar wajib diisi`            | `isi_komentar` tidak dikirim, kosong, atau hanya berisi spasi                                    |
| 400  | `Komentar tidak valid`            | `isi_komentar` bukan teks (misalnya dikirim sebagai array) atau berisi karakter yang tidak valid |
| 400  | `Komentar maksimal 1000 karakter` | Isi komentar lebih dari 1000 karakter                                                            |
| 401  | `Silakan login terlebih dahulu`   | Tidak ada session yang valid                                                                     |
| 404  | `Pengaduan tidak ditemukan`       | Pengaduan dengan ID tersebut tidak ada (GET dan POST)                                            |
| 405  | `Method tidak diizinkan`          | Method selain GET dan POST; header `Allow: GET, POST`                                            |
| 500  | `Gagal memulai session`           | Session gagal dimulai                                                                            |
| 500  | `Gagal mengambil daftar komentar` | Query daftar komentar atau pemeriksaan pengaduan gagal (GET)                                     |
| 500  | `Gagal menyimpan komentar`        | Pemeriksaan pengaduan atau penyimpanan gagal (POST)                                              |
| 500  | `Gagal mengambil data komentar`   | Komentar tersimpan tetapi gagal dibaca kembali (POST)                                            |
| 500  | `Gagal mengambil jumlah komentar` | Komentar tersimpan tetapi gagal menghitung total (POST)                                          |

Semua response error tidak memiliki field `data`. Pada kegagalan 400, 401, 404, dan 405, tidak ada komentar yang tersimpan. Pada dua kegagalan 500 terakhir, komentar sudah tersimpan; frontend sebaiknya memuat ulang daftar komentar.

## 12.8 Urutan Validasi pada POST

1. Method dan session (405, 401).
2. `id_pengaduan` (400).
3. `isi_komentar`: ada, bertipe teks, tidak kosong, maksimal 1000 karakter (400).
4. Pengaduan tersedia (404).
5. Penyimpanan (500 jika gagal).

Jika `id_pengaduan` valid tetapi tidak ada di database dan komentar juga tidak valid, response adalah 400 (validasi input didahulukan dari pemeriksaan database).

## 12.9 Hubungan dengan Dashboard dan Detail Pengaduan

| Endpoint                    | Field                                  | Fungsi                                                         |
| --------------------------- | -------------------------------------- | -------------------------------------------------------------- |
| `GET /dashboard.php`        | `comment_count` (per pengaduan)        | Jumlah komentar setiap pengaduan pada daftar dashboard         |
| `GET /detail_pengaduan.php` | `data.komentar`                        | Daftar komentar pada halaman detail                            |
| `GET /komentar.php`         | `data.komentar`, `data.total_komentar` | Memuat ulang daftar komentar tanpa memuat ulang seluruh detail |
| `POST /komentar.php`        | `data.komentar`, `data.total_komentar` | Menyimpan komentar dan mengembalikan data terbaru              |

Ketiga sumber membaca tabel `komentar` yang sama, sehingga jumlah dan isinya konsisten. Alur frontend yang disarankan: saat halaman detail dimuat, tampilkan `data.komentar` dari Detail Pengaduan. Setelah pengguna mengirim komentar, tambahkan `data.komentar` dari response `POST /komentar.php` ke daftar dan perbarui jumlah dari `data.total_komentar`. Dashboard mengambil jumlah terbaru saat dimuat.

## 12.10 Catatan Keputusan dan Konfirmasi

| No  | Item                        | Keterangan                                                                                                                                                                           |
| --- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Format request POST         | Mengikuti endpoint Vote dan Pengaduan: form data (`$_POST`), bukan JSON. Frontend harus memakai `URLSearchParams` atau `FormData`                                                    |
| 2   | Batas panjang komentar      | 1000 karakter. Kolom `isi_komentar` bertipe `text`, sehingga batas ini ditetapkan di backend. Perlu dikonfirmasi dengan tim dan FE (misalnya agar `maxlength` pada kolom input sama) |
| 3   | Daftar komentar wajib login | `GET /komentar.php` mengikuti `GET /detail_pengaduan.php` yang juga wajib login. Jika komentar akan dibuka untuk publik, ini harus diubah di backend dan kontrak                     |
| 4   | Status code simpan komentar | HTTP 201 (resource baru dibuat), sama seperti pembuatan pengaduan                                                                                                                    |
| 5   | Endpoint daftar komentar    | Detail Pengaduan sudah memuat komentar. Endpoint `GET /komentar.php` disediakan untuk memuat ulang daftar komentar saja, sesuai kebutuhan card                                       |

---

# 13. API Riwayat Pengaduan

Endpoint riwayat menampilkan pengaduan yang **dibuat oleh pengguna yang sedang login**, beserta statistik jumlah pengaduan per status. Endpoint yang sama juga menampilkan detail satu pengaduan milik pengguna tersebut (detail riwayat).

## 13.1 Informasi Endpoint

| Item            | Nilai                                             |
| --------------- | ------------------------------------------------- |
| Endpoint        | `/riwayat.php`                                    |
| Method          | `GET`                                             |
| Authentication  | Wajib login (PHP Session)                         |
| Daftar riwayat  | `GET /riwayat.php` tanpa parameter `id_pengaduan` |
| Detail riwayat  | `GET /riwayat.php?id_pengaduan=<ID>`              |
| Format response | JSON                                              |

Method selain `GET` ditolak dengan HTTP 405 dan header `Allow: GET`. Endpoint untuk membuat, mengubah, atau menghapus pengaduan tidak termasuk dalam endpoint ini.

## 13.2 Perbedaan dengan Dashboard dan Detail Pengaduan

| Aspek                         | Dashboard         | Detail Pengaduan                  | Riwayat dan Detail Riwayat             |
| ----------------------------- | ----------------- | --------------------------------- | -------------------------------------- |
| Pengaduan siapa               | Seluruh pengguna  | Seluruh pengguna                  | **Hanya milik pengguna yang login**    |
| Pengaduan berstatus `ditolak` | Tidak ditampilkan | Dapat dibuka (lihat catatan 13.9) | **Ditampilkan** untuk pembuatnya       |
| Statistik per status          | Tidak ada         | Tidak ada                         | Ada                                    |
| Pengaduan pengguna lain       | Ditampilkan       | Ditampilkan                       | Tidak ditampilkan (detail dijawab 404) |

## 13.3 Authentication

- Memerlukan session PHP yang valid. Cookie `PHPSESSID` dikirim otomatis oleh browser (`credentials: "same-origin"`).
- Tanpa session, backend membalas HTTP 401 `Silakan login terlebih dahulu` dan tidak mengembalikan data riwayat.
- Identitas pengguna diambil dari session. Client tidak mengirim `id_user`, dan parameter `id_user` yang tetap dikirim client diabaikan.

## 13.4 Request

### Daftar riwayat

```http
GET /riwayat.php?page=1&limit=5
Cookie: PHPSESSID=<session_id>
```

| Parameter | Tipe    | Default | Keterangan                                                                                   |
| --------- | ------- | ------- | -------------------------------------------------------------------------------------------- |
| `page`    | integer | 1       | Nomor halaman. Nilai kurang dari 1 atau tidak valid memakai default.                         |
| `limit`   | integer | 5       | Jumlah item per halaman, maksimum 100. Nilai kurang dari 1 atau tidak valid memakai default. |
| `search`  | string  | kosong  | Pencarian pada judul atau lokasi.                                                            |
| `status`  | string  | kosong  | Filter status. Nilai valid: `diajukan`, `dalam perbaikan`, `selesai`, `ditolak`.             |

Status `dalam perbaikan` menggantikan status lama `diproses`. Nilai `diproses` dan nilai status lain yang tidak dikenal dijawab HTTP 400.

### Detail riwayat

```http
GET /riwayat.php?id_pengaduan=52
Cookie: PHPSESSID=<session_id>
```

| Parameter      | Tipe    | Wajib | Keterangan               |
| -------------- | ------- | ----- | ------------------------ |
| `id_pengaduan` | integer | Ya    | Bilangan bulat minimal 1 |

Jika `id_pengaduan` dikirim, parameter `page`, `limit`, `search`, dan `status` diabaikan.

## 13.5 Aturan Bisnis

- Semua data dibatasi pada pengaduan dengan pembuat sama dengan pengguna yang login. Pembatasan dilakukan pada query database.
- Pengaduan berstatus `ditolak` tetap ditampilkan pada riwayat pembuatnya.
- Urutan daftar: `created_at` terbaru lebih dulu, lalu `id_pengaduan` terbesar.
- `statistik` dihitung dari seluruh pengaduan milik pengguna dan **tidak dipengaruhi** `search`, `status`, `page`, maupun `limit`.
- `statistik.dalam_perbaikan` menghitung pengaduan berstatus `dalam perbaikan`.
- Status pada response berasal dari data terbaru di database pada saat request.
- Jumlah vote dan komentar dihitung dari tabel `vote` dan `komentar`.
- `id_user` tidak dikembalikan pada item daftar maupun pada detail.
- Endpoint hanya membaca data dan tidak mengubah data pengaduan.

## 13.6 Response Daftar Riwayat (HTTP 200)

```json
{
  "status": "success",
  "message": "Riwayat pengaduan berhasil diambil",
  "data": {
    "user": {
      "id_user": 52,
      "nama": "Postman Tester",
      "email": "uji.1793959796562988@example.com",
      "role": "user"
    },
    "statistik": {
      "total_pengaduan": 5,
      "diajukan": 1,
      "dalam_perbaikan": 2,
      "selesai": 1,
      "ditolak": 1
    },
    "pengaduan": [
      {
        "id_pengaduan": 52,
        "judul": "Lampu Mati",
        "lokasi": "Ruang 405, Lantai 4",
        "status": "dalam perbaikan",
        "foto": "https://res.cloudinary.com/.../foto.jpg",
        "created_at": "2026-09-01 10:00:00",
        "nama_fasilitas": "Lampu",
        "upvote_count": 4,
        "downvote_count": 0,
        "comment_count": 2,
        "penanganan_terakhir": {
          "status": "dalam perbaikan",
          "keterangan": "Teknisi dijadwalkan memeriksa instalasi lampu.",
          "created_at": "2026-09-02 09:30:00"
        }
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 5,
      "total_data": 5,
      "total_pages": 1
    }
  }
}
```

| Bagian                                                        | Keterangan                                                                                                 |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `user`                                                        | Profil pengguna yang login (`id_user`, `nama`, `email`, `role`), sama seperti Dashboard                    |
| `statistik`                                                   | `total_pengaduan`, `diajukan`, `dalam_perbaikan`, `selesai`, `ditolak`. Semua bertipe integer              |
| `pengaduan[]`                                                 | Daftar item riwayat pada halaman yang diminta                                                              |
| `pengaduan[].id_pengaduan`                                    | integer                                                                                                    |
| `pengaduan[].judul`, `lokasi`                                 | string                                                                                                     |
| `pengaduan[].status`                                          | Nilai apa adanya dari database (`diajukan`, `dalam perbaikan`, `selesai`, `ditolak`)                       |
| `pengaduan[].foto`                                            | URL https (data baru) atau path relatif `uploads/...` (data lama)                                          |
| `pengaduan[].created_at`                                      | `YYYY-MM-DD HH:MM:SS`                                                                                      |
| `pengaduan[].nama_fasilitas`                                  | string                                                                                                     |
| `pengaduan[].upvote_count`, `downvote_count`, `comment_count` | integer                                                                                                    |
| `pengaduan[].penanganan_terakhir`                             | Penanganan admin paling baru (`status`, `keterangan`, `created_at`), atau `null` jika belum ditangani      |
| `pagination`                                                  | `current_page`, `per_page`, `total_data`, `total_pages`. Dihitung setelah `search` dan `status` diterapkan |

**Riwayat kosong:** pengguna yang belum pernah membuat pengaduan, atau hasil filter dan pencarian yang tidak menemukan data, mendapat HTTP 200 dengan `pengaduan` bernilai `[]`, `total_data` 0, dan `total_pages` 0. `statistik` pengguna tanpa pengaduan bernilai 0 semua.

**Halaman melebihi total:** HTTP 200 dengan `pengaduan` bernilai `[]`. `current_page` sama dengan nilai yang diminta.

## 13.7 Response Detail Riwayat (HTTP 200)

```json
{
  "status": "success",
  "message": "Detail riwayat pengaduan berhasil diambil",
  "data": {
    "pengaduan": { "...": "sama dengan Detail Pengaduan (subbab 7.4)" },
    "penanganan": ["..."],
    "komentar": ["..."],
    "vote": { "upvote": 4, "downvote": 0, "pilihan_user": "upvote" }
  }
}
```

Struktur `data` **sama persis** dengan Detail Pengaduan (subbab 7.4): `pengaduan`, `penanganan` (riwayat penanganan admin, terbaru di atas, lengkap dengan `foto` dan `keterangan`), `komentar`, dan `vote` (termasuk `pilihan_user`). Perbedaannya hanya pada pembatasan: detail riwayat hanya dapat dibuka untuk pengaduan milik pengguna yang login.

## 13.8 Response Error

```json
{
  "status": "error",
  "message": "Pengaduan tidak ditemukan"
}
```

| HTTP | Pesan                            | Kondisi                                                                 |
| ---- | -------------------------------- | ----------------------------------------------------------------------- |
| 400  | `Status pengaduan tidak valid`   | Nilai `status` bukan salah satu nilai valid (daftar)                    |
| 400  | `ID pengaduan tidak valid`       | `id_pengaduan` kosong, bukan bilangan bulat, nol, atau negatif (detail) |
| 401  | `Silakan login terlebih dahulu`  | Tidak ada session yang valid                                            |
| 404  | `Pengguna tidak ditemukan`       | Data pengguna dari session tidak ditemukan (daftar)                     |
| 404  | `Pengaduan tidak ditemukan`      | Pengaduan tidak ada, **atau dibuat oleh pengguna lain** (detail)        |
| 405  | `Method tidak diizinkan`         | Method selain GET. Header `Allow: GET`                                  |
| 500  | `Gagal memulai session`          | Session gagal dimulai                                                   |
| 500  | `Gagal mengambil data pengguna`  | Query profil pengguna gagal (daftar)                                    |
| 500  | `Gagal mengambil data riwayat`   | Query statistik atau daftar gagal (daftar)                              |
| 500  | `Gagal mengambil detail riwayat` | Pemeriksaan pemilik atau pengambilan detail gagal (detail)              |

Semua response error tidak memiliki field `data`. Backend tidak pernah mengembalikan response sukses dengan data tidak lengkap saat query gagal.

Pengaduan milik pengguna lain dijawab 404, bukan 403, supaya ID pengaduan yang ada tidak dapat ditebak.

## 13.9 Catatan Keputusan dan Konfirmasi

| No  | Item                              | Keterangan                                                                                                                                                                                                                |
| --- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Detail riwayat digabung           | Daftar dan detail berada pada satu endpoint `/riwayat.php`, dibedakan oleh parameter `id_pengaduan`. Tidak ada `detail_riwayat.php`                                                                                       |
| 2   | Status `dalam perbaikan`          | **Ditetapkan.** `dalam perbaikan` menggantikan `diproses` sebagai nilai resmi pada Dashboard dan Riwayat. Enum `pengaduan.status` dan `penanganan.status` harus berisi nilai ini. FE menyesuaikan filter dan label status |
| 3   | Pengaduan ditolak                 | Tampil di riwayat pembuatnya. Dashboard sudah menyembunyikannya. Detail Pengaduan, Vote, dan Komentar belum menyembunyikan pengaduan ditolak milik pengguna lain (perlu card terpisah)                                    |
| 4   | `id_user` pada item               | Tidak dikembalikan, berbeda dari item Dashboard. FE tidak memerlukannya                                                                                                                                                   |
| 5   | Pencarian dan filter pada riwayat | Disediakan mengikuti Dashboard dan mockup halaman riwayat                                                                                                                                                                 |
| 6   | Halaman FE                        | `riwayat-pengaduan.html` belum tersedia; tautan pada menu FE saat ini menuju halaman yang belum ada                                                                                                                       |

---

# 14. API Login Admin

Endpoint login admin digunakan untuk mengautentikasi akun dengan role `admin` dan membuat session PHP setelah autentikasi berhasil. Akun pengguna biasa tidak dapat memperoleh akses admin melalui endpoint ini.

## 14.1 Informasi Endpoint

| Atribut        | Nilai                    |
| -------------- | ------------------------ |
| Method         | POST                     |
| Endpoint       | `/login_admin.php`       |
| Authentication | Tidak diperlukan         |
| Content-Type   | application/json         |
| Cache-Control  | no-store (pada response) |

Method selain POST ditolak dengan HTTP 405 dan header `Allow: POST`.

## 14.2 Request Body

```json
{
  "email": "adminpengaduan@uinssc.ac.id",
  "password": "PasswordAdmin1!"
}
```

## 14.3 Parameter dan Aturan Validasi

| Field    | Tipe   | Wajib | Aturan                                                                                   |
| -------- | ------ | ----- | ---------------------------------------------------------------------------------------- |
| email    | string | Ya    | Spasi di awal dan akhir dibuang, tidak kosong, maksimal 254 karakter, format email valid |
| password | string | Ya    | Tidak kosong, maksimal 100 karakter, tidak mengandung karakter kontrol                   |

Aturan tambahan pada request:

- Body maksimal 4096 byte.
- Body harus berupa objek JSON. Array dan nilai tunggal ditolak.
- `email` dan `password` harus bertipe teks. Nilai bertipe lain (angka, array, objek) ditolak.
- Field yang tidak dikenal diabaikan.

## 14.4 Urutan Pemeriksaan

1. Method harus POST (405).
2. Ukuran body (413).
3. Format JSON dan bentuk objek (400).
4. Validasi `email` dan `password` (400).
5. Pencarian akun dan verifikasi password (401).
6. Role akun harus `admin` (403).
7. Pembuatan session (500 jika gagal).

Session hanya dibuat setelah seluruh pemeriksaan berhasil.

## 14.5 Response Berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Login admin berhasil",
  "data": {
    "id_user": 12,
    "nama": "Admin Pengaduan",
    "email": "adminpengaduan@uinssc.ac.id",
    "role": "admin"
  }
}
```

Setelah login berhasil:

- Server mengirim cookie session melalui header `Set-Cookie`, dan client harus menyimpannya.
- ID session diperbarui (`session_regenerate_id`).
- Data session lama dihapus. Jika client sebelumnya login sebagai pengguna biasa, session tersebut digantikan oleh session admin.
- Session menyimpan `id_user`, `nama`, `email`, dan `role` (`admin`), sesuai pola login pengguna.
- `password` tidak pernah dikembalikan.

Login yang gagal tidak membuat session yang valid dan tidak mengubah session yang sudah ada.

## 14.6 Response Error

```json
{
  "status": "error",
  "message": "Email atau password salah"
}
```

| HTTP | Message                                       | Kondisi                                                       |
| ---- | --------------------------------------------- | ------------------------------------------------------------- |
| 405  | Method tidak diizinkan                        | Method selain POST                                            |
| 413  | Data request terlalu besar                    | Body lebih dari 4096 byte                                     |
| 400  | Gagal membaca data request                    | Body request tidak dapat dibaca                               |
| 400  | Format JSON tidak valid                       | Body bukan JSON yang valid                                    |
| 400  | Data request tidak valid                      | Body bukan objek JSON                                         |
| 400  | Email dan password harus berupa teks          | `email` atau `password` bukan string                          |
| 400  | Email dan password harus diisi                | `email` atau `password` kosong, tidak dikirim, atau body `{}` |
| 400  | Email maksimal 254 karakter                   | Email lebih dari 254 karakter                                 |
| 400  | Format email tidak valid                      | Format email tidak sesuai                                     |
| 400  | Password maksimal 100 karakter                | Password lebih dari 100 karakter                              |
| 400  | Password mengandung karakter yang tidak valid | Password memuat karakter kontrol                              |
| 401  | Email atau password salah                     | Email tidak terdaftar atau password salah                     |
| 403  | Akun ini tidak memiliki akses admin           | Kredensial benar, tetapi role akun bukan `admin`              |
| 500  | Terjadi kesalahan pada server                 | Koneksi atau query database gagal                             |
| 500  | Gagal memulai session                         | Session gagal dimulai                                         |
| 500  | Gagal memperbarui session                     | ID session gagal diperbarui                                   |

Semua response error tidak memiliki field `data`.

Catatan:

- Email tidak terdaftar dan password salah menghasilkan pesan dan status yang sama (401), dan waktu prosesnya disamakan, sehingga email yang terdaftar tidak mudah diketahui.
- HTTP 403 hanya diberikan setelah email dan password terbukti benar. Dengan demikian response ini tidak membuka informasi tentang akun bagi pihak yang tidak memiliki kredensial.

## 14.7 Penggunaan Session Admin

- Endpoint privat memeriksa session melalui `AuthMiddleware` (berdasarkan `id_user`). Session admin dapat mengakses endpoint privat yang sama dengan pengguna biasa, misalnya `GET /dashboard.php`, dan `data.user.role` bernilai `admin`.
- `AuthMiddleware` hanya memeriksa session. Pemeriksaan role admin pada endpoint khusus admin dilakukan oleh `AdminMiddleware` (bab 15), yang juga memeriksa ulang role pada database.
- Logout admin memakai `POST /logout.php` yang sama dengan logout pengguna (bab 5).

## 14.8 Akun Admin

- Tidak ada endpoint registrasi admin. Registrasi (bab 3) selalu membuat akun dengan role `user`.
- Akun admin dibuat melalui SQL (`database/tambah_admin.sql`) dengan role `admin` dan password yang disimpan sebagai hash bcrypt dari `password_hash()`.
- Kolom `users.role` bertipe `enum('user','admin')`.

## 14.9 Catatan Keputusan dan Konfirmasi

| No  | Item                             | Keterangan                                                                                                                                                                |
| --- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Endpoint terpisah                | Login admin memakai `/login_admin.php`. Endpoint `/login.php` tidak diubah                                                                                                |
| 2   | Akun bukan admin                 | Dijawab HTTP 403 setelah password benar. Alternatifnya HTTP 401 dengan pesan umum yang sama dengan kredensial salah; perlu dikonfirmasi dengan FE                         |
| 3   | Batas password 100 karakter      | Mengikuti batas yang berlaku pada registrasi (bab 3)                                                                                                                      |
| 4   | `/login.php` tidak dibatasi role | Akun admin masih dapat login melalui `/login.php` dan memperoleh session dengan role `admin`. Belum diubah karena di luar cakupan card                                    |
| 5   | Pembatasan percobaan login       | Belum ada pembatasan jumlah percobaan (rate limiting atau penguncian akun). Disarankan sebagai card terpisah, karena memerlukan penyimpanan percobaan login pada database |


---

# 15. API Dashboard Admin

Dashboard Admin menyediakan ringkasan jumlah pengaduan berdasarkan status, daftar pengaduan sesuai status (tab) yang dipilih, dan pencarian pengaduan, sehingga admin dapat memantau dan menemukan pengaduan. Seluruh data diambil melalui satu endpoint, dan endpoint ini hanya membaca data.

## 15.1 Informasi Endpoint

| Atribut        | Nilai                                  |
| -------------- | -------------------------------------- |
| Method         | GET                                    |
| Endpoint       | `/dashboard_admin.php`                 |
| Authentication | Wajib login sebagai admin              |
| Response       | JSON, dengan `Cache-Control: no-store` |

Method selain GET ditolak dengan HTTP 405 dan header `Allow: GET`.

## 15.2 Hak Akses

- Request harus membawa session PHP yang valid dari login admin (bab 14). Tanpa session, backend membalas HTTP 401 `Silakan login terlebih dahulu`.
- Akun dengan session valid tetapi role bukan `admin` ditolak dengan HTTP 403 `Akun ini tidak memiliki akses admin`.
- Role diperiksa dari session dan **diperiksa ulang pada database** di setiap request. Admin yang role-nya diubah menjadi bukan admin kehilangan akses pada request berikutnya, tanpa menunggu session berakhir.
- Pemeriksaan akses dilakukan sebelum parameter diproses. Request tanpa hak akses tidak menerima informasi apa pun tentang data.

## 15.3 Request

```http
GET /dashboard_admin.php?status=dalam%20perbaikan&search=toilet&sort=terbaru&page=1&limit=10
Cookie: PHPSESSID=<session_id>
```

| Parameter | Tipe    | Wajib | Default         | Aturan                                                               |
| --------- | ------- | ----- | --------------- | -------------------------------------------------------------------- |
| `status`  | string  | Tidak | dalam perbaikan | `dalam perbaikan`, `selesai`, atau `ditolak` (tab yang dipilih)      |
| `search`  | string  | Tidak | kosong          | Maksimal 100 karakter. Mencari pada judul, lokasi, atau nama pelapor |
| `sort`    | string  | Tidak | terbaru         | `terbaru` (tanggal terbaru lebih dulu) atau `terlama`                |
| `page`    | integer | Tidak | 1               | Bilangan bulat 1 sampai 1.000.000                                    |
| `limit`   | integer | Tidak | 10              | Bilangan bulat 1 sampai 100                                          |

Aturan parameter:

- Tanpa `status`, daftar yang dikembalikan adalah tab **Dalam Perbaikan** (tab pertama pada tampilan).
- Penulisan `dalam_perbaikan` (garis bawah) diterima sebagai `dalam perbaikan`. Nilai `diproses` dan `diajukan` bukan status yang valid untuk daftar ini. Jumlah pengaduan `diajukan` tetap tampil pada `ringkasan`.
- Parameter bernilai kosong (misalnya `status=` atau `page=`) dianggap tidak dikirim.
- Nilai yang bukan teks (misalnya `status[]=selesai`) ditolak.
- Parameter yang tidak dikenal diabaikan.
- Berbeda dengan Dashboard (bab 6) dan Riwayat (bab 13) yang memakai nilai bawaan untuk parameter tidak valid, endpoint ini menolak parameter tidak valid dengan HTTP 400.
- Pencarian tidak membedakan huruf besar dan kecil, dan hanya dilakukan pada pengaduan dengan status yang diminta. Karakter `%` dan `_` dicari sebagai teks biasa, bukan sebagai wildcard.

## 15.4 Response Berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Data dashboard admin berhasil diambil",
  "data": {
    "user": {
      "id_user": 12,
      "nama": "Admin Pengaduan",
      "email": "adminpengaduan@uinssc.ac.id",
      "role": "admin"
    },
    "ringkasan": {
      "total_pengaduan": 8,
      "diajukan": 1,
      "dalam_perbaikan": 3,
      "selesai": 3,
      "ditolak": 1
    },
    "pengaduan": [
      {
        "id_pengaduan": 52,
        "judul": "Pintu Toilet Rusak",
        "lokasi": "Lantai 1",
        "status": "dalam perbaikan",
        "foto": "https://res.cloudinary.com/.../foto.jpg",
        "created_at": "2026-09-20 10:00:00",
        "nama_fasilitas": "Toilet",
        "nama_pelapor": "Budi"
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 10,
      "total_data": 3,
      "total_pages": 1
    }
  }
}
```

| Bagian                        | Keterangan                                                                                                 |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `user`                        | Profil admin yang login (`id_user`, `nama`, `email`, `role`)                                               |
| `ringkasan.total_pengaduan`   | integer, jumlah seluruh pengaduan                                                                          |
| `ringkasan.diajukan`          | integer, jumlah pengaduan berstatus `diajukan`                                                             |
| `ringkasan.dalam_perbaikan`   | integer, jumlah pengaduan berstatus `dalam perbaikan`                                                      |
| `ringkasan.selesai`           | integer, jumlah pengaduan berstatus `selesai`                                                              |
| `ringkasan.ditolak`           | integer, jumlah pengaduan berstatus `ditolak`                                                              |
| `pengaduan[].id_pengaduan`    | integer                                                                                                    |
| `pengaduan[].judul`, `lokasi` | string                                                                                                     |
| `pengaduan[].status`          | Selalu sama dengan status yang diminta                                                                     |
| `pengaduan[].foto`            | URL https (data baru) atau path relatif `uploads/...` (data lama)                                          |
| `pengaduan[].created_at`      | `YYYY-MM-DD HH:MM:SS`                                                                                      |
| `pengaduan[].nama_fasilitas`  | Nama fasilitas yang diadukan                                                                               |
| `pengaduan[].nama_pelapor`    | Nama pengguna yang membuat pengaduan. `id_user` pelapor tidak dikembalikan                                 |
| `pagination`                  | `current_page`, `per_page`, `total_data`, `total_pages`, dihitung setelah `status` dan `search` diterapkan |

Cara `ringkasan` dihitung:

- Dihitung dari seluruh pengaduan pada tabel `pengaduan` pada saat request (`COUNT` per status).
- **Tidak dipengaruhi** `status` tab, `search`, `page`, maupun `limit`.
- Status yang tidak memiliki pengaduan bernilai `0`. Jika belum ada pengaduan sama sekali, seluruh nilai `0`.
- `total_pengaduan` sama dengan jumlah keempat status.

Data kosong:

- Status tanpa pengaduan, pencarian tanpa hasil, atau halaman melebihi total dijawab HTTP 200 dengan `pengaduan` bernilai `[]`. Pada status atau pencarian tanpa hasil, `total_data` dan `total_pages` bernilai 0. `ringkasan` tetap berisi jumlah yang benar.
- Daftar tidak pernah memuat pengaduan berstatus lain.

Urutan: `terbaru` memakai `created_at` menurun lalu `id_pengaduan` menurun. `terlama` memakai `created_at` menaik lalu `id_pengaduan` menaik.

## 15.5 Aturan Bisnis

- Admin dapat melihat pengaduan dari seluruh pengguna, termasuk yang berstatus `ditolak`. Pengaduan `ditolak` tidak ditampilkan pada dashboard pengguna (bab 6).
- Untuk status yang sama, `pagination.total_data` tanpa pencarian selalu sama dengan angka pada `ringkasan`, karena keduanya membaca tabel `pengaduan` yang sama.
- Endpoint hanya menjalankan query `SELECT`. Tidak ada perubahan status maupun data pengaduan.
- Jika pengambilan data gagal, backend membalas HTTP 500 tanpa `data`. Backend tidak pernah mengirim data parsial seolah-olah berhasil.

## 15.6 Response Error

```json
{
  "status": "error",
  "message": "Status pengaduan tidak valid"
}
```

| HTTP | Message                                    | Kondisi                                                                      |
| ---- | ------------------------------------------ | ---------------------------------------------------------------------------- |
| 401  | Silakan login terlebih dahulu              | Tidak ada session yang valid                                                 |
| 403  | Akun ini tidak memiliki akses admin        | Session valid, tetapi role akun bukan `admin`                                |
| 405  | Method tidak diizinkan                     | Method selain GET. Header `Allow: GET`                                       |
| 400  | Status pengaduan tidak valid               | `status` bukan `dalam perbaikan`, `selesai`, atau `ditolak`, atau bukan teks |
| 400  | Parameter page tidak valid                 | `page` bukan bilangan bulat 1 sampai 1.000.000                               |
| 400  | Parameter limit tidak valid                | `limit` bukan bilangan bulat 1 sampai 100                                    |
| 400  | Parameter sort tidak valid                 | `sort` bukan `terbaru` atau `terlama`                                        |
| 400  | Kata kunci pencarian tidak valid           | `search` bukan teks                                                          |
| 400  | Kata kunci pencarian maksimal 100 karakter | `search` lebih dari 100 karakter                                             |
| 500  | Gagal memulai session                      | Session gagal dimulai                                                        |
| 500  | Terjadi kesalahan pada server              | Pemeriksaan role pada database gagal                                         |
| 500  | Gagal mengambil data dashboard admin       | Query ringkasan atau daftar gagal                                            |

Semua response error tidak memiliki field `data`.

## 15.7 Catatan Keputusan dan Konfirmasi

| No  | Item                             | Keterangan                                                                                                                                                                                |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Satu endpoint                    | Ringkasan, daftar per status, dan pencarian diambil melalui `/dashboard_admin.php`, sama seperti pola `/dashboard.php`. Setiap pergantian tab memuat ulang ringkasan dan daftar sekaligus |
| 2   | Tab bawaan                       | Tanpa `status`, tab Dalam Perbaikan dipakai, sesuai tab pertama pada tampilan                                                                                                             |
| 3   | Status `diajukan` bukan tab      | Sesuai card dan tampilan, daftar hanya untuk Dalam Perbaikan, Selesai, dan Ditolak. Pengaduan diajukan ditangani menu Verifikasi Pengaduan (bab 16)                             |
| 4   | Kriteria pencarian               | Judul, lokasi, dan nama pelapor, dalam status yang diminta. **Perlu disepakati dengan FE**, sesuai ketergantungan pada card                                                               |
| 5   | Validasi parameter ketat         | Parameter tidak valid dijawab 400, tidak diganti nilai bawaan seperti pada Dashboard dan Riwayat, supaya kesalahan frontend cepat terlihat. Perlu dikonfirmasi dengan FE                  |
| 6   | `limit` bawaan 10                | Lebih besar daripada Dashboard (5) karena tampilan admin berbentuk tabel                                                                                                                  |
| 7   | `nama_pelapor`                   | Admin perlu mengetahui pelapor, sehingga nama pelapor ditampilkan. Mockup saat ini belum menampilkannya                                                                                   |
| 8   | Role diperiksa ulang ke database | Menambah satu query ringan per request, sebagai imbalan perubahan role langsung berlaku                                                                                                   |
| 9   | Detail pengaduan untuk admin     | Tombol panah pada daftar belum dicakup card ini. `GET /detail_pengaduan.php` dapat dibuka oleh pengguna yang login, termasuk untuk pengaduan ditolak milik pengguna lain (lihat 13.9)     |
| 10  | Nilai status                     | Memakai `dalam perbaikan` sebagai nilai resmi, sesuai keputusan pada bab 13                                                                                                               |


---

# 16. API Verifikasi Pengaduan

Verifikasi Pengaduan digunakan admin untuk melihat pengaduan yang baru diajukan, lalu menerima atau menolaknya. Penerimaan mengubah status pengaduan menjadi `dalam perbaikan`, sedangkan penolakan mengubah status menjadi `ditolak`. Setiap keputusan wajib disertai tanggapan (penerimaan) atau alasan (penolakan), dan tersimpan sebagai riwayat perubahan status lengkap dengan identitas admin dan waktunya.

## 16.1 Informasi Endpoint

| Atribut        | Nilai                                                      |
| -------------- | ---------------------------------------------------------- |
| Endpoint       | `/verifikasi_pengaduan.php`                                |
| Method         | `GET` (daftar pengaduan diajukan), `POST` (proses keputusan) |
| Authentication | Wajib login sebagai admin                                  |
| Content-Type   | `application/json` (hanya untuk POST)                      |
| Response       | JSON, dengan `Cache-Control: no-store`                     |

Method selain GET dan POST ditolak dengan HTTP 405 dan header `Allow: GET, POST`.

Kartu tugas menyebut endpoint penerimaan dan penolakan secara terpisah. Pada implementasi, keduanya digabung pada satu `POST` dengan field `keputusan` (`terima` atau `tolak`), sehingga aturan validasi, transaksi, dan format response dipakai bersama (lihat 16.10 nomor 1).

## 16.2 Hak Akses

- Request harus membawa session PHP yang valid dari login admin (bab 14). Tanpa session, backend membalas HTTP 401 `Silakan login terlebih dahulu`.
- Akun dengan session valid tetapi role bukan `admin` ditolak dengan HTTP 403 `Akun ini tidak memiliki akses admin`.
- Role diperiksa dari session dan **diperiksa ulang pada database** di setiap request (`AdminMiddleware`, sama seperti bab 15).
- Pemeriksaan method dan hak akses dilakukan sebelum parameter atau body dibaca. Request tanpa hak akses tidak menerima informasi apa pun tentang data.
- Identitas admin pada riwayat verifikasi **selalu diambil dari session dan database**. Field `id_admin` atau `diverifikasi_oleh` pada body request diabaikan.

## 16.3 GET: Daftar Pengaduan Diajukan

### Request

```http
GET /verifikasi_pengaduan.php?search=toilet&sort=terbaru&page=1&limit=10
Cookie: PHPSESSID=<session_id>
```

| Parameter | Tipe    | Wajib | Default | Aturan                                                               |
| --------- | ------- | ----- | ------- | -------------------------------------------------------------------- |
| `search`  | string  | Tidak | kosong  | Maksimal 100 karakter. Mencari pada judul, lokasi, atau nama pelapor |
| `sort`    | string  | Tidak | terbaru | `terbaru` (tanggal terbaru lebih dulu) atau `terlama`                |
| `page`    | integer | Tidak | 1       | Bilangan bulat 1 sampai 1.000.000                                    |
| `limit`   | integer | Tidak | 10      | Bilangan bulat 1 sampai 100                                          |

Aturan parameter sama dengan Dashboard Admin (subbab 15.3):

- Parameter bernilai kosong (misalnya `page=`) dianggap tidak dikirim.
- Nilai yang bukan teks (misalnya `search[]=toilet`) ditolak dengan HTTP 400.
- Parameter yang tidak dikenal diabaikan.
- Parameter tidak valid ditolak dengan HTTP 400, tidak diganti nilai bawaan.
- Pencarian tidak membedakan huruf besar dan kecil. Karakter `%` dan `_` dicari sebagai teks biasa, bukan sebagai wildcard.
- Tidak ada parameter `status`. Daftar ini selalu hanya memuat pengaduan berstatus `diajukan`.

### Response berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Daftar pengaduan diajukan berhasil diambil",
  "data": {
    "pengaduan": [
      {
        "id_pengaduan": 52,
        "judul": "Pintu Toilet Rusak",
        "lokasi": "Lantai 1",
        "deskripsi": "Pintu toilet tidak dapat dikunci dari dalam.",
        "status": "diajukan",
        "foto": "https://res.cloudinary.com/.../foto.jpg",
        "created_at": "2026-11-20 10:00:00",
        "nama_fasilitas": "Toilet",
        "nama_pelapor": "Budi"
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 10,
      "total_data": 1,
      "total_pages": 1
    }
  }
}
```

| Bagian                       | Keterangan                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| `pengaduan[].id_pengaduan`   | integer                                                                                 |
| `pengaduan[].judul`, `lokasi`, `deskripsi` | string                                                                    |
| `pengaduan[].status`         | Selalu `diajukan`                                                                       |
| `pengaduan[].foto`           | URL https (data baru) atau path relatif `uploads/...` (data lama)                       |
| `pengaduan[].created_at`     | `YYYY-MM-DD HH:MM:SS`                                                                   |
| `pengaduan[].nama_fasilitas` | Nama fasilitas yang diadukan                                                            |
| `pengaduan[].nama_pelapor`   | Nama pengguna yang membuat pengaduan. `id_user` pelapor tidak dikembalikan              |
| `pagination`                 | `current_page`, `per_page`, `total_data`, `total_pages`, dihitung setelah `search` diterapkan |

Data kosong:

- Tidak ada pengaduan diajukan, pencarian tanpa hasil, atau halaman melebihi total dijawab HTTP 200 dengan `pengaduan` bernilai `[]`. Pada daftar atau pencarian tanpa hasil, `total_data` dan `total_pages` bernilai 0.

Urutan: `terbaru` memakai `created_at` menurun lalu `id_pengaduan` menurun. `terlama` memakai `created_at` menaik lalu `id_pengaduan` menaik.

## 16.4 POST: Memproses Penerimaan atau Penolakan

### Request

```http
POST /verifikasi_pengaduan.php
Content-Type: application/json
Cookie: PHPSESSID=<session_id>
```

Penerimaan:

```json
{
  "id_pengaduan": 52,
  "keputusan": "terima",
  "keterangan": "Pengaduan diterima dan akan ditindaklanjuti oleh tim sarana dan prasarana."
}
```

Penolakan:

```json
{
  "id_pengaduan": 52,
  "keputusan": "tolak",
  "keterangan": "Pengaduan ditolak karena laporan tidak sesuai dengan kondisi fasilitas di lokasi."
}
```

| Field          | Tipe            | Wajib | Aturan                                                                                           |
| -------------- | --------------- | ----- | ------------------------------------------------------------------------------------------------ |
| `id_pengaduan` | integer/string  | Ya    | Bilangan bulat minimal 1. String angka (misalnya `"52"`) diterima                                |
| `keputusan`    | string          | Ya    | `terima` atau `tolak`. Huruf besar dan spasi di tepi diabaikan                                   |
| `keterangan`   | string          | Ya    | Tanggapan (jika `terima`) atau alasan penolakan (jika `tolak`). 5 sampai 1000 karakter           |

Aturan `keterangan`:

- Spasi di awal dan akhir dibuang sebelum divalidasi dan disimpan.
- Teks kosong atau hanya berisi spasi dianggap tidak diisi.
- Karakter kontrol (selain tab dan baris baru) ditolak.
- Panjang dihitung dalam karakter (UTF-8), bukan byte.
- Isi disimpan apa adanya dan tidak dibersihkan dari HTML di backend; frontend harus menampilkannya sebagai teks.
- Pesan error memakai label **Tanggapan** untuk `terima` dan **Alasan penolakan** untuk `tolak`.

Pembatasan request:

- `Content-Type` harus `application/json`.
- Ukuran body maksimal 8192 byte.
- Body harus berupa objek JSON, bukan array.
- Field lain pada body (misalnya `status`, `id_admin`) diabaikan. Status baru ditentukan oleh `keputusan`:

| `keputusan` | Status baru       | Label `keterangan` |
| ----------- | ----------------- | ------------------ |
| `terima`    | `dalam perbaikan` | Tanggapan          |
| `tolak`     | `ditolak`         | Alasan penolakan   |

### Urutan pemeriksaan

1. Method, session, dan role admin (405, 401, 403).
2. `Content-Type`, ukuran, dan format JSON (415, 413, 400).
3. `id_pengaduan`, `keputusan`, lalu `keterangan` (400).
4. Pengaduan tersedia (404) dan masih berstatus `diajukan` (409), diperiksa di dalam transaksi.

Karena validasi isi request dilakukan sebelum pengaduan dicari, request dengan `keterangan` kosong terhadap ID yang tidak ada dijawab 400, bukan 404.

### Proses penyimpanan

Seluruh perubahan dijalankan dalam **satu transaksi database**:

1. Baris pengaduan dikunci (`SELECT ... FOR UPDATE`) agar dua admin yang memproses pengaduan yang sama bergantian.
2. Status diperiksa. Jika pengaduan tidak ada, transaksi dibatalkan (404). Jika status bukan `diajukan`, transaksi dibatalkan (409).
3. Status pengaduan diubah dengan `UPDATE ... WHERE status = 'diajukan'`.
4. Satu baris riwayat ditambahkan pada tabel `penanganan` berisi `id_pengaduan`, `id_admin`, `status` baru, `keterangan`, dan `created_at`.
5. Transaksi di-commit. Jika langkah mana pun gagal, seluruh perubahan dibatalkan sehingga status pengaduan dan riwayat tidak pernah berbeda.

### Response berhasil

HTTP Status: `200 OK`

Penerimaan:

```json
{
  "status": "success",
  "message": "Pengaduan berhasil diterima",
  "data": {
    "id_pengaduan": 52,
    "status": "dalam perbaikan",
    "status_sebelumnya": "diajukan",
    "penanganan": {
      "id_penanganan": 31,
      "status": "dalam perbaikan",
      "keterangan": "Pengaduan diterima dan akan ditindaklanjuti oleh tim sarana dan prasarana.",
      "created_at": "2026-11-25 09:30:00"
    },
    "diverifikasi_oleh": {
      "id_user": 12,
      "nama": "Admin Pengaduan"
    }
  }
}
```

Penolakan memiliki struktur yang sama dengan `message` `Pengaduan berhasil ditolak`, `status` `ditolak`, dan `penanganan.status` `ditolak`.

| Bagian                         | Keterangan                                                               |
| ------------------------------ | ------------------------------------------------------------------------ |
| `id_pengaduan`                 | integer, ID pengaduan yang diverifikasi                                  |
| `status`                       | Status baru pengaduan                                                    |
| `status_sebelumnya`            | Selalu `diajukan`                                                        |
| `penanganan.id_penanganan`     | integer, ID baris riwayat yang baru tersimpan                            |
| `penanganan.status`            | Sama dengan `status`                                                     |
| `penanganan.keterangan`        | Tanggapan atau alasan penolakan, setelah spasi tepi dibuang              |
| `penanganan.created_at`        | Waktu perubahan status, `YYYY-MM-DD HH:MM:SS`, dibaca dari database      |
| `diverifikasi_oleh.id_user`    | integer, ID admin dari session                                           |
| `diverifikasi_oleh.nama`       | Nama admin dari database                                                 |

## 16.5 Penyimpanan Riwayat dan Perubahan Database

Riwayat perubahan status memakai tabel `penanganan` yang sudah ada dan dibaca oleh Detail Pengaduan dan Riwayat. Tidak ada tabel baru. Perubahan database untuk fitur ini (`database/migrasi_verifikasi_pengaduan.sql`, dijalankan satu kali):

| Perubahan                         | Keterangan                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Kolom baru `penanganan.id_admin`  | `INT UNSIGNED NULL`, foreign key ke `users.id_user` (`ON DELETE SET NULL`). Menyimpan admin yang memverifikasi |
| `penanganan.foto` boleh `NULL`    | Penerimaan dan penolakan tidak menyertakan foto                                                              |

Isi baris `penanganan` hasil verifikasi:

| Kolom          | Nilai                                                       |
| -------------- | ----------------------------------------------------------- |
| `id_pengaduan` | Pengaduan yang diverifikasi                                 |
| `id_admin`     | ID admin dari session                                       |
| `status`       | `dalam perbaikan` atau `ditolak`                            |
| `foto`         | `NULL`                                                      |
| `keterangan`   | Tanggapan atau alasan penolakan                             |
| `created_at`   | Waktu perubahan status (bawaan database, `CURRENT_TIMESTAMP`) |

Data `penanganan` yang dibuat sebelum migrasi memiliki `id_admin` bernilai `NULL`.

## 16.6 Response Error

```json
{
  "status": "error",
  "message": "Tanggapan wajib diisi"
}
```

### Berlaku untuk GET dan POST

| HTTP | Message                                | Kondisi                                         |
| ---- | -------------------------------------- | ----------------------------------------------- |
| 405  | Method tidak diizinkan                 | Method selain GET dan POST. Header `Allow: GET, POST` |
| 401  | Silakan login terlebih dahulu          | Tidak ada session yang valid                    |
| 403  | Akun ini tidak memiliki akses admin    | Session valid, tetapi role akun bukan `admin`   |
| 500  | Gagal memulai session                  | Session gagal dimulai                           |
| 500  | Terjadi kesalahan pada server          | Pemeriksaan role pada database gagal            |

### GET

| HTTP | Message                                    | Kondisi                                     |
| ---- | ------------------------------------------ | ------------------------------------------- |
| 400  | Parameter page tidak valid                 | `page` bukan bilangan bulat 1 sampai 1.000.000 |
| 400  | Parameter limit tidak valid                | `limit` bukan bilangan bulat 1 sampai 100   |
| 400  | Parameter sort tidak valid                 | `sort` bukan `terbaru` atau `terlama`       |
| 400  | Kata kunci pencarian tidak valid           | `search` bukan teks                         |
| 400  | Kata kunci pencarian maksimal 100 karakter | `search` lebih dari 100 karakter            |
| 500  | Gagal mengambil daftar pengaduan diajukan  | Query hitungan atau daftar gagal            |

### POST

| HTTP | Message                                                             | Kondisi                                                               |
| ---- | ------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 415  | Content-Type harus application/json                                 | `Content-Type` bukan `application/json`                               |
| 400  | Gagal membaca data request                                          | Body tidak dapat dibaca                                               |
| 413  | Data request terlalu besar                                          | Body lebih dari 8192 byte                                             |
| 400  | Format JSON tidak valid                                             | Body bukan JSON yang valid                                            |
| 400  | Data request tidak valid                                            | Body bukan objek JSON (misalnya array)                                |
| 400  | ID pengaduan wajib diisi                                            | `id_pengaduan` tidak dikirim atau kosong                              |
| 400  | ID pengaduan tidak valid                                            | `id_pengaduan` bukan bilangan bulat minimal 1, atau bukan angka/teks  |
| 400  | Keputusan verifikasi wajib diisi                                    | `keputusan` tidak dikirim atau kosong                                 |
| 400  | Keputusan verifikasi tidak valid                                    | `keputusan` bukan `terima` atau `tolak`, atau bukan teks              |
| 400  | Tanggapan wajib diisi / Alasan penolakan wajib diisi                | `keterangan` tidak dikirim, kosong, atau hanya spasi                  |
| 400  | Tanggapan tidak valid / Alasan penolakan tidak valid                | `keterangan` bukan teks                                               |
| 400  | Tanggapan mengandung karakter yang tidak valid / Alasan penolakan mengandung karakter yang tidak valid | `keterangan` memuat karakter kontrol |
| 400  | Tanggapan minimal 5 karakter / Alasan penolakan minimal 5 karakter  | `keterangan` kurang dari 5 karakter                                   |
| 400  | Tanggapan maksimal 1000 karakter / Alasan penolakan maksimal 1000 karakter | `keterangan` lebih dari 1000 karakter                          |
| 404  | Pengaduan tidak ditemukan                                           | Tidak ada pengaduan dengan `id_pengaduan` tersebut                    |
| 409  | Pengaduan tidak dapat diverifikasi karena statusnya bukan diajukan  | Pengaduan sudah diverifikasi atau berstatus selain `diajukan`         |
| 500  | Gagal memproses verifikasi pengaduan                                | Transaksi gagal. Tidak ada perubahan yang tersimpan                   |

Semua response error tidak memiliki field `data`. Pada setiap response error, status pengaduan dan riwayat penanganan tidak berubah.

## 16.7 Aturan Bisnis

- Hanya pengaduan berstatus `diajukan` yang dapat diverifikasi. Pengaduan berstatus `dalam perbaikan`, `selesai`, atau `ditolak` dijawab 409.
- Keputusan bersifat final pada endpoint ini. Pengaduan yang sudah diterima tidak dapat ditolak, dan sebaliknya, melalui request berikutnya.
- Dua admin yang memproses pengaduan yang sama secara bersamaan: request pertama berhasil, request kedua menerima 409 (karena baris dikunci dan status diperiksa ulang).
- Tanggapan atau alasan wajib untuk kedua keputusan.
- Satu request berhasil menambahkan tepat satu baris `penanganan`.
- Request gagal tidak mengubah `pengaduan.status` maupun menambah baris `penanganan`.
- Endpoint tidak mengubah judul, lokasi, deskripsi, foto, vote, atau komentar pengaduan.

## 16.8 Hubungan dengan Endpoint Lain

| Endpoint                         | Dampak verifikasi                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `GET /dashboard_admin.php`       | `ringkasan.diajukan` berkurang satu. `ringkasan.dalam_perbaikan` atau `ringkasan.ditolak` bertambah satu. Total tetap     |
| `GET /dashboard.php`             | Pengaduan `dalam perbaikan` tampil pada dashboard pengguna. Pengaduan `ditolak` tidak tampil (bab 6)                      |
| `GET /detail_pengaduan.php`      | `pengaduan.status` berubah. `penanganan[]` memuat catatan verifikasi (`status`, `keterangan`, `created_at`, `foto` null)  |
| `GET /detail_pengaduan_admin.php` | `pengaduan.status` berubah. Detail admin tidak memuat `penanganan` (bab 17)                                                |
| `GET /riwayat.php`               | Pelapor melihat status baru dan `penanganan_terakhir` (tanggapan atau alasan penolakan) pada pengaduannya                 |
| `GET /verifikasi_pengaduan.php`  | Pengaduan yang sudah diverifikasi tidak lagi muncul pada daftar                                                           |

`id_admin` disimpan pada database tetapi **tidak** dikembalikan oleh Detail Pengaduan maupun Riwayat, sehingga identitas admin tidak terlihat oleh pengguna biasa. Pengaduan `dalam perbaikan` dan `ditolak` hasil verifikasi dapat dilihat admin pada Dashboard Admin (bab 15).

## 16.9 Pemetaan Skenario Kartu US-13C-BE

| No | Skenario kartu                                         | Perilaku API                                                                                               |
| -- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 1  | Mengambil daftar pengaduan yang perlu diverifikasi     | `GET /verifikasi_pengaduan.php` mengembalikan pengaduan berstatus `diajukan` (16.3)                         |
| 2  | Memproses penerimaan pengaduan                         | `POST` dengan `keputusan` `terima`: status menjadi `dalam perbaikan`, tanggapan, admin, dan riwayat tersimpan (16.4) |
| 3  | Memproses penolakan pengaduan                          | `POST` dengan `keputusan` `tolak`: status menjadi `ditolak`, alasan, admin, dan riwayat tersimpan (16.4)    |
| 4  | Tanggapan atau alasan penolakan kosong                 | HTTP 400 `Tanggapan wajib diisi` atau `Alasan penolakan wajib diisi`. Status tidak berubah                  |
| 5  | Pengaduan tidak ditemukan atau status tidak sesuai     | HTTP 404 `Pengaduan tidak ditemukan` atau HTTP 409 `Pengaduan tidak dapat diverifikasi karena statusnya bukan diajukan`. Data tidak berubah |

## 16.10 Catatan Keputusan dan Konfirmasi

| No  | Item                                | Keterangan                                                                                                                                                                  |
| --- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Satu endpoint untuk dua keputusan   | Kartu menyebut endpoint penerimaan dan penolakan. Implementasi memakai satu `POST` dengan `keputusan`, mengikuti pola endpoint lain yang menggabungkan GET dan POST. **Perlu disepakati dengan FE** |
| 2   | Satu field `keterangan`             | Tanggapan dan alasan penolakan memakai field yang sama, sesuai kolom `penanganan.keterangan`. Label pada pesan error berbeda menurut keputusan                              |
| 3   | Panjang `keterangan`                | Minimal 5 dan maksimal 1000 karakter. **Perlu dikonfirmasi dengan FE dan tim**                                                                                              |
| 4   | Status dan admin dari server        | Status baru ditentukan oleh `keputusan` dan admin oleh session. Field `status` dan `id_admin` dari client diabaikan                                                         |
| 5   | HTTP 409 untuk status tidak sesuai  | Dibedakan dari 404 supaya FE dapat menampilkan pesan bahwa pengaduan sudah diproses (misalnya oleh admin lain) lalu memuat ulang daftar                                     |
| 6   | Perubahan database                  | Kolom `penanganan.id_admin` ditambahkan dan `penanganan.foto` dipastikan boleh `NULL` melalui `database/migrasi_verifikasi_pengaduan.sql`. **Wajib dijalankan sebelum endpoint dipakai**. Perlu diinformasikan kepada tim database |
| 7   | Identitas admin tidak ditampilkan   | `id_admin` hanya tersimpan. Detail Pengaduan dan Riwayat belum menampilkannya. Jika FE membutuhkan nama admin pada riwayat, kontrak bab 7 dan 13 perlu diperluas             |
| 8   | Isi `penanganan.foto`               | `NULL` untuk verifikasi. Foto penanganan dipakai oleh fitur penyelesaian pengaduan (di luar card ini)                                                                       |
| 9   | Daftar tidak menyertakan pengaduan lain | Admin yang ingin melihat pengaduan `dalam perbaikan`, `selesai`, atau `ditolak` memakai Dashboard Admin (bab 15)                                                        |
| 10  | Nilai status                        | Memakai `dalam perbaikan` sebagai nilai resmi, sesuai keputusan pada bab 13                                                                                                 |

---

# 17. API Detail Pengaduan Admin

Detail Pengaduan Admin digunakan admin untuk melihat satu pengaduan secara lengkap dari Dashboard Admin (bab 15): data utama pengaduan, jumlah upvote dan downvote, serta seluruh komentar pengguna. Endpoint ini **hanya membaca data**. Admin tidak dapat memberi vote atau menulis komentar.

## 17.1 Informasi Endpoint

| Atribut        | Nilai                                    |
| -------------- | ---------------------------------------- |
| Endpoint       | `/detail_pengaduan_admin.php`            |
| Method         | `GET`                                    |
| Authentication | Wajib login sebagai admin                |
| Response       | JSON, dengan `Cache-Control: no-store`   |

Method selain GET ditolak dengan HTTP 405 dan header `Allow: GET`.

Endpoint ini terpisah dari `/detail_pengaduan.php` (bab 7) yang dipakai pengguna. Perbandingannya ada pada subbab 17.9.

## 17.2 Hak Akses

- Request harus membawa session PHP yang valid dari login admin (bab 14). Tanpa session, backend membalas HTTP 401 `Silakan login terlebih dahulu`.
- Akun dengan session valid tetapi role bukan `admin` ditolak dengan HTTP 403 `Akun ini tidak memiliki akses admin`.
- Role diperiksa dari session dan diperiksa ulang pada database di setiap request (`AdminMiddleware`, sama seperti bab 15 dan 16).
- Pemeriksaan method dan hak akses dilakukan sebelum parameter dibaca.

Admin tidak dapat berinteraksi dengan pengaduan:

| Aksi oleh admin                | Endpoint                 | Hasil                                                      |
| ------------------------------ | ------------------------ | ---------------------------------------------------------- |
| Memberi, mengubah, atau membatalkan vote | `POST /vote.php`         | HTTP 403 `Akun ini tidak memiliki akses pengguna`          |
| Mengirim komentar              | `POST /komentar.php`     | HTTP 403 `Akun ini tidak memiliki akses pengguna`          |
| Melihat daftar komentar saja   | `GET /komentar.php`      | Diizinkan (admin dan pengguna boleh melihat)               |

Penolakan terjadi di backend sebelum data diproses, sehingga tombol vote dan kolom komentar pada halaman admin sebaiknya juga tidak ditampilkan oleh frontend.

## 17.3 Query Parameters

| Parameter      | Tipe    | Wajib | Aturan                                                  |
| -------------- | ------- | ----- | ------------------------------------------------------- |
| `id_pengaduan` | integer | Ya    | ID pengaduan, bilangan bulat minimal 1, dikirim sebagai satu nilai |

- Parameter yang tidak dikirim atau bernilai kosong (`id_pengaduan=`) dijawab HTTP 400 `ID pengaduan wajib diisi`.
- Nilai yang bukan bilangan bulat minimal 1 (misalnya `abc`, `0`, `-3`, `1.5`) dijawab HTTP 400 `ID pengaduan tidak valid`.
- Nilai yang dikirim berulang atau berbentuk array (misalnya `id_pengaduan[]=1`) dijawab HTTP 400 `ID pengaduan tidak valid`.
- Parameter lain diabaikan.

## 17.4 Contoh Request

```http
GET /detail_pengaduan_admin.php?id_pengaduan=8
Cookie: PHPSESSID=<session_id>
```

## 17.5 Response Berhasil

HTTP Status: `200 OK`

```json
{
  "status": "success",
  "message": "Detail pengaduan berhasil diambil",
  "data": {
    "pengaduan": {
      "id_pengaduan": 8,
      "judul": "Komputer Lab A Tidak Menyala",
      "nama_fasilitas": "Komputer Lab A",
      "lokasi": "Lab Komputer A",
      "deskripsi": "Komputer tidak dapat dinyalakan ketika digunakan.",
      "foto": "https://res.cloudinary.com/<cloud_name>/image/upload/<path>/contoh.webp",
      "status": "diajukan",
      "created_at": "2026-11-02 11:55:57"
    },
    "vote": {
      "upvote": 3,
      "downvote": 1
    },
    "total_komentar": 2,
    "komentar": [
      {
        "id_komentar": 14,
        "nama": "Budi",
        "isi_komentar": "Sudah tiga hari komputer ini tidak bisa dipakai.",
        "created_at": "2026-11-03 08:10:00"
      },
      {
        "id_komentar": 15,
        "nama": "Siti",
        "isi_komentar": "Mohon segera ditangani.",
        "created_at": "2026-11-03 09:45:12"
      }
    ]
  }
}
```

Nilai ID, isi data, URL foto, dan waktu pada contoh merupakan ilustrasi.

### Struktur data

| Bagian           | Field                                                                                            | Keterangan                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `pengaduan`      | `id_pengaduan`, `judul`, `nama_fasilitas`, `lokasi`, `deskripsi`, `foto`, `status`, `created_at` | Data utama pengaduan, sama dengan `pengaduan` pada bab 7            |
| `vote`           | `upvote`, `downvote`                                                                             | Jumlah vote seluruh pengguna                                        |
| `total_komentar` | integer                                                                                          | Jumlah komentar, selalu sama dengan panjang array `komentar`        |
| `komentar`       | `id_komentar`, `nama`, `isi_komentar`, `created_at`                                              | Seluruh komentar beserta nama pengirim                              |

Rincian:

- `pengaduan.status` berisi `diajukan`, `dalam perbaikan`, `selesai`, atau `ditolak`. Admin dapat membuka pengaduan berstatus apa pun.
- `pengaduan.foto` berupa URL https Cloudinary (data baru) atau path relatif `uploads/...` (data lama).
- `pengaduan.nama_fasilitas` bernilai `null` hanya jika fasilitas pengaduan tidak ditemukan pada database.
- `vote.upvote` dan `vote.downvote` bertipe integer dan dihitung dari seluruh pengguna. Tidak ada `pilihan_user` karena admin tidak memberi vote.
- `komentar` diurutkan dari yang paling awal (`created_at` menaik, lalu `id_komentar` menaik), sama seperti bab 12. Seluruh komentar dikembalikan tanpa pagination.
- `komentar[].nama` adalah nama akun pengirim (mahasiswa atau pegawai). Backend tidak membedakan jenis akun pengguna, sehingga tidak ada field `role`. `id_user` pengirim tidak dikembalikan.
- `isi_komentar` disimpan apa adanya dan tidak dibersihkan dari HTML di backend. Frontend harus menampilkannya sebagai teks.

### Kondisi data kosong

Pengaduan yang belum memiliki vote dan komentar tetap dijawab HTTP 200:

```json
{
  "status": "success",
  "message": "Detail pengaduan berhasil diambil",
  "data": {
    "pengaduan": { "...": "..." },
    "vote": { "upvote": 0, "downvote": 0 },
    "total_komentar": 0,
    "komentar": []
  }
}
```

Frontend menampilkan keadaan "belum ada komentar" berdasarkan `total_komentar` bernilai 0 atau `komentar` kosong, bukan berdasarkan error.

## 17.6 Response Error

```json
{
  "status": "error",
  "message": "Pengaduan tidak ditemukan"
}
```

| HTTP | Message                                  | Kondisi                                                  |
| ---- | ---------------------------------------- | -------------------------------------------------------- |
| 405  | Method tidak diizinkan                   | Method selain GET. Header `Allow: GET`                   |
| 401  | Silakan login terlebih dahulu            | Tidak ada session yang valid                             |
| 403  | Akun ini tidak memiliki akses admin      | Session valid, tetapi role akun bukan `admin`            |
| 400  | ID pengaduan wajib diisi                 | `id_pengaduan` tidak dikirim atau kosong                 |
| 400  | ID pengaduan tidak valid                 | `id_pengaduan` bukan bilangan bulat minimal 1, atau bukan satu nilai teks |
| 404  | Pengaduan tidak ditemukan                | Tidak ada pengaduan dengan ID tersebut                   |
| 500  | Gagal memulai session                    | Session gagal dimulai                                    |
| 500  | Terjadi kesalahan pada server            | Pemeriksaan role pada database gagal                     |
| 500  | Gagal mengambil detail pengaduan         | Query data utama pengaduan gagal                         |
| 500  | Gagal mengambil jumlah vote pengaduan    | Query jumlah vote gagal                                  |
| 500  | Gagal mengambil daftar komentar pengaduan | Query daftar komentar gagal                             |

Response error tidak memiliki field `data`. Jika salah satu query gagal, backend tidak mengirim data sebagian; seluruh response berupa error.

## 17.7 Urutan Pemeriksaan

1. Method (405).
2. Session dan role admin (401, 403).
3. `id_pengaduan` (400).
4. Data utama pengaduan (404 jika tidak ada).
5. Jumlah vote.
6. Daftar komentar.
7. Response berhasil dikirim hanya setelah semua query berhasil.

## 17.8 Hubungan dengan Endpoint Lain

| Endpoint                          | Hubungan                                                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `GET /dashboard_admin.php`        | Sumber `id_pengaduan` yang dibuka admin dari daftar pengaduan                                                                |
| `POST /verifikasi_pengaduan.php`  | Setelah diterima atau ditolak, `pengaduan.status` pada detail ikut berubah                                                   |
| `POST /vote.php`                  | Vote pengguna menambah atau mengubah `vote.upvote` dan `vote.downvote`. Admin ditolak (403)                                  |
| `POST /komentar.php`              | Komentar pengguna menambah `komentar` dan `total_komentar`. Admin ditolak (403)                                              |
| `GET /komentar.php`               | Mengambil ulang daftar komentar dengan format sama. Dapat dipakai admin untuk memuat komentar baru tanpa memuat ulang detail |

## 17.9 Perbandingan dengan Detail Pengaduan Pengguna (Bab 7)

| Aspek                  | `/detail_pengaduan.php` (bab 7)                  | `/detail_pengaduan_admin.php` (bab 17)                     |
| ---------------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| Pengguna               | Semua akun yang login                            | Hanya admin                                                |
| `pengaduan`            | Ada                                              | Ada, struktur sama                                         |
| `penanganan`           | Ada (riwayat penanganan)                         | Tidak ada                                                  |
| `vote`                 | `upvote`, `downvote`, `pilihan_user`             | `upvote`, `downvote`                                       |
| `komentar`             | Ada                                              | Ada, sama                                                  |
| `total_komentar`       | Tidak ada                                        | Ada                                                        |
| Interaksi              | Pengguna dapat vote dan komentar                 | Hanya baca. Admin ditolak oleh `vote.php` dan POST `komentar.php` |

## 17.10 Pemetaan Kartu Detail Pengaduan Admin

| Item kartu                                                | Perilaku API                                                                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Endpoint detail pengaduan admin                           | `GET /detail_pengaduan_admin.php` (17.1)                                                 |
| Hanya dapat diakses admin yang memiliki sesi login valid  | 401 tanpa session, 403 untuk akun non-admin (17.2)                                       |
| Data detail sesuai ID                                     | `data.pengaduan` berdasarkan `id_pengaduan` (17.5)                                       |
| Jumlah upvote, downvote, dan komentar dihitung benar      | `data.vote` dan `data.total_komentar` (17.5)                                             |
| Daftar komentar mahasiswa dan pegawai beserta pengirim    | `data.komentar[]` dengan `nama` dan `isi_komentar` (17.5)                                |
| Format JSON konsisten                                     | `status`, `message`, `data` sesuai bab 2                                                 |
| Data tidak ditemukan                                      | HTTP 404 `Pengaduan tidak ditemukan` (17.6)                                              |
| Belum ada komentar                                        | HTTP 200 dengan `total_komentar` 0 dan `komentar` kosong (17.5)                          |
| Admin tidak dapat vote dan komentar                       | HTTP 403 pada `vote.php` dan POST `komentar.php` (17.2)                                  |

## 17.11 Catatan Keputusan dan Konfirmasi

| No | Item                                  | Keterangan                                                                                                                                                                                  |
| -- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1  | Endpoint terpisah dari bab 7          | Admin tidak memerlukan `pilihan_user`, dan hak akses dibatasi pada admin. **Perlu disepakati dengan FE**                                                                                     |
| 2  | Tanpa riwayat penanganan              | Detail admin tidak memuat `penanganan` (tanggapan atau alasan penolakan hasil verifikasi, bab 16). Jika admin perlu melihatnya pada halaman detail, field `penanganan` dapat ditambahkan. **Perlu dikonfirmasi** |
| 3  | Tanpa nama pelapor                    | `nama` pelapor pengaduan tidak ditampilkan pada `pengaduan`. Nama hanya muncul pada `komentar`. Dashboard Admin (bab 15) menampilkan `nama_pelapor` pada daftar                                |
| 4  | Komentar tanpa pagination             | Seluruh komentar dikembalikan sekaligus. Jika jumlah komentar menjadi besar, pagination perlu dipertimbangkan                                                                               |
| 5  | Mahasiswa dan pegawai tidak dibedakan | Keduanya adalah role `user`. Hanya `nama` pengirim yang dikembalikan                                                                                                                        |
| 6  | `detail_pengaduan.php` tetap dapat dibuka admin | Endpoint bab 7 hanya memeriksa session. Frontend admin sebaiknya memakai `detail_pengaduan_admin.php`                                                                             |

---

# 18. Keamanan API

Ketentuan keamanan:

1. Endpoint privat menggunakan session authentication.
2. Session menggunakan cookie.
3. Cookie session menggunakan HttpOnly.
4. Cookie session menggunakan SameSite=Lax.
5. Session menggunakan strict mode.
6. Password tidak dikembalikan pada response.
7. Validasi dilakukan pada sisi backend.
8. File upload dibatasi berdasarkan ukuran dan format.
9. File gambar diperiksa sebelum disimpan.
10. Error response tidak boleh membocorkan informasi sensitif.
11. Riwayat pengaduan dan detail riwayat dibatasi berdasarkan `id_user` pada session. Parameter `id_user` dari client diabaikan, dan pengaduan milik pengguna lain dijawab 404.
12. Query database menggunakan prepared statements.
13. Identitas pengguna pada endpoint Vote diambil dari session dan bukan dari request client.
14. Endpoint Vote hanya menerima `upvote` dan `downvote` sebagai jenis vote.
15. Proses vote menggunakan transaksi database dan penguncian data pengaduan untuk menjaga konsistensi.
16. `vote.pilihan_user` pada Detail Pengaduan dihitung dari `id_user` session dan tidak menampilkan vote pengguna lain.
17. Identitas penulis komentar diambil dari session. Field `id_user` dari request client diabaikan dan `id_user` tidak dikembalikan pada response komentar.
18. Isi komentar disimpan apa adanya dan tidak dibersihkan dari HTML di backend; frontend harus menampilkannya sebagai teks.
19. Login admin hanya berhasil jika email dan password benar dan role akun adalah `admin`. Session tidak dibuat jika salah satu pemeriksaan gagal.
20. Email tidak terdaftar dan password salah pada login admin menghasilkan response yang sama, dan waktu prosesnya disamakan.
21. Session lama diganti saat login admin berhasil (ID session diperbarui dan data session sebelumnya dihapus).
22. Request login admin dibatasi ukurannya (4096 byte), harus berupa objek JSON, dan tipe data setiap field diperiksa sebelum diproses.
23. Response login admin memakai `Cache-Control: no-store`.
24. Endpoint dashboard admin hanya dapat diakses oleh akun ber-role `admin`. Role diperiksa dari session dan diperiksa ulang pada database di setiap request.
25. Request tanpa hak akses dijawab 401 atau 403 sebelum parameter diproses, tanpa informasi tentang data.
26. Endpoint dashboard admin hanya membaca data. Urutan data berasal dari daftar nilai tetap, dan pencarian memakai prepared statement dengan karakter khusus LIKE yang di-escape.
27. Response dashboard admin memakai `Cache-Control: no-store`.
28. Endpoint verifikasi pengaduan hanya dapat diakses oleh akun ber-role `admin`. Role diperiksa dari session dan diperiksa ulang pada database di setiap request, sebelum parameter atau body diproses.
29. Identitas admin pada riwayat verifikasi diambil dari session. Field `id_admin` dan `status` dari request client diabaikan.
30. Status baru ditentukan dari daftar tetap (`terima` menjadi `dalam perbaikan`, `tolak` menjadi `ditolak`), bukan dari input client.
31. Request POST verifikasi dibatasi ukurannya (8192 byte), harus `application/json`, harus berupa objek JSON, dan tipe setiap field diperiksa sebelum diproses.
32. Perubahan status dan penambahan riwayat dijalankan dalam satu transaksi database dengan penguncian baris pengaduan (`FOR UPDATE`) dan pemeriksaan ulang status, sehingga verifikasi ganda atau bersamaan tidak menghasilkan riwayat ganda.
33. Request verifikasi yang gagal (400, 404, 409, 500) tidak mengubah data pengaduan maupun menambah riwayat.
34. Pencarian pada daftar verifikasi memakai prepared statement dengan karakter khusus LIKE yang di-escape. Urutan data berasal dari daftar nilai tetap.
35. Response verifikasi memakai `Cache-Control: no-store`. `id_admin` tidak dikembalikan oleh endpoint pengguna.
36. Endpoint detail pengaduan admin hanya dapat diakses oleh akun ber-role `admin`. Role diperiksa dari session dan diperiksa ulang pada database di setiap request, sebelum parameter diproses.
37. Admin tidak dapat memberi vote dan mengirim komentar. `vote.php` dan POST `komentar.php` memakai `UserMiddleware` yang menolak role selain `user` dengan HTTP 403.
38. Detail pengaduan admin tidak mengembalikan `id_user` pengirim komentar, `pilihan_user`, maupun data pribadi pengguna lain selain `nama` pengirim komentar.
39. Seluruh query detail pengaduan admin memakai prepared statements. Response dikirim hanya jika semua query berhasil, sehingga tidak ada data parsial pada kegagalan.
40. Response detail pengaduan admin memakai `Cache-Control: no-store`.

---

# 19. Skenario Pengujian API

## 19.1 Registrasi

| No  | Skenario                          | Hasil yang Diharapkan |
| --- | --------------------------------- | --------------------- |
| 1   | Registrasi data valid             | Registrasi berhasil   |
| 2   | Nama kosong                       | Request ditolak       |
| 3   | Email kosong                      | Request ditolak       |
| 4   | Format email tidak valid          | Request ditolak       |
| 5   | Password kurang dari 8 karakter   | Request ditolak       |
| 6   | Password tidak memenuhi ketentuan | Request ditolak       |
| 7   | Konfirmasi password berbeda       | Request ditolak       |
| 8   | Email sudah terdaftar             | HTTP 409              |

## 19.2 Login

| No  | Skenario                 | Hasil yang Diharapkan |
| --- | ------------------------ | --------------------- |
| 1   | Email dan password valid | Login berhasil        |
| 2   | Password salah           | HTTP 401              |
| 3   | Email tidak terdaftar    | HTTP 401              |
| 4   | Email kosong             | Request ditolak       |
| 5   | Password kosong          | Request ditolak       |

## 19.3 Logout

| No  | Skenario                    | Hasil yang Diharapkan |
| --- | --------------------------- | --------------------- |
| 1   | Logout dengan session aktif | Logout berhasil       |
| 2   | Logout tanpa session        | HTTP 401              |
| 3   | Session tidak valid         | HTTP 401              |

## 19.4 Dashboard

| No  | Skenario                            | Hasil yang Diharapkan           |
| --- | ----------------------------------- | ------------------------------- |
| 1   | Mengambil dashboard default         | Data berhasil ditampilkan       |
| 2   | Mengambil halaman kedua             | Data halaman kedua ditampilkan  |
| 3   | Mengambil halaman di luar data      | Response mengikuti implementasi |
| 4   | Search berdasarkan judul            | Data sesuai pencarian           |
| 5   | Search berdasarkan lokasi           | Data sesuai pencarian           |
| 6   | Filter status valid                 | Data sesuai status              |
| 7   | Filter status tidak valid           | HTTP 400                        |
| 8   | Request tanpa login                 | HTTP 401                        |
| 9   | Pengaduan berstatus ditolak         | Tidak tampil pada dashboard     |
| 10  | Filter status ditolak               | HTTP 400                        |
| 11  | Filter status dalam perbaikan       | Hanya pengaduan dalam perbaikan |
| 12  | Filter status diproses (nilai lama) | HTTP 400                        |

## 19.5 Detail Pengaduan

| No  | Skenario                                    | Hasil yang Diharapkan                                                                            |
| --- | ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 1   | Request dengan ID pengaduan valid dan login | HTTP 200, detail sesuai ID                                                                       |
| 2   | Request tanpa login                         | HTTP 401                                                                                         |
| 3   | ID pengaduan tidak valid                    | HTTP 400                                                                                         |
| 4   | ID pengaduan tidak ditemukan                | HTTP 404                                                                                         |
| 5   | Query detail gagal                          | HTTP 500                                                                                         |
| 6   | Pengaduan yang belum di-vote pengguna       | HTTP 200, `vote.pilihan_user` = `null`                                                           |
| 7   | Pengaduan yang sudah di-vote pengguna       | HTTP 200, `vote.pilihan_user` = `upvote` atau `downvote` sesuai vote aktif (lihat V07 pada 19.8) |
| 8   | Struktur `vote`                             | Berisi tepat `upvote`, `downvote`, `pilihan_user`                                                |

## 19.6 Daftar Fasilitas

| No  | Skenario                     | Hasil yang Diharapkan        |
| --- | ---------------------------- | ---------------------------- |
| 1   | Request dengan session aktif | Daftar fasilitas ditampilkan |
| 2   | Request tanpa login          | HTTP 401                     |

## 19.7 Membuat Pengaduan

| No  | Skenario                                                                                    | Hasil yang Diharapkan                                                                  |
| --- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | Data valid dan foto valid                                                                   | HTTP 201, pengaduan berhasil dibuat                                                    |
| 2   | Judul kosong                                                                                | HTTP 400                                                                               |
| 3   | Lokasi kosong                                                                               | HTTP 400                                                                               |
| 4   | Deskripsi kosong                                                                            | HTTP 400                                                                               |
| 5   | Foto tidak dikirim                                                                          | HTTP 400                                                                               |
| 6   | Format foto tidak valid                                                                     | HTTP 400                                                                               |
| 7   | Foto melebihi batas ukuran (10 MB)                                                          | HTTP 413 atau HTTP 400                                                                 |
| 8   | ID fasilitas tidak valid                                                                    | HTTP 400                                                                               |
| 8a  | Foto portrait dalam batas ukuran (contoh 1200 x 1600)                                       | HTTP 201, foto diterima                                                                |
| 8b  | Foto dimensi melebihi batas (lebar atau tinggi di atas 6000, contoh 6001 x 1 atau 1 x 6001) | HTTP 400, `Dimensi foto terlalu besar. Maksimal 6000 x 6000 piksel dan 20 megapiksel.` |
| 8c  | Foto portrait melebihi 20 megapiksel dengan kedua sisi di bawah 6000 (contoh 4001 x 5001)   | HTTP 400, pesan sama dengan 8b                                                         |
| 9   | Request tanpa login                                                                         | HTTP 401                                                                               |
| 10  | Request kedua dari user yang sama ketika request pertama masih diproses                     | HTTP 409                                                                               |
| 11  | Request baru dari user yang sama setelah proses sebelumnya selesai                          | HTTP 201                                                                               |
| 12  | Request bersamaan dari user berbeda                                                         | Dapat diproses secara bersamaan                                                        |
| 13  | Terjadi kegagalan saat memeriksa lock                                                       | HTTP 500                                                                               |
| 14  | Request bersamaan ditolak                                                                   | Tidak ada data pengaduan baru dari request yang ditolak                                |

## 19.8 Vote

Pengujian dilakukan dengan Postman pada collection Sprint 5, folder **07 Vote**, menggunakan satu session (cookie jar) yang sama dari langkah 1 sampai 12. Request ke `/vote.php` memakai body **x-www-form-urlencoded** (bukan raw JSON). Folder dijalankan berurutan (Collection Runner).

### Prasyarat

- Backend dan database berjalan, `base_url` mengarah ke `http://localhost:8000/backend/api`.
- Akun uji tersedia. Variabel `active_email` dan `active_password` diisi otomatis oleh collection dari `login_email` / `login_password` pada environment, atau dari akun hasil request registrasi `REG-01`.
- Variabel environment `fixture_vote_id` **harus diisi manual** dengan ID pengaduan uji yang ada di database (lihat subbab 11.15 nomor 4). Pada dokumen ini ID tersebut disebut `<fixture_vote_id>`.
- Pengaduan uji tidak boleh sudah memiliki vote dari akun uji. Jika ada sisa vote dari pengujian sebelumnya, hasil langkah 2 sampai 8 berbeda (lihat Pembersihan data vote).

### Daftar langkah

Nomor pada nama request Postman (`07.` sampai `11.`) **bukan** nomor langkah. Nomor langkah mengikuti urutan eksekusi di folder.

| No  | Nama request di Postman                          | Method | Endpoint                | Hasil yang diharapkan            |
| --- | ------------------------------------------------ | ------ | ----------------------- | -------------------------------- |
| 1   | `01. Login User Vote`                            | POST   | `/login.php`            | Login berhasil                   |
| 2   | `V01. Upvote pertama`                            | POST   | `/vote.php`             | Vote ditambahkan (`added`)       |
| 3   | `V02. Upvote kedua, menghapus vote`              | POST   | `/vote.php`             | Vote dibatalkan (`removed`)      |
| 4   | `V03. Downvote pertama`                          | POST   | `/vote.php`             | Vote ditambahkan (`added`)       |
| 5   | `V04. Downvote kedua, menghapus vote`            | POST   | `/vote.php`             | Vote dibatalkan (`removed`)      |
| 6   | `V05. Upvote pertama lagi`                       | POST   | `/vote.php`             | Vote ditambahkan (`added`)       |
| 7   | `V06. Ganti upvote menjadi downvote`             | POST   | `/vote.php`             | Vote diubah (`changed`)          |
| 8   | `V07. Detail pengaduan menampilkan pilihan vote` | GET    | `/detail_pengaduan.php` | `vote.pilihan_user` = `downvote` |
| 9   | `07. ID Pengaduan Tidak Valid`                   | POST   | `/vote.php`             | HTTP 400                         |
| 10  | `08. Pengaduan Tidak Ditemukan`                  | POST   | `/vote.php`             | HTTP 404                         |
| 11  | `09. Tipe Vote Tidak Valid`                      | POST   | `/vote.php`             | HTTP 400                         |
| 12  | `LOG-01 - Logout berhasil`                       | POST   | `/logout.php`           | Logout berhasil                  |
| 13  | `10. Vote Tanpa Login`                           | POST   | `/vote.php`             | HTTP 401                         |
| 14  | `11. Method Tidak Diizinkan`                     | GET    | `/vote.php`             | HTTP 405                         |
| 15  | `LGN-01 - Login berhasil`                        | POST   | `/login.php`            | Login berhasil                   |

Ketentuan urutan:

- Logout (langkah 12) dilakukan sebelum pengujian Vote Tanpa Login (langkah 13). Logout menghapus cookie session dari cookie jar Postman sehingga langkah 13 terkirim tanpa session.
- Pengujian GET (langkah 14) dilakukan setelah pengujian tanpa login (langkah 13).
- Login kembali (langkah 15) dilakukan setelah pengujian GET. Langkah 15 memakai request `LGN-01` yang sama dengan folder 02 Login.
- Langkah 2 sampai 8 saling bergantung karena hasil tiap langkah bergantung pada vote aktif dari langkah sebelumnya. Langkah tidak boleh dilewati atau diacak. Langkah 8 hanya membaca data dan harus dijalankan tepat setelah langkah 7.
- Pembersihan data vote dilakukan setelah seluruh skenario selesai, melalui database secara manual. Tidak ada endpoint reset, dan query SQL tidak dijalankan melalui Postman.
- Setelah langkah 2 sampai 7, bandingkan `data.vote.upvote` dan `data.vote.downvote` pada response dengan jumlah vote di database, lalu bandingkan juga dengan Detail Pengaduan atau Dashboard.

### Hasil yang diharapkan per langkah

Jumlah vote pada response mencakup vote seluruh pengguna. Notasi `u0` dan `d0` menyatakan jumlah upvote dan downvote awal pada pengaduan uji (sebelum akun uji memberi vote). Contoh response Postman memakai `u0 = 1` dan `d0 = 1`.

| No  | HTTP | Message                           | `aksi`    | `pilihan_user` | `upvote` | `downvote` | Catatan                                       |
| --- | ---- | --------------------------------- | --------- | -------------- | -------- | ---------- | --------------------------------------------- |
| 1   | 200  | Login berhasil                    | -         | -              | -        | -          | Cookie session dikirim                        |
| 2   | 200  | Vote berhasil disimpan            | `added`   | `upvote`       | u0 + 1   | d0         |                                               |
| 3   | 200  | Vote berhasil dibatalkan          | `removed` | `null`         | u0       | d0         |                                               |
| 4   | 200  | Vote berhasil disimpan            | `added`   | `downvote`     | u0       | d0 + 1     |                                               |
| 5   | 200  | Vote berhasil dibatalkan          | `removed` | `null`         | u0       | d0         |                                               |
| 6   | 200  | Vote berhasil disimpan            | `added`   | `upvote`       | u0 + 1   | d0         |                                               |
| 7   | 200  | Vote berhasil diubah              | `changed` | `downvote`     | u0       | d0 + 1     |                                               |
| 8   | 200  | Detail pengaduan berhasil diambil | -         | `downvote`     | u0       | d0 + 1     | Dibaca dari `data.vote` pada Detail Pengaduan |
| 9   | 400  | ID pengaduan tidak valid          | -         | -              | -        | -          | Tidak ada `data`                              |
| 10  | 404  | Pengaduan tidak ditemukan         | -         | -              | -        | -          | Tidak ada `data`                              |
| 11  | 400  | Jenis vote tidak valid            | -         | -              | -        | -          | Tidak ada `data`                              |
| 12  | 200  | Logout berhasil                   | -         | -              | -        | -          | `data` = `null`, cookie dihapus               |
| 13  | 401  | Silakan login terlebih dahulu     | -         | -              | -        | -          | Tidak ada `data`                              |
| 14  | 405  | Method tidak diizinkan            | -         | -              | -        | -          | Header `Allow: POST`                          |
| 15  | 200  | Login berhasil                    | -         | -              | -        | -          | Cookie session baru dikirim                   |

Langkah 9 sampai 11 tidak mengubah data vote. Langkah 14 mengirim GET sehingga ditolak pada pemeriksaan method sebelum autentikasi.

### Contoh request per skenario

Pada contoh berikut `<fixture_vote_id>` diambil dari variabel environment `fixture_vote_id`. Cookie session dikelola otomatis oleh cookie jar Postman.

**Langkah 1 dan 15. Login**

```http
POST /login.php
Content-Type: application/json
```

```json
{
  "email": "{{active_email}}",
  "password": "{{active_password}}"
}
```

**Langkah 2, 3, dan 6. Upvote (`V01`, `V02`, `V05`)**

```http
POST /vote.php
Content-Type: application/x-www-form-urlencoded
Cookie: PHPSESSID=<session_id>
```

Body (x-www-form-urlencoded):

```text
id_pengaduan=<fixture_vote_id>
tipe_vote=upvote
```

**Langkah 4 dan 5. Downvote (`V03`, `V04`)**

```text
id_pengaduan=<fixture_vote_id>
tipe_vote=downvote
```

Header sama dengan langkah 2.

**Langkah 7. Ganti upvote menjadi downvote (`V06`)**

```text
id_pengaduan=<fixture_vote_id>
tipe_vote=downvote
```

Body sama dengan langkah 4 dan 5. Aksi menjadi `changed` karena vote aktif sebelumnya (langkah 6) adalah upvote.

**Langkah 8. Detail pengaduan menampilkan pilihan vote (`V07`)**

```http
GET /detail_pengaduan.php?id_pengaduan=<fixture_vote_id>
Cookie: PHPSESSID=<session_id>
```

Tidak memerlukan body. Bagian `data.vote` pada response:

```json
{
  "upvote": 1,
  "downvote": 2,
  "pilihan_user": "downvote"
}
```

Nilai `pilihan_user` harus sama dengan vote aktif setelah langkah 7. Angka pada contoh mengasumsikan `u0 = 1` dan `d0 = 1`.

**Langkah 9. ID Pengaduan Tidak Valid (`07`)**

```text
id_pengaduan=abc
tipe_vote=upvote
```

**Langkah 10. Pengaduan Tidak Ditemukan (`08`)**

```text
id_pengaduan=99999
tipe_vote=upvote
```

ID `99999` diasumsikan tidak ada di database uji. Jika ID tersebut ada, ganti dengan ID lain yang tidak ada.

**Langkah 11. Tipe Vote Tidak Valid (`09`)**

```text
id_pengaduan=<fixture_vote_id>
tipe_vote=up
```

Nilai `up` bukan `upvote` atau `downvote`, sehingga ditolak. Nilai `remove` juga ditolak (subbab 11.5).

**Langkah 12. Logout (`LOG-01`)**

```http
POST /logout.php
Cookie: PHPSESSID=<session_id>
```

Tidak memerlukan body.

**Langkah 13. Vote Tanpa Login (`10`)**

```http
POST /vote.php
Content-Type: application/x-www-form-urlencoded
```

Body (x-www-form-urlencoded):

```text
id_pengaduan=<fixture_vote_id>
tipe_vote=upvote
```

Request dikirim tanpa cookie session karena cookie dihapus pada langkah 12.

**Langkah 14. Method Tidak Diizinkan (`11`)**

```http
GET /vote.php
```

Request Postman menyertakan body form yang sama seperti langkah 13, tetapi body tidak berpengaruh karena method ditolak lebih dahulu. Tidak memerlukan session.

### Pembersihan data vote

Setelah langkah 7, vote akun uji pada pengaduan uji masih aktif sebagai downvote. Karena menjalankan seluruh collection mendaftarkan akun uji baru pada setiap run (email `uji.<angka>@example.com`), setiap run meninggalkan satu vote baru dari akun yang berbeda. Hapus vote tersebut secara manual melalui database (misalnya phpMyAdmin atau MySQL client), bukan melalui Postman. Periksa dahulu baris yang akan dihapus, lalu hapus (sesuaikan ID pengaduan dengan `fixture_vote_id`):

```sql
SELECT v.id_vote, v.id_user, u.email, v.tipe_vote
FROM vote v JOIN users u ON u.id_user = v.id_user
WHERE v.id_pengaduan = <fixture_vote_id> AND u.email LIKE 'uji.%@example.com';

DELETE v FROM vote v JOIN users u ON u.id_user = v.id_user
WHERE v.id_pengaduan = <fixture_vote_id> AND u.email LIKE 'uji.%@example.com';
```

Jika `login_email` pada environment diisi dengan akun tetap, hapus vote akun tersebut saja dengan `DELETE FROM vote WHERE id_pengaduan = <fixture_vote_id> AND id_user = <id_user_penguji>;`.

Jika tidak dibersihkan, menjalankan ulang folder dengan akun yang sama menghasilkan `changed` pada langkah 2 (vote aktif sebelumnya adalah downvote), sehingga pengujian gagal. Test `DTL-03` di folder 05 juga gagal karena jumlah downvote di database lebih besar dari `fixture_downvote`.

## 19.9 Komentar

Pengujian dilakukan dengan Postman pada folder **08 Komentar**, setelah folder 04 Pengaduan pada Collection Runner penuh. Folder ini memakai pengaduan baru dari `created_pengaduan_id` (dibuat oleh `PGD-03`) sehingga tidak mengubah jumlah komentar pada pengaduan fixture (`fixture_komentar_id`) yang dibandingkan oleh test Detail Pengaduan. Komentar tidak dapat dihapus melalui API, jadi setiap run menambah komentar pada pengaduan uji. Jumlah komentar pada test dihitung relatif terhadap jumlah awal (`komentar_total_awal`, disimpan oleh `KMT-02`), sehingga folder dapat dijalankan ulang tanpa pembersihan. Hasil kosong (`[]`) hanya terjadi pada pengaduan yang belum pernah dikomentari, yaitu pada run penuh setelah folder 04.

| No  | Skenario                                             | Hasil yang diharapkan                                                                                                                      |
| --- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Login                                                | HTTP 200                                                                                                                                   |
| 2   | Daftar komentar pengaduan uji (jumlah awal disimpan) | HTTP 200, `total_komentar` sama dengan jumlah elemen; pengaduan yang belum pernah dikomentari menghasilkan 0 dan `[]`                      |
| 3   | Simpan komentar valid                                | HTTP 201, `komentar` berisi `id_komentar`, `nama`, `isi_komentar`, `created_at`, `total_komentar` = jumlah awal + 1, tanpa field `id_user` |
| 4   | Daftar komentar setelah menyimpan                    | HTTP 200, `total_komentar` = jumlah awal + 1, elemen terakhir (komentar terbaru) sama dengan yang disimpan                                 |
| 5   | Detail Pengaduan memuat komentar yang sama           | HTTP 200, `data.komentar` memuat `id_komentar` yang sama dan jumlahnya = jumlah awal + 1                                                   |
| 6   | Simpan komentar dengan `id_user` palsu pada body     | HTTP 201, `nama` penulis tetap nama akun login, `total_komentar` = jumlah awal + 2                                                         |
| 7   | Komentar kosong                                      | HTTP 400, `Komentar wajib diisi`                                                                                                           |
| 8   | Komentar hanya berisi spasi                          | HTTP 400, `Komentar wajib diisi`                                                                                                           |
| 9   | Komentar lebih dari 1000 karakter                    | HTTP 400, `Komentar maksimal 1000 karakter`                                                                                                |
| 10  | Field `isi_komentar` tidak dikirim                   | HTTP 400, `Komentar wajib diisi`                                                                                                           |
| 11  | ID pengaduan tidak valid (POST)                      | HTTP 400, `ID pengaduan tidak valid`                                                                                                       |
| 12  | Pengaduan tidak ditemukan (POST)                     | HTTP 404, `Pengaduan tidak ditemukan`                                                                                                      |
| 13  | ID pengaduan tidak valid (GET)                       | HTTP 400, `ID pengaduan tidak valid`                                                                                                       |
| 14  | Pengaduan tidak ditemukan (GET)                      | HTTP 404, `Pengaduan tidak ditemukan`                                                                                                      |
| 15  | Komentar yang ditolak tidak tersimpan                | HTTP 200, `total_komentar` tetap jumlah awal + 2                                                                                           |
| 16  | Logout                                               | HTTP 200                                                                                                                                   |
| 17  | Simpan komentar tanpa login                          | HTTP 401, `Silakan login terlebih dahulu`                                                                                                  |
| 18  | Daftar komentar tanpa login                          | HTTP 401, `Silakan login terlebih dahulu`                                                                                                  |
| 19  | Method tidak diizinkan (PUT)                         | HTTP 405, header `Allow: GET, POST`                                                                                                        |
| 20  | Login kembali                                        | HTTP 200                                                                                                                                   |
| 21  | Komentar dari request tanpa login tidak tersimpan    | HTTP 200, `total_komentar` tetap jumlah awal + 2                                                                                           |

Skenario kegagalan database (HTTP 500) tidak dapat dipicu melalui Postman dan hanya diverifikasi dari kode.

## 19.10 Riwayat

Pengujian dilakukan dengan Postman pada folder **09 Riwayat**, setelah folder 04 Pengaduan pada Collection Runner penuh.

| No  | Skenario                                                  | Hasil yang diharapkan                                                                          |
| --- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Daftar riwayat pengguna yang login                        | HTTP 200, memuat pengaduan milik sendiri, tidak memuat pengaduan pengguna lain, urutan terbaru |
| 2   | Statistik                                                 | Jumlah per status sama dengan isi daftar, total sama dengan `pagination.total_data`            |
| 3   | Detail riwayat pengaduan milik sendiri                    | HTTP 200, struktur sama dengan Detail Pengaduan, tanpa `id_user`                               |
| 4   | Detail riwayat dibandingkan dengan Detail Pengaduan       | Data identik                                                                                   |
| 5   | Detail riwayat pengaduan milik pengguna lain              | HTTP 404 `Pengaduan tidak ditemukan`                                                           |
| 6   | Detail Pengaduan untuk pengaduan pengguna lain            | HTTP 200 (pembeda dengan riwayat)                                                              |
| 7   | Parameter `id_user` palsu                                 | Diabaikan, hasil sama dengan tanpa parameter                                                   |
| 8   | Pagination `limit=1` dan halaman melebihi total           | Satu item, `total_pages` sesuai; halaman berlebih menghasilkan `[]`                            |
| 9   | Filter status `diajukan`, `dalam perbaikan`, `ditolak`    | Item sesuai status, jumlah sama dengan statistik; pengaduan ditolak tampil                     |
| 10  | Filter status tidak valid, termasuk nilai lama `diproses` | HTTP 400 `Status pengaduan tidak valid`                                                        |
| 11  | Pencarian judul atau lokasi                               | Semua item cocok dengan kata kunci                                                             |
| 12  | Detail ID tidak valid dan tidak ditemukan                 | HTTP 400 dan HTTP 404                                                                          |
| 13  | Method POST                                               | HTTP 405, header `Allow: GET`                                                                  |
| 14  | Akun baru tanpa pengaduan                                 | HTTP 200, `pengaduan` = `[]`, statistik 0, `total_pages` 0                                     |
| 15  | Daftar dan detail tanpa login                             | HTTP 401, tanpa data                                                                           |

Kegagalan database (HTTP 500) tidak dapat dipicu melalui Postman dan hanya diverifikasi dari kode. Status pengaduan yang berubah diverifikasi dengan membandingkan status pada daftar riwayat dan Detail Pengaduan, yang keduanya membaca database saat request.

## 19.11 Login Admin

Pengujian dilakukan dengan Postman pada folder **10 Login Admin**. Variabel environment `admin_email` dan `admin_password` harus berisi akun admin dari `database/tambah_admin.sql`.

| No  | Skenario                                                | Hasil yang diharapkan                                                                    |
| --- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | Login admin dengan kredensial valid                     | HTTP 200, `role` = `admin`, tanpa `password`, cookie session dikirim, ID session berubah |
| 2   | Session admin mengakses endpoint terautentikasi         | HTTP 200, `data.user.role` = `admin`, identitas sama dengan akun yang login              |
| 3   | Logout, lalu akses endpoint terautentikasi              | Logout berhasil, kemudian HTTP 401                                                       |
| 4   | Email tidak terdaftar                                   | HTTP 401 `Email atau password salah`                                                     |
| 5   | Password salah                                          | HTTP 401, pesan sama dengan email tidak terdaftar                                        |
| 6   | Akun pengguna biasa dengan kredensial benar             | HTTP 403 `Akun ini tidak memiliki akses admin`                                           |
| 7   | Akses endpoint terautentikasi setelah login gagal       | HTTP 401 (tidak ada session valid)                                                       |
| 8   | Email kosong atau password kosong                       | HTTP 400 `Email dan password harus diisi`                                                |
| 9   | Body objek kosong `{}`                                  | HTTP 400 `Email dan password harus diisi`                                                |
| 10  | Format email tidak valid                                | HTTP 400 `Format email tidak valid`                                                      |
| 11  | Email lebih dari 254 karakter                           | HTTP 400 `Email maksimal 254 karakter`                                                   |
| 12  | Password lebih dari 100 karakter                        | HTTP 400 `Password maksimal 100 karakter`                                                |
| 13  | Password bertipe array                                  | HTTP 400 `Email dan password harus berupa teks`                                          |
| 14  | JSON tidak valid                                        | HTTP 400 `Format JSON tidak valid`                                                       |
| 15  | Body berupa array JSON                                  | HTTP 400 `Data request tidak valid`                                                      |
| 16  | Body lebih dari 4096 byte                               | HTTP 413 `Data request terlalu besar`                                                    |
| 17  | Method GET                                              | HTTP 405, header `Allow: POST`                                                           |
| 18  | Akses endpoint terautentikasi setelah seluruh kegagalan | HTTP 401                                                                                 |
| 19  | Login kembali sebagai akun uji utama                    | HTTP 200 (mengembalikan session untuk folder berikutnya)                                 |

Kegagalan database atau jaringan (HTTP 500 `Terjadi kesalahan pada server`) tidak dapat dipicu melalui Postman dan hanya diverifikasi dari kode.

## 19.12 Dashboard Admin

Pengujian dilakukan dengan Postman pada folder **11 Dashboard Admin**. Variabel environment `admin_email` dan `admin_password` harus berisi akun admin dari `database/tambah_admin.sql`.

| No  | Skenario                                                          | Hasil yang diharapkan                                                                         |
| --- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1   | Mengambil data dashboard (ringkasan jumlah pengaduan)             | HTTP 200, empat status dan `total_pengaduan` bertipe integer, total sama dengan jumlah status |
| 2   | Ringkasan ketika salah satu status tidak memiliki pengaduan       | Nilai `0` untuk status tersebut (seluruh nilai `0` jika tabel kosong)                         |
| 3   | Tanpa parameter `status`                                          | Daftar tab Dalam Perbaikan, 10 data per halaman                                               |
| 4   | Daftar pengaduan Dalam Perbaikan                                  | Semua item berstatus `dalam perbaikan`, `total_data` sama dengan ringkasan                    |
| 5   | Daftar pengaduan Selesai                                          | Semua item berstatus `selesai`                                                                |
| 6   | Daftar pengaduan Ditolak                                          | Semua item berstatus `ditolak` (admin dapat melihat pengaduan ditolak)                        |
| 7   | Status `dalam_perbaikan` (garis bawah)                            | Hasil sama dengan `dalam perbaikan`                                                           |
| 8   | Pencarian pada tab yang dipilih                                   | Semua item cocok dengan kata kunci dan berstatus sesuai tab                                   |
| 9   | Pencarian dengan status tab lain                                  | Hanya pengaduan berstatus tab tersebut yang muncul                                            |
| 10  | Pencarian tidak ditemukan                                         | HTTP 200, `pengaduan` = `[]`, `total_data` 0, `total_pages` 0, ringkasan tetap                |
| 11  | Urutan `terlama`                                                  | Tanggal menaik                                                                                |
| 12  | Pagination `limit=1` dan halaman melebihi total                   | Satu item dengan `total_pages` sesuai; halaman berlebih menghasilkan `[]`                     |
| 13  | `status` kosong                                                   | Dianggap tidak dikirim (tab Dalam Perbaikan)                                                  |
| 14  | `status` `diajukan`, `diproses`, tidak dikenal, atau berupa array | HTTP 400 `Status pengaduan tidak valid`                                                       |
| 15  | `page` nol atau bukan angka                                       | HTTP 400 `Parameter page tidak valid`                                                         |
| 16  | `limit` nol atau lebih dari 100                                   | HTTP 400 `Parameter limit tidak valid`                                                        |
| 17  | `sort` tidak valid                                                | HTTP 400 `Parameter sort tidak valid`                                                         |
| 18  | Kata kunci lebih dari 100 karakter                                | HTTP 400 `Kata kunci pencarian maksimal 100 karakter`                                         |
| 19  | Ringkasan setelah seluruh pembacaan                               | Sama dengan ringkasan awal (endpoint hanya membaca)                                           |
| 20  | Dashboard pengguna dibandingkan dengan ringkasan admin            | `total_data` dashboard pengguna = total pengaduan dikurangi yang ditolak                      |
| 21  | Method POST                                                       | HTTP 405, header `Allow: GET`                                                                 |
| 22  | Permintaan tanpa login                                            | HTTP 401 `Silakan login terlebih dahulu`                                                      |
| 23  | Permintaan oleh akun pengguna biasa                               | HTTP 403 `Akun ini tidak memiliki akses admin`                                                |

Kegagalan database (HTTP 500) tidak dapat dipicu melalui Postman dan hanya diverifikasi dari kode.

---

## 19.13 Verifikasi Pengaduan

Pengujian dilakukan dengan Postman pada folder **12 Verifikasi Pengaduan** (21 langkah). Variabel environment `admin_email` dan `admin_password` harus berisi akun admin dari `database/tambah_admin.sql`, `login_email` dan `login_password` (atau akun hasil REG-01) berisi akun pengguna biasa, dan migrasi `database/migrasi_verifikasi_pengaduan.sql` sudah dijalankan. Folder membuat sendiri tiga pengaduan fixture berstatus `diajukan` dengan judul yang memuat kata unik `vrf_kata`, sehingga tidak bergantung pada data yang sudah ada. Folder dijalankan berurutan (Collection Runner) dan berakhir dengan sesi pengguna biasa aktif, sama seperti folder 11.

| No  | Skenario                                                   | Hasil yang diharapkan                                                                                                          |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Pengguna biasa memproses verifikasi                        | HTTP 403 `Akun ini tidak memiliki akses admin`                                                                                 |
| 2   | Memproses verifikasi tanpa login                           | HTTP 401 `Silakan login terlebih dahulu`                                                                                       |
| 3   | Daftar pengaduan diajukan (pencarian kata unik fixture)    | HTTP 200, struktur sesuai kontrak, tepat tiga fixture, semua `diajukan`, diurutkan terbaru                                     |
| 4   | Terima pengaduan dengan tanggapan valid                    | HTTP 200 `Pengaduan berhasil diterima`, status `dalam perbaikan`, `status_sebelumnya` `diajukan`, admin sama dengan akun login |
| 5   | Detail pengaduan setelah diterima                          | Status `dalam perbaikan`, tepat satu catatan `penanganan` dengan `keterangan` dan `id_penanganan` yang sama                    |
| 6   | Tolak pengaduan dengan alasan valid, lalu cek detail       | HTTP 200 `Pengaduan berhasil ditolak`, status `ditolak`, alasan tersimpan pada `penanganan`                                    |
| 7   | Terima ulang pengaduan yang sudah diterima                 | HTTP 409 `Pengaduan tidak dapat diverifikasi karena statusnya bukan diajukan`                                                  |
| 8   | ID pengaduan tidak ada                                     | HTTP 404 `Pengaduan tidak ditemukan`                                                                                           |
| 9   | Tanggapan kosong (penerimaan)                              | HTTP 400 `Tanggapan wajib diisi`                                                                                               |
| 10  | Alasan penolakan hanya berisi spasi                        | HTTP 400 `Alasan penolakan wajib diisi`                                                                                        |
| 11  | `keputusan` di luar `terima` dan `tolak`                   | HTTP 400 `Keputusan verifikasi tidak valid`                                                                                    |
| 12  | Pengaduan fixture C setelah seluruh request gagal          | Tetap `diajukan`, `penanganan` = `[]`                                                                                          |

Validasi parameter daftar (16.3), batas panjang dan tipe `keterangan`, `id_pengaduan`, `Content-Type`, format JSON, dan ukuran body (16.4 dan 16.6) tidak dicakup folder ini dan diverifikasi dari kode. Fixture C (judul `Uji Verifikasi VRF... C`) sengaja dibiarkan berstatus `diajukan` setelah pengujian dan dapat dihapus manual dari database. Kegagalan database (HTTP 500) tidak dapat dipicu melalui Postman dan hanya diverifikasi dari kode.

---

## 19.14 Detail Pengaduan Admin

Pengujian dilakukan dengan Postman pada folder **13 Detail Pengaduan Admin** (21 langkah). Variabel `admin_email` dan `admin_password` harus berisi akun admin, `login_email` dan `login_password` (atau akun hasil REG-01) berisi akun pengguna biasa. `fasilitas_id_valid` dan `id_pengaduan_tidak_ada` memiliki nilai bawaan pada koleksi. Folder membuat sendiri dua pengaduan fixture: fixture A (satu upvote dan dua komentar) dan fixture B (tanpa vote dan tanpa komentar). Pembuatan fixture memerlukan file foto uji dan konfigurasi Cloudinary seperti `PGD-03`. Folder dijalankan berurutan (Collection Runner) dan berakhir dengan sesi pengguna biasa aktif.

| No  | Skenario                                              | Hasil yang diharapkan                                                                                                   |
| --- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | Pengguna biasa membuka detail admin                   | HTTP 403 `Akun ini tidak memiliki akses admin`                                                                          |
| 2   | Membuka detail admin tanpa login                      | HTTP 401 `Silakan login terlebih dahulu`                                                                                |
| 3   | Detail fixture A                                      | HTTP 200, struktur `pengaduan`, `vote`, `total_komentar`, `komentar` sesuai kontrak, tanpa `penanganan` dan `pilihan_user` |
| 4   | Isi data pengaduan fixture A                          | `id_pengaduan`, judul, lokasi, deskripsi, status `diajukan`, `nama_fasilitas`, `foto`, `created_at` sesuai              |
| 5   | Jumlah vote fixture A                                 | `upvote` 1 dan `downvote` 0                                                                                             |
| 6   | Daftar komentar fixture A                             | `total_komentar` 2, urut dari terlama, `nama` dan `isi_komentar` sesuai komentar yang dikirim                           |
| 7   | Detail fixture B (belum ada vote dan komentar)        | HTTP 200, `vote` 0 dan 0, `total_komentar` 0, `komentar` = `[]`                                                         |
| 8   | `id_pengaduan` tidak dikirim                          | HTTP 400 `ID pengaduan wajib diisi`                                                                                     |
| 9   | `id_pengaduan` bukan angka                            | HTTP 400 `ID pengaduan tidak valid`                                                                                     |
| 10  | `id_pengaduan` tidak ada                              | HTTP 404 `Pengaduan tidak ditemukan`                                                                                    |
| 11  | Method POST                                           | HTTP 405, header `Allow: GET`                                                                                           |
| 12  | Admin mencoba memberi vote                            | HTTP 403 `Akun ini tidak memiliki akses pengguna`                                                                       |
| 13  | Admin mencoba mengirim komentar                       | HTTP 403 `Akun ini tidak memiliki akses pengguna`                                                                       |
| 14  | Detail fixture A setelah percobaan admin              | Vote tetap 1 dan 0, `total_komentar` tetap 2                                                                            |

Dua pengaduan fixture sengaja dibiarkan berstatus `diajukan` setelah pengujian dan dapat dihapus manual dari database. Kegagalan database (HTTP 500) tidak dapat dipicu melalui Postman dan hanya diverifikasi dari kode.

---

# 20. Catatan Audit Sprint 5

Dokumentasi ini digunakan sebagai kontrak antara frontend dan backend.

Sebelum kontrak dinyatakan final, lakukan pemeriksaan berikut.

## 20.1 Checklist Audit Umum

- [ ] Nama endpoint sesuai dengan file API aktual.
- [ ] Method HTTP sesuai implementasi.
- [ ] Nama field request sesuai implementasi.
- [ ] Nama field response sesuai implementasi.
- [ ] HTTP status code sesuai implementasi.
- [ ] Pesan error sesuai implementasi.
- [ ] Semua endpoint privat membutuhkan session.
- [ ] Request upload menggunakan multipart/form-data.
- [ ] Idempotency-Key diuji pada request baru dan retry. (Tidak berlaku untuk endpoint Pengaduan: lihat subbab 9.2 dan 10.4 yang menyatakan `Idempotency-Key` tidak digunakan.)
- [ ] Dokumentasi Postman memiliki request dan response aktual.
- [ ] Semua skenario pengujian memiliki bukti hasil.
- [ ] Endpoint yang belum dibuat tidak dinyatakan sebagai endpoint aktif.

## 20.2 Checklist Audit Fitur Vote

Status `[x]` berarti terbukti dari kode backend, skema database, atau contoh response Postman pada arsip proyek. Status `[ ]` berarti belum ada bukti atau perlu keputusan tim.

- [x] Endpoint Vote tersedia (`backend/api/vote.php`).
- [x] Method POST diterapkan (selain POST: HTTP 405, header `Allow: POST`).
- [x] PHP Session diperiksa (`AuthMiddleware`).
- [x] Identitas pengguna berasal dari session.
- [x] ID pengaduan divalidasi.
- [x] Jenis vote divalidasi.
- [x] Hanya `upvote` dan `downvote` yang diterima.
- [x] Satu pengguna hanya memiliki satu vote aktif per pengaduan (transaksi dan constraint unik `uq_vote_user_pengaduan`).
- [x] Toggle vote berjalan (contoh response V01 dan V02).
- [x] Perubahan vote berjalan (contoh response V06).
- [x] Pembatalan vote berjalan (contoh response V02 dan V04).
- [x] Jumlah vote sesuai database (response V06 dan V07 sama; `DTL-03` lulus terhadap `fixture_upvote` dan `fixture_downvote` setelah pembersihan).
- [x] Penanganan pengaduan tidak ditemukan (contoh response request `08`).
- [x] Penanganan request tanpa login (contoh response request `10`).
- [x] Penanganan method tidak diizinkan (contoh response request `11`).
- [x] Penanganan kesalahan server (ada di kode; belum diuji lewat Postman).
- [x] Detail Pengaduan memuat `vote.pilihan_user` dari session (kode backend, v1.4.3).
- [x] `vote.pilihan_user` pada Detail Pengaduan terbukti lewat Postman (`DTL-01` 10 dari 10, `DTL-05` lulus, contoh response V07 tersimpan).
- [x] Pengujian Postman disiapkan (subbab 19.8, folder 07 Vote).
- [ ] Dokumentasi kontrak API diserahkan kepada frontend.
- [ ] Frontend dihubungkan ke endpoint Vote dengan format form data (subbab 11.15 nomor 1).
- [x] Constraint unik (`id_pengaduan`, `id_user`) pada tabel `vote` dikonfirmasi terhadap skema database.
- [x] Folder 07 Vote dijalankan penuh (15 langkah) dengan hasil lulus (Collection Runner: tidak ada test gagal pada folder 07).
- [x] Vote akun uji dibersihkan dan `DTL-03` lulus (jumlah vote di database sama dengan `fixture_upvote` dan `fixture_downvote`).

## 20.3 Checklist Audit Fitur Komentar

Status `[x]` berarti terbukti dari kode backend atau skema database. Status `[ ]` berarti menunggu bukti pengujian atau keputusan tim.

- [x] Struktur penyimpanan komentar tersedia (tabel `komentar` dengan relasi ke `pengaduan` dan `users`).
- [x] Endpoint daftar komentar tersedia (`GET /komentar.php`).
- [x] Endpoint simpan komentar tersedia (`POST /komentar.php`).
- [x] Method selain GET dan POST ditolak (HTTP 405, header `Allow: GET, POST`).
- [x] PHP Session diperiksa (`AuthMiddleware`) pada kedua method.
- [x] Identitas penulis berasal dari session.
- [x] ID pengaduan divalidasi dan ketersediaan pengaduan diperiksa.
- [x] Isi komentar divalidasi (tidak kosong, bukan hanya spasi, maksimal 1000 karakter).
- [x] Komentar valid disimpan ke database dengan prepared statement.
- [x] Response menyertakan komentar yang tersimpan dan `total_komentar` dari database.
- [x] Jumlah komentar pada Dashboard (`comment_count`) dihitung dari tabel `komentar`.
- [x] Penanganan sesi tidak valid, pengaduan tidak ditemukan, input tidak valid, dan kegagalan database ada di kode.
- [x] Endpoint edit dan hapus komentar tidak dibuat.
- [ ] Folder 08 Komentar dijalankan penuh (21 langkah) dengan hasil lulus, dibuktikan hasil Collection Runner.
- [ ] Contoh response tersimpan di Postman untuk setiap request komentar.
- [ ] Batas 1000 karakter dikonfirmasi dengan tim dan FE.
- [ ] Dokumentasi kontrak API diserahkan kepada frontend.
- [ ] Frontend dihubungkan ke endpoint komentar (form komentar pada `detail-pengaduan.js` masih dinonaktifkan).

## 20.4 Checklist Audit Fitur Riwayat

Status `[x]` berarti terbukti dari kode backend atau pengujian logika query. Status `[ ]` berarti menunggu bukti pengujian atau keputusan tim.

- [x] Endpoint pengambilan riwayat pengaduan tersedia (`GET /riwayat.php`).
- [x] Pemeriksaan session PHP diterapkan (`AuthMiddleware`).
- [x] Identitas pengguna diambil dari session, parameter `id_user` dari client diabaikan.
- [x] Hasil dibatasi pada pengaduan milik pengguna yang login (query `WHERE id_user = ?`).
- [x] Data utama, status, statistik, dan penanganan terakhir dikembalikan sesuai kontrak.
- [x] Status berasal dari database pada saat request.
- [x] Riwayat kosong ditangani (HTTP 200, daftar kosong, statistik nol).
- [x] Session tidak valid (401) dan kegagalan server (500) ditangani.
- [x] Detail riwayat hanya untuk pengaduan milik sendiri; milik pengguna lain dijawab 404.
- [x] Endpoint tidak mengubah data pengaduan.
- [ ] Folder 09 Riwayat dijalankan penuh (25 langkah) dengan hasil lulus, dibuktikan hasil Collection Runner.
- [ ] Contoh response tersimpan di Postman untuk setiap request riwayat.
- [x] Nilai status resmi ditetapkan: `dalam perbaikan` menggantikan `diproses`.
- [ ] FE menyesuaikan filter dan label status (`dashboard.html`, `dashboard.js`) ke nilai `dalam perbaikan`.
- [ ] Dokumentasi kontrak API diserahkan kepada frontend.
- [ ] Halaman FE riwayat dibuat dan dihubungkan ke endpoint.

## 20.5 Checklist Audit Fitur Login Admin

Status `[x]` berarti terbukti dari kode backend atau simulasi logika validasi. Status `[ ]` berarti menunggu bukti pengujian atau keputusan tim.

- [x] Endpoint login admin tersedia (`POST /login_admin.php`).
- [x] Validasi email dan kata sandi diterapkan (wajib, tipe, panjang, format).
- [x] Kredensial diverifikasi menggunakan data akun di database (`password_verify`).
- [x] Role akun diperiksa agar hanya admin yang dapat login melalui endpoint ini.
- [x] Session PHP dibuat setelah autentikasi berhasil, dengan ID session diperbarui.
- [x] Login gagal tidak menghasilkan session admin yang valid.
- [x] Response berhasil dan gagal mengikuti kontrak API.
- [x] Kegagalan database ditangani (HTTP 500 tanpa membuat session).
- [x] Query SQL untuk menambah akun admin tersedia (`database/tambah_admin.sql`).
- [ ] Akun admin ditambahkan ke database dan variabel environment `admin_email` dan `admin_password` terisi.
- [ ] Folder 10 Login Admin dijalankan penuh (21 langkah) dengan hasil lulus, dibuktikan hasil Collection Runner.
- [ ] Contoh response tersimpan di Postman untuk setiap request login admin.
- [ ] Respons akun bukan admin (403 atau 401 umum) disepakati dengan FE.
- [ ] Dokumentasi kontrak API diserahkan kepada frontend.

## 20.6 Checklist Audit Fitur Dashboard Admin

Status `[x]` berarti terbukti dari kode backend atau pengujian logika query. Status `[ ]` berarti menunggu bukti pengujian atau keputusan tim.

- [x] Endpoint ringkasan jumlah pengaduan berdasarkan status tersedia (`ringkasan` pada `GET /dashboard_admin.php`).
- [x] Endpoint daftar pengaduan Dalam Perbaikan, Selesai, dan Ditolak tersedia (parameter `status`).
- [x] Mekanisme pencarian berdasarkan kata kunci tersedia dan dibatasi pada status yang diminta.
- [x] Hasil pencarian hanya memuat data yang sesuai dengan kata kunci dan status.
- [x] Perhitungan jumlah pengaduan dilakukan dari database dan tidak dipengaruhi filter.
- [x] Autentikasi dan hak akses admin divalidasi (`AdminMiddleware`, role diperiksa ulang ke database).
- [x] Daftar kosong dan hasil pencarian kosong ditangani (HTTP 200 dengan daftar kosong).
- [x] Request tidak valid (HTTP 400) dan kegagalan pengambilan data (HTTP 500 tanpa data) ditangani.
- [x] Endpoint hanya melakukan pembacaan data.
- [x] Format respons API ditetapkan pada kontrak (bab 15).
- [ ] Kriteria pencarian dan format request dan response disepakati dengan frontend.
- [ ] Folder 11 Dashboard Admin dijalankan penuh (30 langkah) dengan hasil lulus, dibuktikan hasil Collection Runner.
- [ ] Contoh response tersimpan di Postman untuk setiap request dashboard admin.
- [ ] Perbaikan dashboard pengguna (pengaduan ditolak disembunyikan) terpasang pada server uji, sebagai prasyarat `DSA-25`.
- [ ] Dokumentasi kontrak API diserahkan kepada frontend.


## 20.7 Checklist Audit Fitur Verifikasi Pengaduan

Status `[x]` berarti terbukti dari kode backend atau skema database. Status `[ ]` berarti menunggu bukti pengujian atau keputusan tim.

- [x] Endpoint daftar pengaduan berstatus `diajukan` tersedia (`GET /verifikasi_pengaduan.php`).
- [x] Endpoint penerimaan pengaduan tersedia (`POST /verifikasi_pengaduan.php`, `keputusan` = `terima`).
- [x] Endpoint penolakan pengaduan tersedia (`POST /verifikasi_pengaduan.php`, `keputusan` = `tolak`).
- [x] Method selain GET dan POST ditolak (HTTP 405, header `Allow: GET, POST`).
- [x] Autentikasi dan hak akses admin divalidasi (`AdminMiddleware`, role diperiksa ulang ke database).
- [x] Tanggapan atau alasan penolakan divalidasi (wajib, tipe, spasi tepi, karakter kontrol, 5 sampai 1000 karakter).
- [x] `id_pengaduan` dan `keputusan` divalidasi; format request dibatasi (JSON, objek, 8192 byte).
- [x] Pengaduan yang diverifikasi harus berstatus `diajukan` (diperiksa dalam transaksi dengan penguncian baris).
- [x] Status diubah sesuai keputusan (`dalam perbaikan` atau `ditolak`), ditentukan oleh server.
- [x] Identitas admin disimpan dari session (`penanganan.id_admin`).
- [x] Tanggapan atau alasan penolakan dan waktu perubahan disimpan pada `penanganan`.
- [x] Perubahan status dan riwayat berada dalam satu transaksi (gagal berarti tidak ada yang tersimpan).
- [x] Request tidak valid (400, 413, 415), pengaduan tidak ditemukan (404), status tidak sesuai (409), dan kegagalan server (500) ditangani.
- [x] Format response sukses dan error konsisten dengan helper `successResponse()` dan `errorResponse()`.
- [x] Query memakai prepared statements.
- [x] Skrip migrasi database tersedia (`database/migrasi_verifikasi_pengaduan.sql`).
- [ ] Migrasi `database/migrasi_verifikasi_pengaduan.sql` dijalankan pada database lokal dan server uji, dan hasilnya diinformasikan kepada tim database.
- [ ] Kolom `penanganan.created_at` dikonfirmasi bernilai bawaan `CURRENT_TIMESTAMP` pada database yang dipakai.
- [ ] Folder 12 Verifikasi Pengaduan dijalankan penuh (21 langkah) dengan hasil lulus, dibuktikan hasil Collection Runner.
- [ ] Contoh response tersimpan di Postman untuk setiap request verifikasi.
- [ ] Satu endpoint untuk penerimaan dan penolakan (subbab 16.10 nomor 1) dan batas panjang `keterangan` (nomor 3) disepakati dengan frontend.
- [ ] Dokumentasi kontrak API diserahkan kepada frontend.


## 20.8 Checklist Audit Fitur Detail Pengaduan Admin

Status `[x]` berarti terbukti dari kode backend. Status `[ ]` berarti menunggu bukti pengujian atau keputusan tim.

- [x] Struktur tabel `pengaduan`, `vote`, dan `komentar` diperiksa dan dipakai sesuai relasinya.
- [x] Endpoint detail pengaduan admin tersedia (`GET /detail_pengaduan_admin.php`).
- [x] Autentikasi dan otorisasi admin diterapkan (`AdminMiddleware`, role diperiksa ulang ke database).
- [x] Detail pengaduan diambil berdasarkan ID, dengan validasi `id_pengaduan`.
- [x] Jumlah upvote dan downvote diambil tanpa pilihan vote pengguna.
- [x] Jumlah komentar diambil dan sama dengan panjang daftar komentar.
- [x] Daftar komentar beserta nama pengirim diambil, diurutkan dari terlama.
- [x] Response dikembalikan dalam format JSON standar (`status`, `message`, `data`).
- [x] Data tidak ditemukan dijawab HTTP 404 dan ID tidak valid dijawab HTTP 400.
- [x] Pengaduan tanpa vote dan komentar dijawab HTTP 200 dengan nilai 0 dan daftar kosong.
- [x] Admin tidak dapat memberi vote dan mengirim komentar (`UserMiddleware` pada `vote.php` dan POST `komentar.php`).
- [x] Query memakai prepared statements dan response tidak dikirim sebagian jika ada query gagal.
- [ ] Folder 13 Detail Pengaduan Admin dijalankan penuh (21 langkah) dengan hasil lulus, dibuktikan hasil Collection Runner.
- [ ] Contoh response tersimpan di Postman untuk request detail pengaduan admin.
- [ ] Keputusan tentang `penanganan` dan nama pelapor pada detail admin (subbab 17.11 nomor 2 dan 3) disepakati dengan frontend.
- [ ] Dokumentasi endpoint diserahkan kepada Frontend.


---

# 21. API Landing Page

Endpoint Landing Page digunakan untuk mengambil ringkasan statistik pengaduan dan maksimal tiga pengaduan terkini. Endpoint ini bersifat publik sehingga dapat diakses tanpa login.

## 21.1 Informasi Endpoint

| Atribut        | Nilai                  |
| -------------- | ---------------------- |
| Method         | GET                    |
| Endpoint       | `/landing.php`         |
| Authentication | Tidak diperlukan      |
| Content-Type   | application/json       |
| Format response | JSON                  |
| Cache-Control | `no-store`             |

Endpoint hanya menerima method `GET`. Method selain GET ditolak dengan HTTP 405 dan header `Allow: GET`.

## 21.2 Request

Endpoint tidak memerlukan query parameter maupun request body.

Contoh request:

```http
GET /landing.php
```

Request tidak memerlukan cookie `PHPSESSID`.

## 21.3 Response Berhasil

HTTP Status: `200 OK`

Response sukses menggunakan format helper `successResponse()` sesuai subbab 2.1.

```json
{
  "status": "success",
  "message": "Data landing page berhasil diambil",
  "data": {
    "statistics": {
      "total_pengaduan": 25,
      "sedang_ditangani": 8,
      "fasilitas_dilaporkan": 6,
      "pengaduan_selesai": 11
    },
    "latest_complaints": [
      {
        "id_pengaduan": 25,
        "judul": "AC Ruang Kelas Tidak Dingin",
        "lokasi": "Ruang Kelas 2A",
        "status": "dalam perbaikan",
        "foto": "https://res.cloudinary.com/<cloud_name>/image/upload/<path>/contoh.webp",
        "created_at": "2026-12-01 10:30:00",
        "nama_fasilitas": "AC",
        "upvote_count": 4,
        "downvote_count": 0,
        "comment_count": 2
      }
    ]
  }
}
```

Nilai pada contoh merupakan ilustrasi. Nilai aktual berasal dari database.

## 21.4 Struktur Data Statistik

Objek `statistics` berisi ringkasan jumlah pengaduan.

| Field                  | Tipe    | Keterangan |
| ---------------------- | ------- | ---------- |
| `total_pengaduan`      | integer | Jumlah seluruh data pada tabel `pengaduan` |
| `sedang_ditangani`     | integer | Jumlah pengaduan dengan status `dalam perbaikan` |
| `fasilitas_dilaporkan` | integer | Jumlah `id_fasilitas` unik yang pernah memiliki pengaduan |
| `pengaduan_selesai`    | integer | Jumlah pengaduan dengan status `selesai` |

Perhitungan statistik mengikuti seluruh data pada tabel `pengaduan`, termasuk pengaduan berstatus `ditolak`. Field `fasilitas_dilaporkan` menghitung fasilitas unik yang memiliki pengaduan, bukan seluruh fasilitas yang tersedia pada tabel `fasilitas`.

Seluruh nilai statistik dikembalikan sebagai integer. Jika belum ada pengaduan, nilai statistik dikembalikan sebagai `0`.

## 21.5 Struktur Data Pengaduan Terkini

`latest_complaints` berisi maksimal tiga pengaduan terbaru. Pengurutan dilakukan berdasarkan `created_at` dari yang terbaru, kemudian `id_pengaduan` dari yang terbesar.

| Field             | Tipe             | Keterangan |
| ----------------- | ---------------- | ---------- |
| `id_pengaduan`    | integer          | ID pengaduan |
| `judul`           | string           | Judul pengaduan |
| `lokasi`          | string           | Lokasi pengaduan |
| `status`          | string           | Status pengaduan |
| `foto`            | string atau null | URL foto pengaduan |
| `created_at`      | string           | Waktu pengaduan dibuat, format `YYYY-MM-DD HH:MM:SS` |
| `nama_fasilitas`  | string atau null | Nama fasilitas yang terkait dengan pengaduan |
| `upvote_count`    | integer          | Jumlah upvote |
| `downvote_count`  | integer          | Jumlah downvote |
| `comment_count`   | integer          | Jumlah komentar |

Ketentuan daftar pengaduan terkini:

- Maksimal tiga data dikembalikan.
- Pengaduan berstatus `ditolak` tidak ditampilkan.
- Pengaduan diurutkan berdasarkan `created_at` terbaru, lalu `id_pengaduan` terbesar.
- Jika belum ada pengaduan yang dapat ditampilkan, `latest_complaints` berisi array kosong (`[]`).
- Nilai `foto` dan `nama_fasilitas` dapat bernilai `null`.
- Nilai `upvote_count`, `downvote_count`, dan `comment_count` dikembalikan sebagai integer.
- Data vote dan komentar hanya berupa jumlah. Endpoint ini tidak mengembalikan isi komentar maupun pilihan vote pengguna.

## 21.6 Response Error

| HTTP | Message                                      | Kondisi |
| ---- | -------------------------------------------- | ------- |
| 405  | `Method tidak diizinkan`                     | Method selain GET |
| 500  | `Gagal mengambil statistik landing page`    | Pengambilan statistik gagal |
| 500  | `Gagal mengambil data pengaduan terkini`    | Pengambilan daftar pengaduan terkini gagal |

Response error mengikuti format standar pada subbab 2.2 dan tidak menyertakan properti `data`.

Contoh response error:

```json
{
  "status": "error",
  "message": "Gagal mengambil statistik landing page"
}
```

Jika salah satu proses pengambilan data gagal, endpoint mengembalikan response error HTTP 500 dan tidak mengirimkan response sukses parsial.

## 21.7 Ketentuan Integrasi Frontend

- Landing page dapat memanggil endpoint tanpa melakukan login.
- Frontend mengambil statistik dari objek `data.statistics`.
- Frontend mengambil daftar pengaduan terbaru dari objek `data.latest_complaints`.
- Frontend harus menangani `latest_complaints` yang kosong.
- Frontend harus menangani nilai `foto` dan `nama_fasilitas` yang bernilai `null`.
- Frontend tidak boleh mengasumsikan bahwa statistik hanya menghitung pengaduan yang tampil pada daftar terbaru. Statistik mencakup pengaduan berstatus `ditolak`, sedangkan daftar terbaru mengecualikannya.
- Endpoint ini hanya menyediakan data untuk ditampilkan dan tidak menyediakan operasi untuk membuat, mengubah, atau menghapus pengaduan.

## 21.8 Implementasi Backend

File backend yang menangani endpoint Landing Page:

| File | Tanggung jawab |
| ---- | -------------- |
| `backend/api/landing.php` | Menerima request GET dan memanggil controller |
| `backend/app/Controllers/LandingPageController.php` | Mengambil statistik dan pengaduan terkini serta mengirimkan response |
| `backend/app/Models/LandingPage.php` | Menjalankan query statistik dan daftar pengaduan terkini |

