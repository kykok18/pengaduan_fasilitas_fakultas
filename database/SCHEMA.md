# Database Schema

## 1. Overview

Database: `pengaduan_fasilitas_fakultasDB`

Skema aplikasi Pengaduan Fasilitas Fakultas terdiri dari enam tabel utama:

| Tabel | Fungsi |
|---|---|
| `users` | Menyimpan data pengguna dan administrator. |
| `fasilitas` | Menyimpan daftar fasilitas fakultas. |
| `pengaduan` | Menyimpan laporan pengaduan fasilitas. |
| `komentar` | Menyimpan komentar pada pengaduan. |
| `penanganan` | Menyimpan riwayat penanganan pengaduan oleh admin. |
| `vote` | Menyimpan upvote dan downvote pengaduan. |

Seluruh tabel menggunakan InnoDB dan charset `utf8mb4` dengan collation `utf8mb4_unicode_ci`.

## 2. Table Definitions

### 2.1 users

Menyimpan informasi akun pengguna dan administrator.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id_user` | INT UNSIGNED | Primary key, auto increment |
| `nama` | VARCHAR(100) | Nama pengguna |
| `email` | VARCHAR(150) | Email pengguna, unique |
| `password` | VARCHAR(255) | Password yang telah di-hash |
| `foto` | VARCHAR(255) | Foto profil, nullable |
| `role` | ENUM('user','admin') | Peran pengguna, default `user` |
| `created_at` | TIMESTAMP | Waktu pembuatan akun |

### 2.2 fasilitas

Menyimpan daftar fasilitas fakultas.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id_fasilitas` | INT UNSIGNED | Primary key, auto increment |
| `nama_fasilitas` | VARCHAR(150) | Nama fasilitas |
| `created_at` | TIMESTAMP | Waktu pembuatan data |

### 2.3 pengaduan

Menyimpan laporan pengaduan fasilitas dari pengguna.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id_pengaduan` | INT UNSIGNED | Primary key, auto increment |
| `id_user` | INT UNSIGNED | Pengguna yang membuat pengaduan |
| `id_fasilitas` | INT UNSIGNED | Fasilitas yang dilaporkan |
| `judul` | VARCHAR(200) | Judul pengaduan |
| `lokasi` | VARCHAR(255) | Lokasi masalah, nullable |
| `deskripsi` | TEXT | Deskripsi pengaduan |
| `foto` | VARCHAR(255) | Foto pengaduan, nullable |
| `status` | ENUM('diajukan','dalam perbaikan','selesai','ditolak') | Status pengaduan, default `diajukan` |
| `created_at` | TIMESTAMP | Waktu pembuatan pengaduan |
| `updated_at` | TIMESTAMP | Waktu pembaruan, otomatis diperbarui |

### 2.4 komentar

Menyimpan komentar pengguna pada pengaduan.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id_komentar` | INT UNSIGNED | Primary key, auto increment |
| `id_pengaduan` | INT UNSIGNED | Pengaduan yang dikomentari |
| `id_user` | INT UNSIGNED | Pengguna yang memberikan komentar |
| `isi_komentar` | TEXT | Isi komentar |
| `created_at` | TIMESTAMP | Waktu komentar dibuat |

### 2.5 penanganan

Menyimpan informasi penanganan pengaduan oleh administrator.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id_penanganan` | INT UNSIGNED | Primary key, auto increment |
| `id_pengaduan` | INT UNSIGNED | Pengaduan yang ditangani |
| `id_admin` | INT UNSIGNED | Administrator yang menangani, nullable |
| `status` | ENUM('dalam perbaikan','selesai','ditolak') | Status penanganan |
| `foto` | VARCHAR(255) | Foto penanganan, nullable |
| `keterangan` | TEXT | Keterangan penanganan, nullable |
| `created_at` | TIMESTAMP | Waktu penanganan dibuat |

### 2.6 vote

Menyimpan pilihan upvote atau downvote pengguna pada pengaduan.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id_vote` | INT UNSIGNED | Primary key, auto increment |
| `id_pengaduan` | INT UNSIGNED | Pengaduan yang diberi vote |
| `id_user` | INT UNSIGNED | Pengguna yang memberikan vote |
| `tipe_vote` | ENUM('upvote','downvote') | Jenis vote |
| `created_at` | TIMESTAMP | Waktu vote dibuat |

Setiap pengguna hanya dapat memiliki satu vote untuk satu pengaduan. Aturan ini dijaga oleh unique constraint pada pasangan `id_pengaduan` dan `id_user`.

## 3. Entity Relationship Diagram (ERD)

Diagram berikut menggambarkan hubungan antar-enam tabel berdasarkan primary key dan foreign key.

