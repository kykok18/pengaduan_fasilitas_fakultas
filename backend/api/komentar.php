<?php

require_once __DIR__ . "/../config/tracing.php";

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../app/Helpers/response.php';
require_once __DIR__ . '/../app/Middleware/AuthMiddleware.php';
require_once __DIR__ . '/../app/Middleware/UserMiddleware.php';
require_once __DIR__ . '/../app/Controllers/KomentarController.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Admin dan User boleh melihat daftar komentar.
    AuthMiddleware::handle();

    $controller = new KomentarController($conn);
    $controller->daftarKomentar();
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Hanya User yang boleh mengirim komentar.
    UserMiddleware::handle($conn);

    $controller = new KomentarController($conn);
    $controller->simpanKomentar();
    exit;
}

header('Allow: GET, POST');
errorResponse('Method tidak diizinkan', 405);
