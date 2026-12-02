<?php

require_once __DIR__ . '/../../app/Middleware/AuthMiddleware.php';

// 1. Pastikan pengguna sudah login.
AuthMiddleware::handle();

// 2. Ambil ID pengguna dari session.
$userId = (int) $_SESSION['id_user'];

// 3. Ambil dan validasi ID dari URI asli yang diteruskan Nginx.
$originalUri = $_SERVER['HTTP_X_ORIGINAL_REQUEST_URI'] ?? '';

if (!is_string($originalUri)) {
    errorResponse('URI permintaan tidak valid', 400);
}

$queryString = parse_url($originalUri, PHP_URL_QUERY);

if (!is_string($queryString)) {
    errorResponse('ID pengaduan tidak valid', 400);
}

parse_str($queryString, $queryParams);
$complaintId = $queryParams['id_pengaduan'] ?? null;

if (!is_string($complaintId)) {
    errorResponse('ID pengaduan tidak valid', 400);
}

$idPengaduan = filter_var(
    $complaintId,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);

if ($idPengaduan === false) {
    errorResponse('ID pengaduan tidak valid', 400);
}

// 4. Tutup session agar tidak mengunci session pengguna.
if (session_status() === PHP_SESSION_ACTIVE) {
    session_write_close();
}

// 5. Periksa keberadaan pengaduan di database.
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../app/Models/Komentar.php';

try {
    $komentar = new Komentar($conn);
    $exists = $komentar->pengaduanExists($idPengaduan);

    if ($exists === false) {
        errorResponse('Gagal memeriksa pengaduan', 500);
    }

    if ($exists === 0) {
        errorResponse('Pengaduan tidak ditemukan', 403);
    }
} catch (Throwable $e) {
    error_log('SSE authentication error: ' . $e->getMessage());
    errorResponse('Terjadi kesalahan pada server', 500);
}

// 6. Kirim identitas terverifikasi kepada Nginx.
header('X-Authenticated-User-ID: ' . $userId);
header('Cache-Control: no-store');

http_response_code(204);
exit;
