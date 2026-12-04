<?php

$env = [];
$envPath = dirname(__DIR__, 2) . '/.env';

if (file_exists($envPath)) {
    $parsedEnv = parse_ini_file($envPath, false, INI_SCANNER_RAW);
    if ($parsedEnv !== false) {
        $env = $parsedEnv;
    }
}

$getEnv = static function (string $key, string $default = '') use ($env): string {
    $value = getenv($key);
    return $value !== false ? $value : ($env[$key] ?? $default);
};

$host = $getEnv('DB_HOST', '127.0.0.1');
$port = $getEnv('DB_PORT', '3306');
$user = $getEnv('DB_USERNAME', 'root');
$password = $getEnv('DB_PASSWORD');
$dbName = $getEnv('DB_NAME', 'pengaduan_fasilitas_fakultasDB');

$useSsl = filter_var($getEnv('DB_SSL', 'false'), FILTER_VALIDATE_BOOLEAN);
$sslCa = $getEnv('DB_SSL_CA', '/etc/ssl/certs/ca-certificates.crt');

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = mysqli_init();
    mysqli_options($conn, MYSQLI_OPT_CONNECT_TIMEOUT, 10);

    if (!mysqli_options($conn, MYSQLI_SET_CHARSET_NAME, 'utf8mb4')) {
        throw new RuntimeException('Gagal mengatur charset koneksi database');
    }

    $flags = 0;

    if ($useSsl) {
        if (!is_file($sslCa) || !is_readable($sslCa)) {
            throw new RuntimeException('CA certificate database tidak ditemukan atau tidak dapat dibaca');
        }

        if (!mysqli_ssl_set($conn, null, null, $sslCa, null, null)) {
            throw new RuntimeException('Gagal mengatur CA certificate untuk koneksi database');
        }

        $flags = MYSQLI_CLIENT_SSL | MYSQLI_CLIENT_SSL_VERIFY_SERVER_CERT;
    }

    mysqli_real_connect(
        $conn,
        $host,
        $user,
        $password,
        $dbName,
        (int) $port,
        null,
        $flags
    );

} catch (Throwable $e) {
    error_log('Koneksi database gagal: ' . $e->getMessage());

    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'status' => 'error',
        'message' => 'Terjadi kesalahan pada server'
    ]);

    exit;
}
