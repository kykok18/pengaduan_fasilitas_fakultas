# Database Documentation

## Database
Nama database: pengaduan_fasilitas_fakultasDB

## Struktur
Database terdiri dari enam tabel:
- users
- fasilitas
- pengaduan
- komentar
- penanganan
- vote

Total terdapat delapan foreign key.

## Migration
File: migrations/001_create_initial_schema.sql

Migration membuat enam tabel beserta primary key, unique key, index, dan foreign key. Migration hanya membangun struktur, bukan menyalin data production.

## Menjalankan Migration
Jalankan pada database kosong di lingkungan testing:

    mysql -u USERNAME -p pengaduan_fasilitas_fakultas_test < database/migrations/001_create_initial_schema.sql

Ganti USERNAME dengan user database testing.

## Verifikasi
Jalankan:

    SHOW TABLES;

Hasil yang diharapkan adalah enam tabel aplikasi dan delapan foreign key.

## Catatan
- Jangan jalankan migration awal pada production.
- Gunakan database terpisah untuk pengujian.
- Jangan menyimpan kredensial database di dokumentasi.
- Sequence users_id_seq ditemukan di TiDB production, tetapi penggunaannya belum terkonfirmasi.
- Nilai AUTO_INCREMENT production tidak disalin ke migration.


## 7. Legacy SQL Dump

File `pengaduan_fasilitas_fakultasDB.sql` merupakan dump database lama
yang dipertahankan sebagai arsip dan referensi.

Dump tersebut:
- Memuat enam definisi tabel.
- Memuat tujuh foreign key.
- Memuat data awal melalui perintah INSERT.
- Belum mencakup kolom `penanganan.id_admin` dan foreign key admin.

Karena itu, dump lama bukan sumber schema terbaru dan tidak digunakan
sebagai migration awal.

Gunakan `migrations/001_create_initial_schema.sql` untuk membangun
struktur database baru.
