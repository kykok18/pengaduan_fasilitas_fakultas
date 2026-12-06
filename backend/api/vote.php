<?php

require_once __DIR__ . "/../config/tracing.php";

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../app/Helpers/response.php';
require_once __DIR__ . '/../app/Middleware/UserMiddleware.php';
require_once __DIR__ . '/../app/Controllers/VoteController.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    errorResponse('Method tidak diizinkan', 405);
}

// Hanya pengguna dengan role user yang boleh memberikan vote.
UserMiddleware::handle($conn);

$controller = new VoteController($conn);
$controller->prosesVote();
