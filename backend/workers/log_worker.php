<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/vendor/autoload.php';

use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;

$queueDir = getenv('OTEL_LOG_QUEUE_DIR')
    ?: dirname(__DIR__, 2) . '/storage/otel-queue';

// Konfigurasi Grafana diperiksa ulang di dalam loop worker.

if (!is_dir($queueDir) && !mkdir($queueDir, 0700, true) && !is_dir($queueDir)) {
    fwrite(STDERR, "[LOG WORKER] Direktori antrean tidak dapat dibuat.\n");
    exit(1);
}

$client = new Client([
    'timeout' => 5,
    'connect_timeout' => 2,
    'http_errors' => true,
]);

$severityMap = [
    'TRACE' => 1,
    'DEBUG' => 5,
    'INFO' => 9,
    'WARN' => 13,
    'WARNING' => 13,
    'ERROR' => 17,
    'FATAL' => 21,
];

$retryDelay = 2;
$maxRetryDelay = 60;

fwrite(STDOUT, "[LOG WORKER] Berjalan. Queue: {$queueDir}\n");

$lastConfigWarning = 0;

while (true) {
    $endpoint = getenv('GRAFANA_OTLP_LOGS_ENDPOINT');
    $instanceId = getenv('GRAFANA_OTLP_LOGS_INSTANCE_ID');
    $token = getenv('GRAFANA_OTLP_LOGS_TOKEN');

    if (!$endpoint || !$instanceId || !$token) {
        if (time() - $lastConfigWarning >= 60) {
            fwrite(STDERR, "[LOG WORKER] Konfigurasi Grafana belum lengkap. Antrean dipertahankan; worker menunggu.\n");
            $lastConfigWarning = time();
        }

        sleep(10);
        continue;
    }

    $files = glob($queueDir . '/*.json') ?: [];
    sort($files);

    if (!$files) {
        $retryDelay = 2;
        sleep(2);
        continue;
    }

    $files = array_slice($files, 0, 100);
    $records = [];
    $processedFiles = [];

    foreach ($files as $file) {
        $content = file_get_contents($file);

        if ($content === false) {
            continue;
        }

        try {
            $data = json_decode($content, true, 512, JSON_THROW_ON_ERROR);

            if (
                !isset($data['timestamp']) ||
                !isset($data['event_name']) ||
                !is_numeric($data['timestamp']) ||
                !is_string($data['event_name'])
            ) {
                throw new RuntimeException('Payload tidak valid');
            }

            $attributes = [
                'event.name' => $data['event_name'],
            ];

            foreach (($data['attributes'] ?? []) as $key => $value) {
                if (
                    is_scalar($value) &&
                    !preg_match('/password|token|secret|email|session/i', (string) $key)
                ) {
                    $attributes[$key] = $value;
                }
            }

            $encodedAttributes = [];

            foreach ($attributes as $key => $value) {
                $encodedAttributes[] = [
                    'key' => (string) $key,
                    'value' => is_bool($value)
                        ? ['boolValue' => $value]
                        : (is_int($value) || is_float($value)
                            ? ['doubleValue' => $value]
                            : ['stringValue' => (string) $value]),
                ];
            }

            $severity = strtoupper((string) ($data['severity'] ?? 'INFO'));

            $records[] = [
                'timeUnixNano' => (string) $data['timestamp'],
                'observedTimeUnixNano' => (string) (int) (microtime(true) * 1_000_000_000),
                'severityNumber' => $severityMap[$severity] ?? 9,
                'severityText' => $severity,
                'body' => [
                    'stringValue' => (string) ($data['message'] ?? $data['event_name']),
                ],
                'attributes' => $encodedAttributes,
            ];

            $processedFiles[] = $file;
        } catch (Throwable $e) {
            $badFile = $file . '.bad';

            if (@rename($file, $badFile)) {
                @chmod($badFile, 0600);
            }

            fwrite(STDERR, "[LOG WORKER] Payload rusak dipindahkan ke karantina.\n");
        }
    }

    if (!$records) {
        sleep(2);
        continue;
    }

    try {
        $client->post($endpoint, [
            'headers' => [
                'Authorization' => 'Basic ' . base64_encode(
                    $instanceId . ':' . $token
                ),
                'Content-Type' => 'application/json',
            ],
            'json' => [
                'resourceLogs' => [[
                    'resource' => [
                        'attributes' => [
                            [
                                'key' => 'service.name',
                                'value' => [
                                    'stringValue' => 'pengaduan-fasilitas-fakultas',
                                ],
                            ],
                            [
                                'key' => 'service.namespace',
                                'value' => ['stringValue' => 'fakultas'],
                            ],
                            [
                                'key' => 'deployment.environment',
                                'value' => [
                                    'stringValue' => getenv('APP_ENV') ?: 'production',
                                ],
                            ],
                        ],
                    ],
                    'scopeLogs' => [[
                        'scope' => [
                            'name' => 'pengaduan-fasilitas-fakultas',
                            'version' => '0.1.0',
                        ],
                        'logRecords' => $records,
                    ]],
                ]],
            ],
        ]);

        $failedDeletes = 0;

        foreach ($processedFiles as $file) {
            if (!@unlink($file)) {
                $failedDeletes++;
            }
        }

        if ($failedDeletes > 0) {
            fwrite(
                STDERR,
                "[LOG WORKER] PERINGATAN: {$failedDeletes} file gagal dihapus setelah diterima Grafana. Pengiriman ulang mungkin terjadi.\n"
            );
        }

        $retryDelay = 2;

        fwrite(
            STDOUT,
            '[LOG WORKER] Berhasil mengirim ' . count($records) . " log ke Grafana.\n"
        );
    } catch (RequestException $e) {
        $status = $e->hasResponse()
            ? $e->getResponse()->getStatusCode()
            : 0;

        if ($status === 400) {
            $quarantineDir = $queueDir . '/quarantine';

            if (!is_dir($quarantineDir)) {
                mkdir($quarantineDir, 0700, true);
            }

            $moved = 0;

            foreach ($processedFiles as $file) {
                $destination = $quarantineDir . '/' . basename($file) . '.bad';

                if (@rename($file, $destination)) {
                    @chmod($destination, 0600);
                    $moved++;
                }
            }

            fwrite(
                STDERR,
                "[LOG WORKER] HTTP 400. {$moved} log dipindahkan ke karantina.\n"
            );

            $retryDelay = 2;
            continue;
        }

        $failureReason = in_array($status, [401, 403], true)
            ? 'Autentikasi Grafana ditolak'
            : 'Pengiriman gagal';

        fwrite(
            STDERR,
            "[LOG WORKER] {$failureReason} (HTTP {$status}). Antrean dipertahankan. Retry dalam {$retryDelay} detik.\n"
        );
    } catch (Throwable $e) {
        fwrite(
            STDERR,
            "[LOG WORKER] Gangguan pengiriman. Antrean dipertahankan. Retry dalam {$retryDelay} detik.\n"
        );
    }

    sleep($retryDelay);
    $retryDelay = min($retryDelay * 2, $maxRetryDelay);
}
