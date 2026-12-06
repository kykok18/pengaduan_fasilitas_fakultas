<?php
require_once __DIR__ . "/../config/tracing.php";

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

http_response_code(200);

echo json_encode([
    'status' => 'ok'
]);
