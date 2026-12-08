# DOKUMENTASI TEKNIS SISTEM PENGADUAN FASILITAS FITK
 
**Jenis dokumen:** Dokumentasi teknis sistem — frontend, backend, database, API, dan operasional  
**Repositori:** https://github.com/kykok18/pengaduan_fasilitas_fakultas  

> Dokumen ini menjelaskan implementasi dan pengoperasian sistem menggunakan source code serta petunjuk repositori yang tersedia. Contoh bertanda ilustrasi bukan hasil uji aktual. Rincian konfigurasi rilis yang belum dapat dibuktikan ditandai secara jelas agar tidak menyesatkan proses serah terima.

---

<a id="daftar-isi"></a>
## DAFTAR ISI

Klik BAB atau subbagian untuk langsung menuju pembahasan terkait.

- **[BAB I — Informasi dan Spesifikasi Sistem](#bab-1)**
  - [1.1 Identitas dan Tujuan Teknis Sistem](#bagian-1-1)
  - [1.2 Teknologi dan Fungsi Masing-Masing](#bagian-1-2)
  - [1.3 Pembagian Peran Komponen pada Satu Transaksi](#bagian-1-3)
  - [1.4 Batasan Komponen dan Prasyarat Operasi](#bagian-1-4)
- **[BAB II — Arsitektur dan Mekanisme Kerja Sistem](#bab-2)**
  - [2.1 Model Arsitektur Client–Server](#bagian-2-1)
  - [2.2 Alur Request–Response](#bagian-2-2)
  - [2.3 Mekanisme Sesi dan Peran](#bagian-2-3)
  - [2.4 Data, File, dan Penyimpanan](#bagian-2-4)
  - [2.5 Ketergantungan dan Titik Kegagalan](#bagian-2-5)
- **[BAB III — Struktur Direktori dan Komponen Program](#bab-3)**
  - [3.1 Susunan Direktori yang Relevan](#bagian-3-1)
  - [3.2 Peran Folder dan Hubungannya](#bagian-3-2)
  - [3.3 Struktur Halaman dan Script Penting](#bagian-3-3)
  - [3.4 Contoh Keterkaitan Kode Antarlapisan](#bagian-3-4)
  - [3.5 Aturan Perubahan dan Pemeliharaan Source Code](#bagian-3-5)
- **[BAB IV — Persiapan Lingkungan dan Instalasi Lokal](#bab-4)**
  - [4.1 Prasyarat dan Berkas Konfigurasi](#bagian-4-1)
  - [4.2 Mengambil Source Code](#bagian-4-2)
  - [4.3 Menyiapkan Database](#bagian-4-3)
  - [4.4 Mengatur Environment](#bagian-4-4)
  - [4.5 Menjalankan dengan XAMPP](#bagian-4-5)
  - [4.6 Menjalankan dengan PHP Built-in Server](#bagian-4-6)
  - [4.7 Verifikasi Awal dan Masalah Umum](#bagian-4-7)
- **[BAB V — Implementasi Fitur dan Alur Pemrosesan Data](#bab-5)**
  - [5.1 Mekanisme Umum Fitur](#bagian-5-1)
  - [5.2 Registrasi Akun](#bagian-5-2)
  - [5.3 Login Pengguna dan Login Admin](#bagian-5-3)
  - [5.4 Dashboard Pengguna](#bagian-5-4)
  - [5.5 Logout Pengguna](#bagian-5-5)
  - [5.6 Pembuatan Pengaduan dan Unggah Bukti Foto](#bagian-5-6)
  - [5.7 Detail Pengaduan](#bagian-5-7)
  - [5.8 Upvote dan Downvote](#bagian-5-8)
  - [5.9 Komentar Pengaduan](#bagian-5-9)
  - [5.10 Riwayat Pengaduan](#bagian-5-10)
  - [5.11 Dashboard Admin](#bagian-5-11)
  - [5.12 Ketergantungan Data Antarfitur](#bagian-5-12)
- **[BAB VI — Dokumentasi Endpoint API](#bab-6)**
  - [6.1 Prinsip Kontrak API](#bagian-6-1)
  - [6.2 Inventaris Endpoint Utama](#bagian-6-2)
  - [6.3 Contoh Kontrak Endpoint Pengaduan yang Terverifikasi](#bagian-6-3)
  - [6.4 Status HTTP dan Penanganannya](#bagian-6-4)
  - [6.5 Checklist Pemutakhiran Kontrak API](#bagian-6-5)
- **[BAB VII — Struktur dan Relasi Basis Data](#bab-7)**
  - [7.1 Peran Database dalam Aplikasi](#bagian-7-1)
  - [7.2 Inventaris Tabel Inti](#bagian-7-2)
  - [7.3 Relasi Antarentitas](#bagian-7-3)
  - [7.4 Perjalanan Data Pengaduan](#bagian-7-4)
  - [7.5 Integritas Data dan Pemeliharaan](#bagian-7-5)
- **[BAB VIII — Autentikasi, Otorisasi, dan Validasi Data](#bab-8)**
  - [8.1 Pemisahan Tanggung Jawab Keamanan](#bagian-8-1)
  - [8.2 Alur Login dan Pengelolaan Sesi](#bagian-8-2)
  - [8.3 Validasi Form di Browser](#bagian-8-3)
  - [8.4 Validasi Server dan Password](#bagian-8-4)
  - [8.5 Perlindungan Sesi dan Data](#bagian-8-5)
  - [8.6 Logout dan Akses Ulang](#bagian-8-6)
- **[BAB IX — Penanganan Error dan Pengujian Teknis](#bab-9)**
  - [9.1 Prinsip Penanganan Kegagalan](#bagian-9-1)
  - [9.2 Penanganan Respons HTTP dan Data API](#bagian-9-2)
  - [9.3 Validasi Dua Lapisan](#bagian-9-3)
  - [9.4 State Tampilan dan Kontinuitas Interaksi](#bagian-9-4)
  - [9.5 Matriks Pengujian Integrasi](#bagian-9-5)
  - [9.6 Langkah Troubleshooting Berurutan](#bagian-9-6)
  - [9.7 Batasan Hasil Pengujian](#bagian-9-7)
- **[BAB X — Deployment dan Pemeliharaan Sistem](#bab-10)**
  - [10.1 Gambaran Lingkungan Produksi](#bagian-10-1)
  - [10.2 Pemeriksaan Setelah Deployment](#bagian-10-2)
  - [10.3 Prosedur Perubahan dan Rilis](#bagian-10-3)
  - [10.4 Backup, Recovery, dan Rollback](#bagian-10-4)
  - [10.5 Monitoring dan Penanganan Insiden](#bagian-10-5)
  - [10.6 Serah Terima Teknis](#bagian-10-6)

---

<a id="bab-1"></a>
# BAB I — INFORMASI DAN SPESIFIKASI SISTEM

<a id="bagian-1-1"></a>
## 1.1 Identitas dan Tujuan Teknis Sistem

**FITK SIBER AHSAN** merupakan sistem pengaduan fasilitas berbasis web yang menyediakan jalur pelaporan kendala fasilitas fakultas dan penyajian informasi perkembangan pengaduan. Sistem dapat diakses melalui browser, sehingga pengguna tidak perlu memasang aplikasi khusus. Data pengaduan tidak disimpan hanya di halaman browser: formulir, daftar laporan, status, dan interaksi lainnya berkomunikasi dengan API yang diproses pada backend PHP dan terhubung dengan basis data MySQL.

Sistem membedakan dua kelompok akses:

1. **Mahasiswa/Pegawai (pengguna):** membuat akun, masuk ke sistem, melihat dashboard dan detail pengaduan, membuat laporan dengan foto, memberikan suara dan komentar, mengakses riwayat laporan, serta keluar dari akun.
2. **Admin:** masuk melalui halaman login khusus dan mengakses dashboard untuk memantau informasi serta daftar pengaduan yang tersedia pada modul admin.

Pemisahan tersebut tidak cukup dilakukan dengan menyembunyikan menu di browser. Permintaan yang memerlukan sesi atau role harus tetap diperiksa oleh backend.

<a id="bagian-1-2"></a>
## 1.2 Teknologi dan Fungsi Masing-Masing

| Lapisan | Teknologi / komponen | Peran teknis |
|---|---|---|
| Antarmuka | HTML5 | Struktur halaman, formulir, navigasi, tombol, dan elemen informasi |
| Tampilan | CSS3 | Layout, desain responsif, visual status, skeleton, validasi, dan notifikasi |
| Perilaku browser | JavaScript | Event handler, validasi awal, render data, pagination, filter, dan navigasi |
| Komunikasi | Fetch API, JSON, `FormData` | Pertukaran request-response dan pengiriman foto bersama data formulir |
| Sisi server | PHP native | Endpoint API, controller, pemeriksaan akses, pemrosesan data, dan respons |
| Basis data | MySQL | Penyimpanan akun, fasilitas, pengaduan, penanganan, komentar, dan voting |
| Status autentikasi | PHP Session | Menentukan status login dan akses pada permintaan server |
| Data browser sementara | `localStorage`, `sessionStorage` | Menyimpan informasi tampilan atau konteks navigasi; bukan bukti otorisasi |
| Pengelolaan kode | Git dan GitHub | Riwayat perubahan kode dan kerja sama pengembangan |
| Lingkungan lokal | XAMPP/Apache atau server PHP | Menjalankan halaman dan endpoint PHP pada mesin pengembang |

Aplikasi menggunakan halaman HTML dan JavaScript biasa, bukan pola React single-page application. File HTML/CSS/JavaScript dapat dimuat browser, sementara proses yang membutuhkan penyimpanan data tetap harus mendapatkan respons dari API.

<a id="bagian-1-3"></a>
## 1.3 Pembagian Peran Komponen pada Satu Transaksi

Pada pengajuan pengaduan, misalnya, browser menyediakan formulir dan memeriksa kelengkapan data. JavaScript mengirim data melalui HTTP. Endpoint PHP memeriksa sesi, lalu controller menangani validasi dan pemrosesan laporan. Bila proses penyimpanan berhasil, server memberikan respons yang dibaca browser untuk menampilkan notifikasi.

```mermaid
flowchart LR
  A[Pengguna atau Admin] --> B[Halaman HTML dan JavaScript]
  B -->|HTTP request JSON / FormData| C[Endpoint backend/api]
  C --> D[Middleware dan Controller PHP]
  D <--> E[(MySQL)]
  D -->|Respons HTTP / JSON| B
  B --> F[Perbarui tampilan / notifikasi]
```

Alur ini juga menjelaskan alasan validasi dilakukan di dua sisi: validasi browser membantu pengguna memperbaiki input lebih cepat, sedangkan pemeriksaan server tetap diperlukan karena request HTTP dapat dikirim tanpa melalui antarmuka website.

<a id="bagian-1-4"></a>
## 1.4 Batasan Komponen dan Prasyarat Operasi

Agar fitur dapat digunakan, diperlukan browser dengan JavaScript aktif, server PHP yang dapat dihubungi, serta koneksi database yang berfungsi. Fitur foto membutuhkan konfigurasi upload/penyimpanan gambar yang sesuai. Dukungan format file pada HTML (`accept`) tidak otomatis berarti format tersebut dapat diproses oleh server.

Saat halaman bisa dibuka tetapi data tidak muncul, penyebabnya tidak selalu pada tampilan. Pemeriksaan harus dimulai dari request di browser, status respons HTTP, middleware/controller yang dilalui, dan koneksi ke sumber data. Hal ini menjadi prinsip dasar pemeliharaan sistem.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-2"></a>
# BAB II — ARSITEKTUR DAN MEKANISME KERJA SISTEM

<a id="bagian-2-1"></a>
## 2.1 Model Arsitektur Client–Server

FITK SIBER AHSAN menggunakan arsitektur web berbasis **client–server**. Halaman HTML, CSS, dan JavaScript dijalankan di browser, sedangkan operasi yang membutuhkan data atau hak akses diteruskan ke API PHP. Backend menangani pemeriksaan sesi, pemrosesan permintaan, dan akses MySQL. Hasil permintaan diberikan kepada frontend sebagai respons HTTP, umumnya berisi JSON.

```mermaid
flowchart LR
    P[Browser pengguna dan admin] --> FE[HTML CSS dan JavaScript]
    FE -->|fetch dan HTTP request| API[backend/api/*.php]
    API --> MW[Middleware sesi dan hak akses]
    MW --> CT[Controller PHP]
    CT --> MD[Model dan helper]
    MD <--> DB[(MySQL)]
    CT -->|HTTP status dan JSON| FE
    FE --> UI[Render data atau notifikasi]
```

Komponen backend disusun menurut perannya, bukan setiap request selalu melalui semua komponen. Request publik tidak selalu membutuhkan pemeriksaan sesi, sedangkan request privat harus melewati mekanisme autentikasi dan otorisasi sesuai endpoint.

<a id="bagian-2-2"></a>
## 2.2 Alur Request–Response

1. Browser memuat dokumen HTML dan aset terkait; JavaScript memasang *event listener* ke form, tombol, filter, dan navigasi.
2. Setelah aksi pengguna, script memvalidasi data dasar dan membuat request melalui helper `api.js`, menggunakan JSON untuk data terstruktur atau `FormData` untuk unggahan foto.
3. Endpoint pada `backend/api/` memilih proses berdasarkan HTTP method, menjalankan middleware yang diperlukan, dan meneruskan pekerjaan ke controller.
4. Controller memeriksa konteks request, menggunakan helper atau model, dan membaca/menulis data melalui koneksi MySQL bila diperlukan.
5. Backend mengembalikan status HTTP dan payload respons; frontend memilih tampilan sukses, error, loading, empty, atau navigasi berdasarkan hasil tersebut.

**Contoh konkret:** pada `backend/api/pengaduan.php`, request `GET` memanggil `listFasilitas()`, sedangkan `POST` memanggil `BuatPengaduan()` setelah `AuthMiddleware::handle()`. Karena itu endpoint yang sama dapat memiliki dua kegunaan berbeda, bergantung pada metodenya.

<a id="bagian-2-3"></a>
## 2.3 Mekanisme Sesi dan Peran

Sistem menyediakan akun pengguna dan admin. Status login sesungguhnya diperiksa pada sisi backend melalui PHP Session; data profil di `localStorage` hanya membantu menampilkan nama atau inisial pada UI. Akses admin harus melalui pemeriksaan peran pada server, bukan semata-mata karena halaman dashboard admin dapat dibuka melalui URL.

```mermaid
sequenceDiagram
    actor Pengguna
    participant Browser as Browser dan api.js
    participant Login as API Login PHP
    participant Auth as AuthController
    participant DB as MySQL
    Pengguna->>Browser: Masukkan email dan password
    Browser->>Login: POST kredensial
    Login->>Auth: Validasi dan autentikasi
    Auth->>DB: Periksa akun dan role
    DB-->>Auth: Data akun atau tidak ditemukan
    Auth-->>Browser: Status dan pesan; sesi bila berhasil
    Browser-->>Pengguna: Masuk dashboard atau tampilkan error
```

Diagram ini menunjukkan hubungan proses. Nama parameter serta bentuk payload lengkap didokumentasikan pada BAB VI dan harus selalu disesuaikan dengan source code versi rilis.

<a id="bagian-2-4"></a>
## 2.4 Data, File, dan Penyimpanan

**MySQL** menyimpan data akun, fasilitas, pengaduan, komentar, suara, dan penanganan. Bukti foto dikirim dari browser ke backend dan diproses oleh alur upload; informasi alamat/path foto kemudian dikaitkan dengan pengaduan. Apabila digunakan penyimpanan gambar eksternal, konfigurasi layanan tersebut berada di sisi server dan tidak ditaruh di JavaScript publik.

Pada tampilan dashboard, foto dibaca dari alamat yang diberikan API; `object-fit: cover` hanya mengatur pemotongan gambar dalam card. Perubahan orientasi fisik gambar harus dicek pada hasil penyimpanan atau pengolahan gambar, bukan otomatis dianggap efek CSS.

<a id="bagian-2-5"></a>
## 2.5 Ketergantungan dan Titik Kegagalan

Sistem bergantung pada ketersediaan browser, koneksi HTTP, backend PHP, koneksi MySQL, dan layanan penyimpanan foto sesuai konfigurasi. Sebagai contoh, halaman statis dapat tampil ketika API gagal, tetapi pengiriman pengaduan tidak dapat dinyatakan berhasil tanpa respons server yang sesuai. Error koneksi, error validasi, dan error internal server perlu ditangani sebagai kondisi berbeda.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-3"></a>
# BAB III — STRUKTUR DIREKTORI DAN KOMPONEN PROGRAM

<a id="bagian-3-1"></a>
## 3.1 Susunan Direktori yang Relevan

Berikut struktur **komponen inti yang telah teridentifikasi**, bukan inventaris final setiap file dalam repositori.

```text
pengaduan_fasilitas_fakultas/
├── frontend/
│   ├── register.html
│   ├── login.html
│   ├── login-admin.html
│   ├── dashboard.html
│   ├── dashboard-admin.html
│   ├── buat-pengaduan.html
│   ├── detail-pengaduan.html
│   ├── riwayat-pengaduan.html
│   ├── css/
│   │   ├── dashboard.css
│   │   ├── buat-pengaduan.css
│   │   └── skeleton.css
│   ├── javascript/
│   │   ├── api.js
│   │   ├── register.js
│   │   ├── login-admin.js
│   │   ├── dashboard.js
│   │   ├── dashboard-admin.js
│   │   ├── buat-pengaduan.js
│   │   ├── detail-pengaduan.js
│   │   ├── detail-pengaduan-vote.js
│   │   └── detail-pengaduan-komentar.js
│   └── img/
├── backend/
│   ├── api/
│   │   ├── login.php
│   │   ├── login_admin.php
│   │   ├── dashboard_admin.php
│   │   └── pengaduan.php
│   ├── app/
│   │   ├── Controllers/
│   │   │   ├── AuthController.php
│   │   │   ├── DashboardAdminController.php
│   │   │   └── PengaduanController.php
│   │   ├── Middleware/
│   │   │   ├── AuthMiddleware.php
│   │   │   └── AdminMiddleware.php
│   │   ├── Models/
│   │   │   └── User.php
│   │   ├── Validators/
│   │   │   └── AuthValidator.php
│   │   └── Helpers/
│   │       ├── response.php
│   │       ├── session.php
│   │       └── password.php
│   └── config/
│       └── database.php
├── database/
│   └── pengaduan_fasilitas_fakultasDB.sql
├── .env.example
└── README.md
```

Beberapa halaman dan endpoint lain dapat tersedia dalam repositori. Struktur di atas sengaja menonjolkan komponen yang hubungan teknisnya telah dibahas dalam dokumentasi, sehingga tidak menebak kelengkapan seluruh direktori.

<a id="bagian-3-2"></a>
## 3.2 Peran Folder dan Hubungannya

| Lokasi | Isi dan tanggung jawab | Hubungan dengan komponen lain |
|---|---|---|
| `frontend/*.html` | Dokumen halaman dan struktur elemen pengguna | Memuat stylesheet dan script halaman |
| `frontend/css/` | Aturan visual, responsivitas, dan state antarmuka | Menggunakan selector yang dirujuk HTML dan JS |
| `frontend/javascript/` | Logika interaksi dan rendering | Memanggil fungsi dari `api.js` dan memodifikasi DOM |
| `frontend/javascript/api.js` | Helper komunikasi API dan penyatuan penanganan respons | Menentukan URL yang dipanggil ke `backend/api/` |
| `backend/api/` | Titik masuk HTTP | Memeriksa metode request dan meneruskan ke controller/middleware |
| `backend/app/Middleware/` | Pengecekan akses sebelum operasi tertentu | Melindungi controller sesuai kondisi sesi/role |
| `backend/app/Controllers/` | Pemrosesan fitur sesuai request | Menggunakan model/helper dan koneksi database |
| `backend/app/Models/` | Akses data domain tertentu | Berhubungan dengan tabel di MySQL |
| `backend/app/Validators/` | Pemeriksaan input server | Dipanggil dalam alur autentikasi yang relevan |
| `backend/config/database.php` | Koneksi dan konfigurasi database | Menyediakan koneksi bagi endpoint/controller |
| `database/` | Struktur SQL yang digunakan saat menyiapkan basis data | Dasar identifikasi tabel dan relasi data |

<a id="bagian-3-3"></a>
## 3.3 Struktur Halaman dan Script Penting

| Modul | Halaman / script | Keterangan |
|---|---|---|
| Registrasi | `register.html`, `register.js` | Form nama, email, password, pemeriksaan input, submit, pesan hasil |
| Login pengguna | `login.html` dan script login | Autentikasi pengguna dan navigasi setelah respons |
| Login admin | `login-admin.html`, `login-admin.js` | Form admin, validasi, request login admin, status autentikasi |
| Dashboard pengguna | `dashboard.html`, `dashboard.js`, `dashboard.css` | Daftar, pencarian, status, pagination, detail, placeholder foto |
| Pengajuan laporan | `buat-pengaduan.html`, `buat-pengaduan.js`, `buat-pengaduan.css` | Form, pilihan fasilitas, unggah foto, notifikasi hasil |
| Detail laporan | `detail-pengaduan.html`, `detail-pengaduan.js` | Detail laporan berdasarkan ID dari URL |
| Voting | `detail-pengaduan-vote.js` | Aksi suara dan pembaruan perhitungan pada tampilan |
| Komentar | `detail-pengaduan-komentar.js` | Daftar komentar dan pengiriman komentar |
| Riwayat | `riwayat-pengaduan.html` dan script terkait | Daftar pengaduan yang berkaitan dengan sesi pengguna |
| Dashboard admin | `dashboard-admin.html`, `dashboard-admin.js` | Ringkasan, daftar pengaduan, pengurutan dan pagination |

<a id="bagian-3-4"></a>
## 3.4 Contoh Keterkaitan Kode Antarlapisan

Endpoint `backend/api/pengaduan.php` menerima dua metode request. Pada `GET`, endpoint memanggil `listFasilitas()`; pada `POST`, endpoint memanggil `BuatPengaduan()` melalui `PengaduanController`, setelah pemeriksaan `AuthMiddleware`. Potongan alur berikut merupakan contoh **dari kode endpoint yang tersedia**:

```php
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    AuthMiddleware::handle();
    $controller = new PengaduanController($conn);
    $controller->listFasilitas();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    errorResponse('Method tidak diizinkan', 405);
}

AuthMiddleware::handle();
$controller = new PengaduanController($conn);
$controller->BuatPengaduan();
```

Dari sini dapat ditelusuri hubungan: halaman pengaduan → helper API → `pengaduan.php` → middleware → controller → data fasilitas atau proses penyimpanan laporan. Contoh ini sekaligus menunjukkan bahwa endpoint merupakan *entry point*, sedangkan logika pemrosesan utamanya tidak seluruhnya berada di file API.

Pada dashboard pengguna, fungsi `getFotoURL()` mengubah path gambar dari respons API menjadi URL yang dapat digunakan elemen `<img>`. Jika respons sudah berisi URL lengkap, script memakai URL tersebut secara langsung; jika data tidak menyediakan foto, gambar placeholder digunakan. Fungsi ini berhubungan dengan penyediaan alamat foto dari backend, bukan proses mengubah orientasi gambar.

<a id="bagian-3-5"></a>
## 3.5 Aturan Perubahan dan Pemeliharaan Source Code

Perubahan nama `id` HTML harus dicocokkan dengan `getElementById()` dalam JavaScript. Perubahan class perlu diperiksa pada CSS dan pemanggilan `classList`. Perubahan parameter atau struktur JSON endpoint harus diselaraskan dengan helper di `api.js`. Jika terdapat perubahan field database, kontrak API dan rendering halaman yang bergantung pada field tersebut juga perlu ditinjau.

Dengan pemisahan ini, penelusuran bug dapat dimulai dari lokasi yang paling relevan: CSS untuk layout, JavaScript untuk interaksi, endpoint/controller untuk pemrosesan, serta database untuk penyimpanan atau relasi data.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-4"></a>
# BAB IV — PERSIAPAN LINGKUNGAN DAN INSTALASI LOKAL

<a id="bagian-4-1"></a>
## 4.1 Prasyarat dan Berkas Konfigurasi

Untuk menjalankan sistem secara lokal dibutuhkan **PHP**, **MySQL**, browser modern, dan source code repositori. XAMPP dapat digunakan karena menyediakan Apache, PHP, dan MySQL/MariaDB dalam satu paket. Berdasarkan `README.md` proyek, **tidak diperlukan `npm install` atau Docker untuk jalur setup lokal utama**.

| Komponen | Kebutuhan | Pemeriksaan awal |
|---|---|---|
| Kode aplikasi | Repository Git | Folder `frontend/`, `backend/`, dan `database/` tersedia |
| Server aplikasi | PHP native / Apache XAMPP | PHP dapat menjalankan endpoint di `backend/api/` |
| Database | MySQL yang kompatibel | Server database aktif dan dapat diakses |
| Pengaturan lingkungan | `.env` dari `.env.example` | Host, port, nama DB, dan kredensial sudah disesuaikan |
| Browser | Chrome, Edge, Firefox, atau Safari modern | HTML, CSS, JavaScript, dan request HTTP berjalan |

<a id="bagian-4-2"></a>
## 4.2 Mengambil Source Code

```bash
git clone https://github.com/kykok18/pengaduan_fasilitas_fakultas.git
cd pengaduan_fasilitas_fakultas
```

Untuk serah terima, periksa commit atau tag versi rilis yang digunakan agar dokumen sesuai source code. Hindari melakukan perubahan langsung pada versi produksi tanpa pengujian.

<a id="bagian-4-3"></a>
## 4.3 Menyiapkan Database

1. Jalankan MySQL dari XAMPP atau server database lokal.
2. Buka phpMyAdmin atau klien MySQL pilihan pengembang.
3. Buat database bernama `pengaduan_fasilitas_fakultasDB`.
4. Impor berkas `database/pengaduan_fasilitas_fakultasDB.sql`.
5. Periksa apakah tabel berhasil terbentuk dan foreign key yang diperlukan tersedia.

Contoh pembuatan database melalui SQL:

```sql
CREATE DATABASE IF NOT EXISTS pengaduan_fasilitas_fakultasDB;
```

Data contoh dari dump tidak boleh diasumsikan merupakan seluruh data terbaru dari server produksi.

<a id="bagian-4-4"></a>
## 4.4 Mengatur Environment

Salin `.env.example` pada root proyek menjadi `.env`, kemudian sesuaikan nilainya dengan server lokal. Contoh *nilai pengembangan*, bukan kredensial aktual:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_NAME=pengaduan_fasilitas_fakultasDB
APP_ENV=local
```

**Perhatian penting:** README menulis `DB_USER`, sedangkan contoh konfigurasi dan pembacaan pada kode backend yang pernah diperiksa menggunakan `DB_USERNAME`. Gunakan **nama yang benar-benar dibaca `backend/config/database.php` pada commit rilis**. Nilai `.env` tidak boleh dikirim ke repositori publik atau dilampirkan sebagai bukti tugas.

<a id="bagian-4-5"></a>
## 4.5 Menjalankan dengan XAMPP

1. Tempatkan folder proyek pada `C:\xampp\htdocs\pengaduan_fasilitas_fakultas`.
2. Jalankan Apache dan MySQL di XAMPP Control Panel.
3. Pastikan `.env` dan database telah disiapkan.
4. Buka `http://localhost/pengaduan_fasilitas_fakultas/frontend/login.html`.
5. Coba halaman registrasi, login, dan pemuatan data dari API dengan akun uji yang memang tersedia.

<a id="bagian-4-6"></a>
## 4.6 Menjalankan dengan PHP Built-in Server

Dari root direktori proyek:

```bash
php -S localhost:8000
```

Buka `http://localhost:8000/frontend/login.html`. Endpoint dapat dicek dengan mengakses `http://localhost:8000/backend/api/login.php`; respons yang bukan halaman HTML bukan berarti endpoint rusak—hasilnya bergantung pada metode HTTP dan aturan API.

<a id="bagian-4-7"></a>
## 4.7 Verifikasi Awal dan Masalah Umum

| Kondisi | Langkah pemeriksaan |
|---|---|
| Halaman `404` | Pastikan URL, nama folder, dan server berjalan dari root proyek yang benar |
| `500` pada endpoint | Cek log PHP, konfigurasi `.env`, serta koneksi MySQL |
| Login gagal padahal akun benar | Cek status request, respons API, sesi/cookie, dan sumber data akun |
| Data dashboard tidak muncul | Cek tab Network, URL API, status HTTP, dan respons JSON |
| Foto gagal diunggah | Cek batas ukuran, MIME file, ekstensi PHP/image library, dan izin penyimpanan |
| Hanya halaman statis yang tampil | Pastikan backend dan DB juga hidup, bukan hanya frontend |

Langkah-langkah ini merupakan prosedur instalasi yang dapat diikuti; **belum menjadi bukti bahwa instalasi telah berhasil pada setiap perangkat**.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-5"></a>
# BAB V — IMPLEMENTASI FITUR DAN ALUR PEMROSESAN DATA

<a id="bagian-5-1"></a>
## 5.1 Mekanisme Umum Fitur

Sebagian besar fitur mengikuti pola berikut:

```mermaid
flowchart TD
  A[Interaksi pengguna di browser] --> B[Validasi dan event JavaScript]
  B --> C{Input awal sesuai?}
  C -- Tidak --> D[Pesan kesalahan pada form]
  C -- Ya --> E[Permintaan HTTP melalui api.js]
  E --> F[Endpoint PHP dan pemeriksaan sesi/akses]
  F --> G[Controller melakukan operasi]
  G <--> H[(MySQL dan/atau penyimpanan foto)]
  G --> I[Respons HTTP / JSON]
  I --> J{Hasil?}
  J -- Berhasil --> K[Perbarui data/tampilan atau navigasi]
  J -- Gagal --> L[Tampilkan kesalahan yang sesuai]
```

Penjelasan berikut membahas keterkaitan semua lapisan yang relevan, tetapi tidak menggantikan dokumentasi detail endpoint dan basis data pada bab khusus.

<a id="bagian-5-2"></a>
## 5.2 Registrasi Akun

**Komponen utama:** `register.html`, `register.js`, `api.js`, endpoint registrasi PHP, `AuthController.php`, `AuthValidator.php`, `User.php`, tabel `users`.

Pengguna mengisi nama lengkap, email, password, dan konfirmasi password. Pada browser, script registrasi melakukan pemeriksaan isi field melalui event `input` dan `blur`, serta mengulangi validasi saat form disubmit. Pesan kesalahan ditampilkan di dekat field dan tombol dapat dinonaktifkan ketika terdapat input yang belum sesuai. Script juga mengelola loading, pesan kegagalan, dan navigasi setelah respons berhasil.

Setelah data awal valid, `apiRegister()` mengirim request ke backend. Pada sisi server, alur autentikasi memakai komponen controller/validator dan model akun untuk memeriksa permintaan serta memproses pendaftaran. Akun yang disetujui disimpan di MySQL melalui komponen akses data. Password harus diperlakukan sebagai data rahasia; penyimpanan password merupakan urusan server dan tidak boleh dilakukan sebagai teks biasa di storage browser.

```mermaid
sequenceDiagram
  actor U as Pengguna
  participant FE as register.js
  participant API as API Registrasi PHP
  participant BE as AuthController / Validator
  participant DB as MySQL
  U->>FE: Isi dan kirim formulir
  FE->>FE: Periksa nama, email, password
  FE->>API: Request registrasi (JSON)
  API->>BE: Proses permintaan
  BE->>DB: Periksa dan simpan akun jika valid
  DB-->>BE: Hasil operasi
  BE-->>FE: Status dan pesan respons
  FE-->>U: Notifikasi / pindah ke login
```

**Ketentuan implementasi:** kesalahan format nama atau email hendaknya muncul sebagai validasi field, bukan disamakan dengan server error. Jika server menolak email yang sudah terdaftar, frontend harus mengolah informasi tersebut tanpa menyatakan registrasi berhasil.

<a id="bagian-5-3"></a>
## 5.3 Login Pengguna dan Login Admin

**Komponen:** `login.html`, `login-admin.html`, script masing-masing halaman, `api.js`, `login.php`, `login_admin.php`, `AuthController.php`, middleware/sesi, tabel `users`.

Browser menerima email dan password, melakukan validasi awal, kemudian mengirim request. Server memeriksa kecocokan kredensial; untuk admin, kewenangan juga harus sesuai dengan role. Setelah login berhasil, status autentikasi dipertahankan melalui PHP Session. Frontend menggunakan informasi profil untuk tampilan dan mengarahkan pengguna ke halaman sesuai akses.

Kondisi yang perlu dibedakan oleh halaman login adalah: input belum valid, kredensial tidak sesuai, role tidak memiliki izin, server mengalami kesalahan, dan perangkat kehilangan koneksi. Dalam alur login admin yang sebelumnya diperiksa, respons autentikasi gagal dapat berupa HTTP `401` dan role tidak sesuai dapat berupa HTTP `403`; penanganan akhir tetap mengikuti respons endpoint yang dipanggil.

Data profil yang disimpan sementara di `localStorage` bukan sumber kebenaran untuk akses admin. Ketika halaman dashboard meminta data, server perlu memastikan sesi dan role melalui middleware.

<a id="bagian-5-4"></a>
## 5.4 Dashboard Pengguna

**Komponen:** `dashboard.html`, `dashboard.js`, `api.js`, endpoint dashboard pengguna, data pengaduan, fasilitas, serta jumlah interaksi.

Dashboard menampilkan daftar pengaduan berupa kartu yang berisi foto, judul, kategori, lokasi, tanggal, status, dan jumlah voting/komentar. JavaScript mengirim parameter halaman, kata pencarian, atau filter yang dibutuhkan untuk mengambil data dari backend; backend mengambil data yang sesuai dari MySQL dan mengembalikannya dalam bentuk yang bisa diproses browser.

Pada `dashboard.js`, `LIMIT` ditetapkan **5 data per halaman**. Halaman mengelola status `semua`, `diajukan`, `diproses`/“Dalam Perbaikan”, dan `selesai`; daftar dapat dicari dan dipaginasi. JavaScript membangun kartu dari respons, melakukan *escaping* teks untuk mencegah data ditafsirkan sebagai HTML, dan membuka detail melalui parameter `id_pengaduan`.

```javascript
// Potongan pola penampilan gambar pada dashboard.
const foto = item.foto
    ? escapeHTML(getFotoURL(item.foto))
    : 'img/foto-placeholder.png';

// Setelah elemen gambar tersedia:
gambarCard.src = foto;
```

CSS `object-fit: cover` menyesuaikan tampilan foto di kotak kartu, bukan memutar orientasi berkas. Jika gambar terlihat miring, URL foto yang dikirim backend perlu diperiksa terlebih dahulu sebelum mengubah CSS.

Dashboard membedakan loading, error, belum ada pengaduan (*empty*), dan pencarian/filter tanpa hasil (*not found*). Pemisahan ini penting karena “belum ada data” tidak sama dengan “server gagal”.

<a id="bagian-5-5"></a>
## 5.5 Logout Pengguna

**Komponen:** menu logout dan modal konfirmasi di browser, helper logout dalam `api.js`, endpoint logout PHP, PHP Session.

Ketika pengguna mengonfirmasi keluar, frontend mengirim permintaan logout. Backend mengakhiri sesi autentikasi yang berkaitan dengan pengguna. Setelah server menyatakan operasi berhasil, antarmuka membersihkan informasi profil sementara dan mengalihkan pengguna ke halaman login. Menghapus `localStorage` saja tidak cukup untuk mengakhiri PHP Session; karena itu alur logout tetap membutuhkan server.

Jika request gagal, UI sebaiknya menampilkan keadaan gagal dan memungkinkan pengguna mencoba kembali, bukan langsung menganggap sesi berhasil ditutup.

<a id="bagian-5-6"></a>
## 5.6 Pembuatan Pengaduan dan Unggah Bukti Foto

**Komponen:** `buat-pengaduan.html`, `buat-pengaduan.js`, `api.js`, `backend/api/pengaduan.php`, `PengaduanController.php`, `AuthMiddleware.php`, tabel `pengaduan` dan `fasilitas`, serta layanan penyimpanan foto yang dikonfigurasi backend.

Form berisi judul, fasilitas, lokasi, deskripsi, dan bukti foto. Daftar fasilitas diambil dari backend; pilihan fasilitas disimpan sebagai ID. Script memeriksa field wajib, panjang data, jenis file, dan batas ukuran sebelum mengirim data melalui `FormData`.

Pada HTML, format yang ditampilkan untuk bukti foto adalah JPEG/JPG, PNG, WebP, HEIC/HEIF dengan batas **10 MB**. Pemeriksaan file di browser tidak menggantikan validasi MIME/ukuran di server. Pada controller pengaduan, pemrosesan gambar dapat menggunakan pustaka server yang berbeda menurut format, termasuk kebutuhan dukungan Imagick untuk HEIC/HEIF. Karena itu penerimaan file oleh browser belum menjamin unggahan berhasil di server.

```mermaid
sequenceDiagram
  actor U as Pengguna
  participant FE as buat-pengaduan.js
  participant API as pengaduan.php
  participant BE as AuthMiddleware / PengaduanController
  participant FS as Penyimpanan Foto
  participant DB as MySQL
  U->>FE: Lengkapi form dan pilih foto
  FE->>FE: Validasi data dan file
  FE->>API: POST FormData
  API->>BE: Periksa sesi dan proses pengaduan
  BE->>FS: Validasi, olah, dan simpan foto
  FS-->>BE: Hasil/path foto
  BE->>DB: Simpan data pengaduan
  DB-->>BE: Hasil penyimpanan
  BE-->>FE: Respons berhasil/gagal
  FE-->>U: Notifikasi hasil
```

Alur penyimpanan foto dan data laporan harus menjaga konsistensi. Ketika server menolak foto, frontend tidak boleh menampilkan “pengaduan berhasil” hanya karena request telah dikirim.

<a id="bagian-5-7"></a>
## 5.7 Detail Pengaduan

**Komponen:** `detail-pengaduan.html`, `detail-pengaduan.js`, helper API detail, endpoint detail terkait, data pengaduan dan interaksi.

Ketika pengguna memilih kartu dashboard, browser berpindah ke `detail-pengaduan.html?id_pengaduan=...`. Script mengambil ID dari query string dan mengirim permintaan ke backend. Server mengambil detail pengaduan terkait, termasuk data yang dapat ditampilkan menurut sesi dan aturan akses yang berlaku. Frontend kemudian mengisi judul, lokasi, kategori, tanggal, foto, deskripsi, status, jumlah suara, dan area komentar.

ID harus diperiksa sebelum digunakan. Apabila ID tidak valid, data tidak ditemukan, atau API gagal, halaman menampilkan state yang sesuai. Detail pengaduan tidak boleh dibuat hanya dari isi kartu yang tersimpan di browser karena data server bisa berubah setelah kartu dimuat.

<a id="bagian-5-8"></a>
## 5.8 Upvote dan Downvote

**Komponen:** `detail-pengaduan-vote.js`, endpoint voting, data voting (tabel `vote`).

Tombol voting pada halaman detail mengirim interaksi pengguna melalui API. Pada sisi backend, permintaan harus dikaitkan dengan sesi pengguna dan pengaduan yang dituju. Server menentukan apakah operasi suara dapat diterima dan bagaimana nilai suara dicatat. Setelah respons diterima, JavaScript memperbarui angka dan keadaan tombol berdasarkan data yang dinyatakan berhasil oleh server.

Hal yang perlu diperhatikan dalam integrasi adalah mencegah angka pada UI tampak berubah permanen ketika server sebenarnya menolak permintaan. Aturan apakah pengguna boleh mengganti atau membatalkan vote ditentukan oleh implementasi server dan didokumentasikan lebih rinci bersama endpoint terkait.

<a id="bagian-5-9"></a>
## 5.9 Komentar Pengaduan

**Komponen:** `detail-pengaduan-komentar.js`, endpoint komentar, tabel `komentar` dan data pengguna.

Daftar komentar diambil dari server dan ditampilkan pada detail pengaduan. Saat pengguna mengirim komentar, browser memeriksa input lalu mengirim permintaan. Server memvalidasi sesi dan isi komentar sebelum menyimpan data. Respons kemudian digunakan untuk memperbarui daftar komentar atau menampilkan pesan kesalahan.

Teks komentar berasal dari input pengguna, sehingga proses render tidak boleh langsung menyisipkan HTML yang tidak dipercaya. Di sisi server, pemeriksaan kepemilikan sesi dan keterkaitan komentar dengan pengaduan tetap wajib dilakukan.

<a id="bagian-5-10"></a>
## 5.10 Riwayat Pengaduan

**Komponen:** `riwayat-pengaduan.html`, script halaman riwayat, helper `apiGetRiwayat()`, endpoint `riwayat.php`, tabel `pengaduan`.

Halaman riwayat mengambil laporan yang terkait dengan pengguna sedang masuk. Backend menggunakan identitas sesi untuk menentukan data mana yang boleh dikembalikan, bukan hanya mempercayai identitas yang dikirim dari `localStorage`. Browser menampilkan data, status, dan tautan menuju detail; bila data kosong, halaman menunjukkan keadaan tanpa riwayat yang berbeda dari kegagalan request.

<a id="bagian-5-11"></a>
## 5.11 Dashboard Admin

**Komponen:** `dashboard-admin.html`, `dashboard-admin.js`, `login-admin.js`, `backend/api/dashboard_admin.php`, `DashboardAdminController.php`, dan `AdminMiddleware.php`.

Login admin berlangsung melalui jalur khusus. Setelah sesi dan role sesuai, halaman Dashboard Admin memanggil data pengaduan dan informasi ringkasan dari backend. Pada frontend, `dashboard-admin.js` menangani daftar, urutan terbaru/terlama, status, jumlah data per halaman, serta pagination. Status `diproses` ditampilkan kepada pengguna sebagai **Dalam Perbaikan**.

Pada sisi backend, middleware admin perlu memastikan bahwa permintaan hanya dilayani kepada akun yang berwenang. Pengambilan data dan perhitungan informasi dashboard berlangsung di controller dan sumber data yang relevan. Penentuan hak akses tidak boleh hanya mengandalkan halaman `dashboard-admin.html` tersembunyi dari navigasi umum.

Dokumen ini **tidak menyatakan** verifikasi admin, penyelesaian pengaduan, riwayat penanganan admin, dan detail admin sebagai satu rangkaian fitur akhir yang sudah lengkap, karena kelengkapan implementasi lintas lapisan tersebut masih harus dikonfirmasi pada rilis yang didokumentasikan.

<a id="bagian-5-12"></a>
## 5.12 Ketergantungan Data Antarfitur

| Proses | Data yang terlibat | Dampak ke modul lain |
|---|---|---|
| Registrasi dan login | `users` | Identitas pengguna dan hak akses |
| Membuat pengaduan | `pengaduan`, `fasilitas`, identitas pengguna, foto | Dashboard, detail, dan riwayat pengaduan |
| Perubahan status laporan | `pengaduan`/data penanganan terkait | Label status di dashboard dan detail |
| Voting | `vote`, identitas pengaduan dan pengguna | Jumlah suara pada kartu dan detail |
| Komentar | `komentar`, pengaduan, pengguna | Daftar dan jumlah komentar |
| Dashboard admin | Data pengaduan dan status terkait | Rekap dan penyajian data administrasi |

Hubungan ini menjelaskan mengapa perubahan struktur data harus dipertimbangkan lintas komponen: perubahan field JSON dari server dapat memengaruhi beberapa halaman sekaligus.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-6"></a>
# BAB VI — DOKUMENTASI ENDPOINT API

<a id="bagian-6-1"></a>
## 6.1 Prinsip Kontrak API

Frontend berkomunikasi dengan endpoint PHP pada direktori `backend/api/`. HTTP method menyatakan operasi yang diminta, sedangkan status HTTP dan payload menentukan hasil yang diterima browser. Beberapa request memakai JSON dan request pengaduan dengan foto memakai `multipart/form-data` melalui `FormData`. Untuk endpoint yang membutuhkan autentikasi, browser harus mengirim sesi yang berlaku sesuai konfigurasi API.

Contoh konseptual pemanggilan endpoint dari browser:

```javascript
const response = await fetch(url, {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const body = await response.json();
```

Potongan di atas **ilustrasi**; penggunaan helper aktual, nama field, dan format pesan berbeda menurut endpoint serta versi `api.js`.

<a id="bagian-6-2"></a>
## 6.2 Inventaris Endpoint Utama

Tabel berikut berisi endpoint utama yang pernah diidentifikasi dari kode frontend/backend. Kolom yang membutuhkan pemeriksaan langsung pada versi rilis ditandai agar tidak menebak kontrak lengkap.

| Endpoint di `backend/api/` | Metode | Fungsi | Kebutuhan akses / catatan |
|---|---|---|---|
| `registrasi.php` | POST | Membuat akun | Publik; validasi data dan email unik di server |
| `login.php` | POST | Login pengguna | Publik; memverifikasi kredensial dan sesi |
| `login_admin.php` | POST | Login admin | Publik saat login; hasil bergantung role |
| `logout.php` | POST | Mengakhiri sesi | Sesi login yang masih relevan |
| `dashboard.php` | GET | Mengambil data dashboard pengguna | Request privat; cek parameter filter/pagination aktual |
| `dashboard_admin.php` | GET | Mengambil ringkasan dan daftar admin | Memerlukan otorisasi admin |
| `pengaduan.php` | GET | Mendapatkan pilihan fasilitas | Pada endpoint yang diperiksa: `AuthMiddleware::handle()` |
| `pengaduan.php` | POST | Membuat pengaduan dan menerima foto | Pada endpoint yang diperiksa: `AuthMiddleware::handle()` |
| `riwayat.php` | GET | Riwayat pengaduan pengguna | Sesuai sesi dan filter pemilik pada backend |
| `landing.php` | GET | Data landing page | Periksa akses sesuai implementasi |
| `User.php` | GET | Data profil pengguna | Periksa penamaan huruf besar-kecil pada server rilis |

Endpoint detail pengaduan, voting, dan komentar juga diakses dari script fitur terkait, namun **nama route, metode, dan parameter spesifik perlu dicocokkan kembali dengan `api.js` serta file `backend/api/` versi rilis** sebelum tabel kontrak final ditandatangani. Jangan menyamakan nama fungsi JavaScript dengan nama file API tanpa verifikasi.

<a id="bagian-6-3"></a>
## 6.3 Contoh Kontrak Endpoint Pengaduan yang Terverifikasi

Pada `backend/api/pengaduan.php`, dua metode yang diizinkan adalah `GET` dan `POST`; selain itu endpoint mengembalikan status **405 Method Not Allowed** dan mengirim header `Allow: GET, POST`.

| Operasi | Method | Entry point | Controller yang dipanggil |
|---|---|---|---|
| Daftar fasilitas | GET | `backend/api/pengaduan.php` | `PengaduanController::listFasilitas()` |
| Buat pengaduan | POST | `backend/api/pengaduan.php` | `PengaduanController::BuatPengaduan()` |

**Alur POST:** `FormData` dari frontend → autentikasi middleware → validasi/pemrosesan file pada controller → penyimpanan laporan → respons server → notifikasi di browser. Kode upload dapat memerlukan pemroses format HEIC/HEIF pada server, sehingga dukungan format harus diuji pada lingkungan rilis, bukan disimpulkan hanya dari atribut HTML `accept`.

<a id="bagian-6-4"></a>
## 6.4 Status HTTP dan Penanganannya

| Status | Arti umum | Penanganan yang sesuai |
|---|---|---|
| `200` / `201` | Operasi berhasil | Tampilkan data atau status berhasil sesuai kontrak |
| `400` | Request tidak sesuai validasi | Tampilkan informasi kesalahan input yang relevan |
| `401` | Belum terautentikasi atau kredensial tidak sesuai | Tampilkan pesan login yang benar / alihkan sesuai konteks |
| `403` | Tidak mempunyai hak akses | Jangan membuka data privat atau halaman admin |
| `404` | Resource tidak ditemukan | Tampilkan state tidak ditemukan |
| `405` | Metode HTTP tidak diizinkan | Periksa method yang digunakan |
| `409` | Konflik data, misalnya email sudah digunakan | Tampilkan pesan konflik yang spesifik |
| `500` | Kesalahan internal server | Tampilkan pesan kegagalan; periksa log backend |

Tabel ini adalah panduan membaca **kategori status**, bukan klaim bahwa setiap endpoint pasti mengembalikan seluruh status di atas. Misalnya status `401` pada kredensial admin salah perlu ditampilkan sebagai autentikasi gagal, bukan sebagai `500`.

<a id="bagian-6-5"></a>
## 6.5 Checklist Pemutakhiran Kontrak API

Untuk setiap endpoint sebelum rilis, catat: method, URL, jenis payload, field wajib/opsional, kebutuhan sesi/role, bentuk JSON sukses, bentuk JSON error, status HTTP, dan hasil uji minimal satu request valid serta satu request gagal. Jangan menaruh cookie sesi atau password asli di contoh respons. Bila nama field berubah, perbarui helper frontend dan dokumentasi secara bersamaan.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-7"></a>
# BAB VII — STRUKTUR DAN RELASI BASIS DATA

<a id="bagian-7-1"></a>
## 7.1 Peran Database dalam Aplikasi

Basis data MySQL dipakai untuk menyimpan informasi yang harus tetap tersedia setelah browser ditutup, seperti akun, fasilitas, laporan, penanganan, komentar, dan pilihan vote. Browser memperoleh informasi melalui API; antarmuka tidak membuka koneksi MySQL secara langsung.

Dump awal yang pernah diperiksa berada pada `database/pengaduan_fasilitas_fakultasDB.sql`. Nama tabel berikut diambil dari skema tersebut; kemungkinan ada perubahan pada database operasional yang harus dikonfirmasi terhadap migrasi atau skema rilis.

<a id="bagian-7-2"></a>
## 7.2 Inventaris Tabel Inti

| Tabel | Peran utama | Relasi penting |
|---|---|---|
| `users` | Data akun dan role | Menjadi referensi pembuat laporan serta interaksi pengguna |
| `fasilitas` | Master kategori fasilitas | Dipilih dalam data pengaduan |
| `pengaduan` | Judul, lokasi, deskripsi, status, dan foto laporan | Merujuk `users` dan `fasilitas` |
| `penanganan` | Catatan atau informasi tindak lanjut laporan | Berhubungan dengan `pengaduan` |
| `komentar` | Komentar terhadap laporan | Berhubungan dengan `pengaduan` dan pengguna |
| `vote` | Upvote dan downvote terhadap laporan | Berhubungan dengan `pengaduan` dan pengguna |

Nama kolom penuh, tipe data, panjang varchar, indeks unik, dan aturan `ON DELETE` perlu disalin dari hasil `SHOW CREATE TABLE` atau skema SQL versi rilis. Dokumen ini tidak mengarang tipe/constraint yang belum diperiksa.

<a id="bagian-7-3"></a>
## 7.3 Relasi Antarentitas

```mermaid
erDiagram
    users ||--o{ pengaduan : membuat
    fasilitas ||--o{ pengaduan : dikategorikan
    pengaduan ||--o{ komentar : memiliki
    users ||--o{ komentar : menulis
    pengaduan ||--o{ vote : menerima
    users ||--o{ vote : memberikan
    pengaduan ||--o{ penanganan : ditangani
```

Diagram menggambarkan **hubungan logis utama**, bukan jaminan kardinalitas/aturan foreign key setiap tabel. Penamaan kolom kunci dan aksi referensial harus mengikuti SQL asli pada versi serah terima.

<a id="bagian-7-4"></a>
## 7.4 Perjalanan Data Pengaduan

Saat pengguna mengirim laporan, backend memproses data form dan bukti foto, memeriksa ID fasilitas, lalu menyimpan record pengaduan yang berkaitan dengan akun aktif. Dashboard mengambil record yang sudah tersedia beserta data yang diperlukan untuk menampilkan judul, lokasi, status, foto, serta jumlah komentar dan suara. Detail pengaduan mengambil satu record beserta interaksinya berdasarkan pengenal yang dikirim dari URL.

<a id="bagian-7-5"></a>
## 7.5 Integritas Data dan Pemeliharaan

Database harus menjaga keterkaitan laporan dengan pengguna dan fasilitas. Operasi komentar, voting, atau penanganan perlu memeriksa keberadaan laporan target agar tidak menghasilkan data yatim. Backup database perlu dilakukan sebelum perubahan struktur, dan file dump berisi data pribadi tidak boleh dibagikan bebas. Untuk pemeriksaan struktural, administrator dapat menjalankan perintah berikut pada lingkungan yang berwenang:

```sql
SHOW TABLES;
SHOW CREATE TABLE pengaduan;
SHOW CREATE TABLE komentar;
SHOW CREATE TABLE vote;
```

Gunakan hasilnya untuk memperbarui ERD dan tabel field sebelum dokumen final ditandatangani.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-8"></a>
# BAB VIII — AUTENTIKASI, OTORISASI, DAN VALIDASI DATA

<a id="bagian-8-1"></a>
## 8.1 Pemisahan Tanggung Jawab Keamanan

Validasi pada browser membantu pengalaman pengguna, tetapi **bukan lapisan keamanan terakhir**. Backend harus memeriksa setiap request penting karena request dapat dikirim langsung tanpa melewati UI. Pengguna dan admin memiliki halaman berbeda, namun hak akses tidak boleh hanya ditentukan oleh alamat halaman.

<a id="bagian-8-2"></a>
## 8.2 Alur Login dan Pengelolaan Sesi

Form login mengirim email dan password dari browser ke endpoint PHP. `AuthController.php` memproses autentikasi dengan data akun melalui model terkait. Setelah autentikasi berhasil, backend menggunakan PHP Session agar request berikutnya dapat diperiksa. Saat akses halaman privat, middleware memeriksa kondisi sesi dan role sesuai kebutuhan.

```mermaid
flowchart TD
  A[Request privat dari browser] --> B[Middleware autentikasi]
  B --> C{Sesi valid?}
  C -- Tidak --> D[Tolak akses / minta login]
  C -- Ya --> E{Memerlukan role admin?}
  E -- Tidak --> G[Controller melayani request]
  E -- Ya --> F{Role memenuhi?}
  F -- Tidak --> H[Tolak akses]
  F -- Ya --> G
```

`AuthMiddleware.php` dan `AdminMiddleware.php` adalah komponen teridentifikasi pada pemeriksaan awal. Pada implementasi yang telah dibahas, akses admin diperiksa di sisi server, bukan mempercayai role yang dibaca dari `localStorage`.

<a id="bagian-8-3"></a>
## 8.3 Validasi Form di Browser

Form registrasi memeriksa nama lengkap, email, password, dan konfirmasi password. Validasi nama pada versi yang pernah dibahas mengizinkan huruf, spasi, titik, apostrof, dan tanda hubung; angka, underscore, dan karakter di luar pola itu ditolak. Script juga mengelola pemblokiran emoji, pemeriksaan field saat `input`/`blur`, serta penguncian tombol saat keadaan tidak valid. Validasi di login, unggah pengaduan, dan komponen lain harus mengikuti aturan tiap form masing-masing.

**Penting:** aturan frontend dapat berubah antarcommit. Aturan final penamaan dan panjang input perlu dipastikan sama antara `register.js`, `AuthValidator.php`, dan struktur penyimpanan.

<a id="bagian-8-4"></a>
## 8.4 Validasi Server dan Password

Backend bertanggung jawab atas pemeriksaan struktur request, ketersediaan akun, validitas kredensial, hak role, serta keamanan penyimpanan password. Nilai password tidak boleh ditulis ke log dan tidak boleh disimpan dalam bentuk plaintext. Penggunaan hash/verifikasi password harus dipastikan melalui helper `password.php` atau kode autentikasi server yang berlaku pada rilis.

Untuk unggahan foto, backend harus memeriksa ukuran dan format berdasarkan isi file, bukan hanya ekstensi. Dukungan pembacaan HEIC/HEIF bergantung pada kemampuan image library di lingkungan server. Apabila tidak didukung, permintaan harus gagal secara jelas tanpa menyimpan laporan seolah berhasil.

<a id="bagian-8-5"></a>
## 8.5 Perlindungan Sesi dan Data

Rekomendasi pemeriksaan implementasi saat serah terima: konfigurasi cookie sesi (`HttpOnly`, `Secure` pada HTTPS, `SameSite` sesuai kebutuhan), pembatasan CORS, proteksi request yang mengubah data terhadap CSRF, pemeriksaan hak akses pada setiap endpoint, dan pelarangan penyimpanan rahasia dalam file frontend. Bagian ini merupakan **checklist pengamanan yang harus diuji**, bukan klaim bahwa semua pengaturan tersebut telah aktif.

<a id="bagian-8-6"></a>
## 8.6 Logout dan Akses Ulang

Logout harus mengakhiri sesi server, kemudian frontend menghapus data tampilan terkait dan mengarahkan pengguna ke halaman autentikasi. Setelah logout, membuka kembali URL dashboard atau menggunakan tombol kembali browser tidak boleh membuat API privat mengembalikan informasi tanpa sesi valid. Pemeriksaan tetap harus dilakukan pada backend walaupun halaman HTML lama masih tersimpan dalam cache browser.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-9"></a>
# BAB IX — PENANGANAN ERROR DAN PENGUJIAN TEKNIS

<a id="bagian-9-1"></a>
## 9.1 Prinsip Penanganan Kegagalan

Penanganan error perlu membedakan sumber gangguan agar tindakan perbaikan tepat. Kesalahan input pengguna, autentikasi, kendala server, kegagalan database, gangguan jaringan, dan kesalahan tampilan merupakan kondisi yang berbeda. Pesan yang ditampilkan di browser harus sejalan dengan respons yang benar-benar dikembalikan API.

| Kondisi | Pemeriksaan di browser | Pemeriksaan di server | Hasil yang seharusnya terlihat |
|---|---|---|---|
| Field wajib kosong/format salah | Event validasi, class invalid, pesan field | Validasi ulang request | Form tidak dikirim sebelum valid; kesalahan jelas |
| Kredensial tidak cocok | Parsing status HTTP dan pesan API | Controller autentikasi dan model akun | Pesan autentikasi gagal, bukan server error generik |
| Sesi berakhir/akses tidak sesuai | Request gagal / pengalihan login | Middleware sesi/role | Halaman privat tidak membuka data terlarang |
| Data tidak ditemukan | State not found dan nilai ID | Query record oleh controller | Pesan data tidak ditemukan, bukan loading tanpa akhir |
| Database/API error | Network status dan JSON respons | Log server, koneksi DB, query/controller | Error state/notifikasi tanpa mengklaim sukses |
| Koneksi offline | Event `offline`/`online`, status request | API tidak dapat dijangkau | Notifikasi offline selama kondisi jaringan belum pulih |
| Unggah foto tidak didukung | Jenis/ukuran file, respons upload | Decoder, validasi MIME, konfigurasi storage | Pesan upload gagal dan data tidak dianggap terkirim |
| Foto tampil miring | CSS dan URL foto langsung | Pemrosesan orientasi/metadata foto | Orientasi gambar sama dengan berkas hasil simpan yang benar |
| UI tidak responsif | Viewport, overflow, layout CSS | Umumnya tidak terkait | Elemen tetap terbaca dan dapat digunakan |

<a id="bagian-9-2"></a>
## 9.2 Penanganan Respons HTTP dan Data API

`api.js` membantu menyeragamkan cara halaman mengirim request dan membaca respons. Di frontend, kondisi yang digunakan antara lain `ok`, `httpStatus`, `message`, dan data yang tersedia. Gagal memperoleh respons dari server perlu dibedakan dari API yang berhasil dihubungi tetapi mengembalikan status error.

Contoh **ilustrasi bentuk hasil helper**, bukan salinan kontrak endpoint:

```javascript
{
  ok: false,
  status: 'error',
  message: 'Terjadi kesalahan pada sistem.',
  data: null,
  httpStatus: 500
}
```

Pada pemeriksaan bug, pengembang perlu membaca status request yang sebenarnya. Misalnya HTTP 401 pada login tidak seharusnya otomatis ditampilkan sebagai “kesalahan internal server”, sedangkan HTTP 500 tidak boleh dianggap kesalahan password.

<a id="bagian-9-3"></a>
## 9.3 Validasi Dua Lapisan

Validasi frontend memberi umpan balik cepat, misalnya saat format email salah, nama berisi karakter yang tidak diperbolehkan, password belum sesuai, atau file foto terlalu besar. Namun, pengembang juga harus menguji respons backend karena request dapat dikirim melalui alat lain tanpa melewati JavaScript browser.

Pemeriksaan server perlu memvalidasi panjang data, format, akses sesi, file upload, dan keberadaan record yang dirujuk. Kegagalan validasi server harus ditangani frontend tanpa menampilkan pesan sukses yang menyesatkan.

<a id="bagian-9-4"></a>
## 9.4 State Tampilan dan Kontinuitas Interaksi

Dashboard serta beberapa halaman lain membedakan keadaan **loading**, **error**, **empty**, dan **not found**. Loading berarti request masih diproses. Empty berarti request berhasil tetapi data belum ada. Not found menunjukkan hasil pencarian atau filter tidak menemukan data. Error menunjukkan permintaan gagal atau respons tidak dapat diproses.

Untuk menjaga pengalaman pengguna, tombol submit dapat dikunci selama request berlangsung, notifikasi diberi durasi yang sesuai, dan komponen yang sudah bekerja tidak boleh ikut berubah akibat perbaikan pada elemen lain. Dalam penanganan koneksi offline, pemberitahuan sebaiknya tidak menghilang hanya karena timer ketika perangkat masih benar-benar offline.

<a id="bagian-9-5"></a>
## 9.5 Matriks Pengujian Integrasi

Tabel ini adalah **daftar kasus uji dan hasil yang diharapkan**, bukan laporan bahwa seluruh skenario sudah dijalankan atau lulus. Pencatatan hasil nyata, bukti screenshot, serta defect dilakukan pada dokumen pengujian tersendiri.

| ID | Modul | Skenario pengujian | Area yang diverifikasi | Hasil yang diharapkan |
|---|---|---|---|---|
| INT-01 | Registrasi | Nama tidak valid atau kosong | Validasi JS dan validasi server | Pesan field, tanpa pendaftaran yang tidak sah |
| INT-02 | Registrasi | Email sudah digunakan | Respons API dan akses data `users` | Pesan email terdaftar, tidak dibuat akun duplikat |
| INT-03 | Registrasi | Data valid | Form → API → penyimpanan | Respons berhasil dan navigasi sesuai |
| INT-04 | Login pengguna | Password salah | API autentikasi dan UI | Autentikasi ditolak, tidak masuk dashboard |
| INT-05 | Login admin | Akun tanpa role admin | Middleware/role dan UI | Data admin tidak dibuka |
| INT-06 | Dashboard pengguna | Cari laporan tanpa hasil | API/filter dan state tampilan | Not found, bukan error server |
| INT-07 | Dashboard pengguna | Pindah halaman | Parameter pagination dan respons API | Data halaman sesuai dan tidak berulang keliru |
| INT-08 | Pembuatan pengaduan | Data form tidak lengkap | Validasi field | Kesalahan jelas di field terkait |
| INT-09 | Unggah foto | File di atas 10 MB / tipe tak sesuai | Browser, decoder, validasi server | Upload ditolak dengan pesan yang tepat |
| INT-10 | Unggah foto | Format HEIC/HEIF | Pemrosesan server dan hasil respons | Diterima hanya bila dukungan pengolahan tersedia |
| INT-11 | Pembuatan pengaduan | Submit data dan foto valid | API, penyimpanan foto dan pengaduan | Tidak ada sukses palsu; laporan benar-benar tersimpan |
| INT-12 | Detail pengaduan | Buka ID valid/tidak valid | Query, endpoint detail, state UI | Detail benar atau pesan tidak ditemukan |
| INT-13 | Voting | Kirim vote | API, record suara, angka pada UI | Nilai tampilan konsisten dengan hasil server |
| INT-14 | Komentar | Kirim komentar | Validasi API, record komentar, render UI | Komentar tampil satu kali sesuai hasil server |
| INT-15 | Riwayat | Buka riwayat saat login | Sesi, filter pengguna, UI | Data hanya sesuai hak pengguna |
| INT-16 | Logout | Konfirmasi dan akses ulang halaman privat | Session dan proteksi API | Sesi berakhir; data privat tidak bisa diakses |
| INT-17 | Koneksi | Matikan/aktifkan koneksi | Notifikasi dan request ulang | Status offline hilang setelah koneksi pulih |
| INT-18 | Responsif | Layar 320–430 px, tablet dan desktop | CSS, klik, teks, gambar | Tidak ada overflow kritis atau kontrol tertutup |
| INT-19 | Foto | Unggah foto HP posisi potret | Hasil unggahan dan URL gambar | Orientasi hasil penyimpanan sesuai |
| INT-20 | Dashboard admin | Akses dan pagination daftar | Role admin, endpoint data, UI | Data dan kontrol tampil sesuai hak akses |

<a id="bagian-9-6"></a>
## 9.6 Langkah Troubleshooting Berurutan

Ketika fitur tidak berfungsi, gunakan urutan berikut agar pekerjaan tidak berulang:

1. **Reproduksi kejadian.** Catat halaman, langkah yang dilakukan, perangkat, browser, dan waktu kejadian.
2. **Periksa Console.** Pastikan tidak ada kesalahan JavaScript, selector elemen hilang, atau pemanggilan fungsi yang gagal.
3. **Periksa Network.** Lihat URL endpoint, HTTP method, request payload, status HTTP, dan respons aktual.
4. **Periksa format data.** Cocokkan nama field yang dikirim frontend dengan yang diterima backend; cocokkan properti JSON dengan yang digunakan saat render.
5. **Telusuri endpoint PHP.** Pastikan request mencapai file API, melewati middleware yang tepat, dan memanggil controller yang sesuai.
6. **Periksa layanan server.** Bila respons 500, periksa log PHP, koneksi database, konfigurasi upload, dan layanan penyimpanan yang diperlukan.
7. **Periksa data tersimpan.** Jika API menyatakan berhasil tetapi daftar tidak berubah, periksa apakah record benar-benar tercatat dan query pembacaan mengambilnya.
8. **Uji ulang lintas perangkat.** Pastikan perbaikan tidak menimbulkan regresi pada tampilan dan fungsi lain.

Pada bug foto miring, misalnya, buka URL gambar dari respons secara langsung. Jika URL asli sudah miring, pemeriksaan diarahkan ke pemrosesan dan penyimpanan gambar. Jika URL asli tegak namun kartu tampak miring, periksa aturan CSS dan perilaku browser. Cara tersebut lebih aman daripada langsung menambahkan `transform: rotate()` pada semua thumbnail.

<a id="bagian-9-7"></a>
## 9.7 Batasan Hasil Pengujian

Dokumentasi ini menerangkan mekanisme dan rencana verifikasi berdasarkan komponen yang diketahui. Dokumen tidak mengklaim semua endpoint lulus, semua format upload didukung di setiap server, atau semua perangkat sudah lolos pengujian. Status aktual per skenario hanya boleh ditambahkan berdasarkan hasil test dan bukti yang sesuai dengan versi kode yang diserahkan.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

<a id="bab-10"></a>
# BAB X — DEPLOYMENT DAN PEMELIHARAAN SISTEM

<a id="bagian-10-1"></a>
## 10.1 Gambaran Lingkungan Produksi

Frontend memiliki alamat publik yang tercantum pada repositori:

`https://pengaduanfasilitasfakultas-frontend.vercel.app`

Alamat tersebut adalah titik akses halaman web. **Lokasi hosting backend PHP dan MySQL, termasuk domain API produksi, tidak boleh disimpulkan dari alamat frontend saja** dan perlu dicocokkan dengan konfigurasi deployment yang diterapkan kelompok pada versi rilis.

| Komponen | Informasi yang diketahui | Hal yang perlu dipastikan pada rilis |
|---|---|---|
| Frontend | Proyek menyertakan tautan Vercel | Build/deploy aktif dan rute halaman statis benar |
| Backend | API PHP native | Host PHP, domain API, HTTPS, log, dan konfigurasi server |
| Database | MySQL | Host/instance produksi, akun DB, backup, restore |
| File foto | Diproses server dan alamatnya disajikan lewat API | Tujuan penyimpanan, kapasitas, format, dan kebijakan retensi |
| Konfigurasi | `.env` untuk server lokal | Variabel produksi dan pengelolaan rahasia |

<a id="bagian-10-2"></a>
## 10.2 Pemeriksaan Setelah Deployment

1. Buka halaman publik dan pastikan seluruh CSS, JavaScript, serta aset dimuat tanpa `404`.
2. Verifikasi bahwa halaman login bisa menghubungi API produksi yang benar; periksa request dan status HTTP dari tab Network.
3. Uji registrasi dengan akun pengujian, login pengguna dan admin sesuai otorisasi, serta proses logout.
4. Uji dashboard, pemuatan foto, pagination, pengajuan pengaduan dengan ukuran file yang diperbolehkan, dan detail pengaduan.
5. Uji komentar, vote, serta riwayat dengan akun yang tepat.
6. Pastikan tidak ada kredensial atau rahasia server yang dikirim ke browser.
7. Cek tampilan pada viewport mobile dan desktop, termasuk kondisi kegagalan API dan koneksi offline.

Seluruh langkah adalah **prosedur verifikasi**, bukan klaim pengujian selesai.

<a id="bagian-10-3"></a>
## 10.3 Prosedur Perubahan dan Rilis

Perubahan kode dilakukan melalui Git agar riwayat revisi terlacak. Sebelum memperbarui lingkungan publik, jalankan pemeriksaan manual atau otomatis yang sesuai, tinjau perubahan pada HTML/CSS/JS, endpoint PHP, dan database, lalu pastikan konfigurasi rilis tidak berisi secret di repository. Jika menggunakan tag rilis, catat commit hash yang ditunjuk oleh tag dan hindari memperbarui tag bersama tanpa kesepakatan.

Contoh pemeriksaan Git sebelum rilis:

```bash
git status -sb
git log -1 --oneline
git tag --points-at HEAD
```

Perintah ini membaca keadaan repositori, tidak mengubah tag atau branch.

<a id="bagian-10-4"></a>
## 10.4 Backup, Recovery, dan Rollback

Backup database dan aset yang diperlukan sebaiknya tersedia sebelum perubahan besar. Prosedur pemulihan sekurang-kurangnya mencakup pemilihan backup yang benar, pemulihan ke lingkungan uji, pemeriksaan relasi/data, serta pengujian fungsi utama setelah pemulihan. Untuk frontend, rollback berarti memublikasikan kembali versi kode yang pernah diuji. Untuk backend, versi PHP dan perubahan skema database harus dipertimbangkan bersama agar tidak terjadi ketidakcocokan kontrak.

**Catatan:** frekuensi backup, media penyimpanan, kebijakan retensi, dan otomatisasi rollback produksi belum terkonfirmasi dalam bahan yang tersedia; nilai tersebut perlu dicantumkan oleh pengelola server berdasarkan konfigurasi aktual, bukan angka perkiraan.

<a id="bagian-10-5"></a>
## 10.5 Monitoring dan Penanganan Insiden

Jika terdapat laporan aplikasi gagal, tim memulai diagnosis dari URL dan waktu kejadian, kemudian memeriksa Console/Network browser, respons API, log PHP, status database, dan penyimpanan file. Temuan diberi identitas bug, langkah reproduksi, bukti, tingkat dampak, serta versi tempat masalah ditemukan. Setelah perbaikan, lakukan retest fungsi terkait dan regresi minimal pada login, pengaduan, serta dashboard.

<a id="bagian-10-6"></a>
## 10.6 Serah Terima Teknis

Paket serah terima yang dapat digunakan pengembang berikutnya berisi tautan repositori dan commit/tag rilis, file README dan dokumen teknis, skema/migrasi database tanpa data sensitif, informasi konfigurasi yang aman dibagikan, daftar dependensi server, serta hasil pengujian yang memang memiliki bukti. Rahasia akses, kata sandi produksi, dan cookie sesi tidak dicantumkan dalam dokumen publik.

[↑ Kembali ke Daftar Isi](#daftar-isi)

---

## RUJUKAN IMPLEMENTASI

- Source code sistem: https://github.com/kykok18/pengaduan_fasilitas_fakultas
- Petunjuk menjalankan aplikasi: https://github.com/kykok18/pengaduan_fasilitas_fakultas/blob/main/README.md
- Halaman dan script aplikasi: `frontend/` (HTML, CSS, JavaScript, dan `api.js`)
- Backend: `backend/api/`, `backend/app/`, dan `backend/config/`
- Skema basis data awal: `database/pengaduan_fasilitas_fakultasDB.sql`
