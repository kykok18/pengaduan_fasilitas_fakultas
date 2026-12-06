<?php

require_once __DIR__ . "/../config/tracing.php";

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../app/Helpers/response.php';
require_once __DIR__ . '/../app/Controllers/LandingPageController.php';

// Hanya menerima GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    errorResponse('Method tidak diizinkan', 405);
}

// Ambil data landing page.
// Endpoint bersifat public sehingga tidak memerlukan AuthMiddleware.
$controller = new LandingPageController($conn);
$controller->index();