```mermaid
erDiagram
    users ||--o{ pengaduan : membuat
    users ||--o{ komentar : menulis
    users o|--o{ penanganan : menangani
    users ||--o{ vote : memberikan

    fasilitas ||--o{ pengaduan : memiliki

    pengaduan ||--o{ komentar : memiliki
    pengaduan ||--o{ penanganan : ditangani
    pengaduan ||--o{ vote : menerima

    users {
        int id_user PK
        varchar nama
        varchar email UK
        varchar password
        varchar foto
        enum role
        timestamp created_at
    }

    fasilitas {
        int id_fasilitas PK
        varchar nama_fasilitas
        timestamp created_at
    }

    pengaduan {
        int id_pengaduan PK
        int id_user FK
        int id_fasilitas FK
        varchar judul
        varchar lokasi
        text deskripsi
        varchar foto
        enum status
        timestamp created_at
        timestamp updated_at
    }

    komentar {
        int id_komentar PK
        int id_pengaduan FK
        int id_user FK
        text isi_komentar
        timestamp created_at
    }

    penanganan {
        int id_penanganan PK
        int id_pengaduan FK
        int id_admin FK
        enum status
        varchar foto
        text keterangan
        timestamp created_at
    }

    vote {
        int id_vote PK
        int id_pengaduan FK
        int id_user FK
        enum tipe_vote
        timestamp created_at
    }
```

## 4. Relationships and Foreign Keys

Database memiliki delapan foreign key dengan relasi berikut:

| Tabel | Kolom | Referensi | ON DELETE | ON UPDATE |
|---|---|---|---|---|
| `pengaduan` | `id_user` | `users.id_user` | RESTRICT | CASCADE |
| `pengaduan` | `id_fasilitas` | `fasilitas.id_fasilitas` | RESTRICT | CASCADE |
| `komentar` | `id_pengaduan` | `pengaduan.id_pengaduan` | CASCADE | CASCADE |
| `komentar` | `id_user` | `users.id_user` | RESTRICT | CASCADE |
| `penanganan` | `id_pengaduan` | `pengaduan.id_pengaduan` | CASCADE | CASCADE |
| `penanganan` | `id_admin` | `users.id_user` | SET NULL | CASCADE |
| `vote` | `id_pengaduan` | `pengaduan.id_pengaduan` | CASCADE | CASCADE |
| `vote` | `id_user` | `users.id_user` | RESTRICT | CASCADE |

## 5. Constraints and Indexes

- Setiap tabel memiliki primary key pada kolom ID masing-masing.
- `users.email` memiliki unique constraint.
- `vote` memiliki unique constraint pada kombinasi `id_pengaduan` dan `id_user`.
- Foreign key digunakan untuk menjaga integritas relasi antartabel.
- Kolom ID menggunakan `INT UNSIGNED` agar tipe data kolom relasi konsisten.
- Kolom ID utama menggunakan auto increment.

### Index Details

| Tabel | Nama Indeks | Kolom | Jenis |
|---|---|---|---|
| `users` | PRIMARY | `id_user` | Primary key |
| `users` | `email` | `email` | Unique |
| `fasilitas` | PRIMARY | `id_fasilitas` | Primary key |
| `pengaduan` | PRIMARY | `id_pengaduan` | Primary key |
| `pengaduan` | `fk_pengaduan_user` | `id_user` | Index |
| `pengaduan` | `fk_pengaduan_fasilitas` | `id_fasilitas` | Index |
| `komentar` | PRIMARY | `id_komentar` | Primary key |
| `komentar` | `fk_komentar_pengaduan` | `id_pengaduan` | Index |
| `komentar` | `fk_komentar_user` | `id_user` | Index |
| `penanganan` | PRIMARY | `id_penanganan` | Primary key |
| `penanganan` | `fk_penanganan_pengaduan` | `id_pengaduan` | Index |
| `penanganan` | `idx_penanganan_id_admin` | `id_admin` | Index |
| `vote` | PRIMARY | `id_vote` | Primary key |
| `vote` | `uq_vote_user_pengaduan` | `id_pengaduan`, `id_user` | Unique |
| `vote` | `fk_vote_user` | `id_user` | Index |

## 6. Database Migration

Pembuatan skema database baru dilakukan menggunakan:

`migrations/001_create_initial_schema.sql`

Migration tersebut ditujukan untuk database kosong atau lingkungan pengujian baru.

Migration bukan script untuk dijalankan ulang pada database produksi yang sudah memiliki data.

## 7. Production Schema Audit

Berdasarkan pemeriksaan struktur database TiDB produksi pada 9 Desember 2026:

- Ditemukan enam tabel utama.
- Ditemukan delapan foreign key.
- Tidak ditemukan trigger.
- Ditemukan sequence bernama `users_id_seq`.

Sequence tersebut dicatat sebagai objek database tambahan. Hubungan dan penggunaannya belum dapat dipastikan dari pemeriksaan yang dilakukan.

Nilai auto increment produksi tidak disalin ke migration agar skema awal dapat dibuat secara independen.

## 8. Notes

Dokumentasi ini menjelaskan struktur skema berdasarkan definisi tabel yang telah diperiksa.

Pengujian migration dilakukan pada MySQL lokal. Pengujian runtime langsung pada TiDB produksi tidak dilakukan.
