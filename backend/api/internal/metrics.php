<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$expectedToken = getenv('METRICS_TOKEN');
$providedToken = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

if (
    !$expectedToken ||
    !hash_equals('Bearer ' . $expectedToken, $providedToken)
) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

require_once dirname(__DIR__, 2) . '/config/database.php';

try {
    $result = $conn->query(
        "SELECT COUNT(*) AS total FROM pengaduan"
    );

    $row = $result->fetch_assoc();
    $total = (int) $row['total'];

    require_once dirname(__DIR__, 3) . '/vendor/autoload.php';

    $exportMetrics = require dirname(__DIR__, 2) . '/config/metrics.php';

    $exported = $exportMetrics($total);

    if (!$exported) {
        throw new RuntimeException('OTLP metrics export gagal');
    }

    echo json_encode([
        'status' => 'success',
        'pengaduan_total' => $total,
        'metrics_exported' => true,
        'timestamp' => gmdate('c'),
    ]);

} catch (Throwable $e) {
    error_log('[Metrics] ' . get_class($e));

    http_response_code(500);

    echo json_encode([
        'status' => 'error',
        'message' => 'Metrics export unavailable',
    ]);
}
