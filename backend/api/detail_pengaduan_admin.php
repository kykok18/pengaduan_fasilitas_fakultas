<?php

require_once __DIR__ . "/../config/tracing.php";

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../app/Helpers/response.php';
require_once __DIR__ . '/../app/Middleware/AdminMiddleware.php';
require_once __DIR__ . '/../app/Controllers/DetailPengaduanAdminController.php';

// Hanya menerima GET.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    errorResponse('Method tidak diizinkan', 405);
}

// Pastikan pengguna sudah login sebagai Admin.
AdminMiddleware::handle($conn);

// Ambil detail pengaduan Admin.
$controller = new DetailPengaduanAdminController($conn);
$controller->detailPengaduan();
