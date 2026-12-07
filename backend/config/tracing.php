<?php

declare(strict_types=1);


// Catat jumlah request API pengguna melalui antrean log OpenTelemetry.
require_once __DIR__ . '/logging.php';

$requestPath = parse_url(
    $_SERVER['REQUEST_URI'] ?? '/',
    PHP_URL_PATH
) ?: '/';

$requestMethod = $_SERVER['REQUEST_METHOD'] ?? 'UNKNOWN';

$trackedApiPaths = [
    '/backend/api/dashboard.php',
    '/backend/api/detail_pengaduan.php',
    '/backend/api/komentar.php',
    '/backend/api/landing.php',
    '/backend/api/login.php',
    '/backend/api/logout.php',
    '/backend/api/pengaduan.php',
    '/backend/api/registrasi.php',
    '/backend/api/riwayat.php',
    '/backend/api/vote.php',
];

if (in_array($requestPath, $trackedApiPaths, true)) {
    register_shutdown_function(
        static function () use ($requestPath, $requestMethod): void {
            $statusCode = http_response_code();
            $statusCode = is_int($statusCode) ? $statusCode : 0;

            otel_log_event(
                'api.request',
                $statusCode >= 500 ? 'ERROR' : 'INFO',
                [
                    'http.request.method' => $requestMethod,
                    'http.route' => $requestPath,
                    'http.response.status_code' => $statusCode,
                ],
                'API request tercatat'
            );
        }
    );
}


/**
 * OpenTelemetry HTTP tracing bootstrap.
 *
 * Environment variables:
 * - GRAFANA_OTLP_ENDPOINT
 * - GRAFANA_OTLP_INSTANCE_ID
 * - GRAFANA_OTLP_TOKEN
 */

// Ekspor tracing dinonaktifkan sementara agar request tidak menunggu Grafana.
if (getenv('OTEL_TRACING_EXPORT_ENABLED') !== 'true') {
    return;
}

$otelEndpoint = getenv('GRAFANA_OTLP_ENDPOINT');
$otelInstanceId = getenv('GRAFANA_OTLP_INSTANCE_ID');
$otelToken = getenv('GRAFANA_OTLP_TOKEN');

// Tracing nonaktif jika konfigurasi belum lengkap.
if (
    !$otelEndpoint ||
    !$otelInstanceId ||
    !$otelToken
) {
    return;
}

try {
    require_once dirname(__DIR__, 2) . '/vendor/autoload.php';
    require_once __DIR__ . '/OtelLogger.php';

    $logger = new \App\Observability\OtelLogger();

    $transport = (new \OpenTelemetry\Contrib\Otlp\OtlpHttpTransportFactory())
        ->create(
            $otelEndpoint,
            'application/x-protobuf',
            [
                'Authorization' => 'Basic ' . base64_encode(
                    $otelInstanceId . ':' . $otelToken
                ),
            ],
            null,
            2.0,
            100,
            0
        );

    $exporter = new \OpenTelemetry\Contrib\Otlp\SpanExporter(
        $transport,
        $logger
    );

    $processor = new \OpenTelemetry\SDK\Trace\SpanProcessor\SimpleSpanProcessor(
        $exporter,
        $logger
    );

    $resource = \OpenTelemetry\SDK\Resource\ResourceInfo::create(
        \OpenTelemetry\SDK\Common\Attribute\Attributes::create([
            'service.name' => 'pengaduan-fasilitas-fakultas',
            'service.namespace' => 'fakultas',
            'deployment.environment' => getenv('APP_ENV') ?: 'production',
        ])
    );

    $tracerProvider = (new \OpenTelemetry\SDK\Trace\TracerProviderBuilder())
        ->addSpanProcessor($processor)
        ->setResource($resource)
        ->setLogger($logger)
        ->build();

    $tracer = $tracerProvider->getTracer(
        'pengaduan-fasilitas-fakultas',
        '0.1.0'
    );

    $method = $_SERVER['REQUEST_METHOD'] ?? 'UNKNOWN';

    // Ambil path saja. Query string sengaja tidak direkam.
    $requestPath = parse_url(
        $_SERVER['REQUEST_URI'] ?? '/',
        PHP_URL_PATH
    ) ?: '/';

    $span = $tracer->spanBuilder($method . ' ' . $requestPath)
        ->setSpanKind(\OpenTelemetry\API\Trace\SpanKind::KIND_SERVER)
        ->setAttributes([
            'http.request.method' => $method,
            'url.path' => $requestPath,
        ])
        ->startSpan();

    register_shutdown_function(
        static function () use ($span, $tracerProvider): void {
            $lastError = error_get_last();

            // Tangani fatal error tanpa merekam pesan yang mungkin sensitif.
            if (
                $lastError !== null &&
                in_array($lastError['type'], [
                    E_ERROR,
                    E_PARSE,
                    E_CORE_ERROR,
                    E_COMPILE_ERROR,
                    E_USER_ERROR,
                ], true)
            ) {
                $span->setStatus(
                    \OpenTelemetry\API\Trace\StatusCode::STATUS_ERROR,
                    'PHP fatal error'
                );
            }

            $statusCode = http_response_code();

            if (is_int($statusCode)) {
                $span->setAttribute(
                    'http.response.status_code',
                    $statusCode
                );

                if ($statusCode >= 500) {
                    $span->setStatus(
                        \OpenTelemetry\API\Trace\StatusCode::STATUS_ERROR
                    );
                }
            }

            try {
                $span->end();
                $tracerProvider->shutdown();
            } catch (\Throwable $exception) {
                // Jangan sampai kegagalan tracing merusak respons API.
                error_log(
                    '[OpenTelemetry] Gagal menyelesaikan trace: ' .
                    get_class($exception)
                );
            }
        }
    );
} catch (\Throwable $exception) {
    // Kegagalan inisialisasi tracing tidak boleh menggagalkan API.
    error_log(
        '[OpenTelemetry] Bootstrap gagal: ' .
        get_class($exception)
    );
}
