<?php

declare(strict_types=1);

use GuzzleHttp\Client;

if (!function_exists('otel_log_event')) {
    function otel_log_event(
        string $eventName,
        string $severity = 'INFO',
        array $attributes = [],
        string $message = ''
    ): bool {
        $endpoint = getenv('GRAFANA_OTLP_LOGS_ENDPOINT');
        $instanceId = getenv('GRAFANA_OTLP_LOGS_INSTANCE_ID');
        $token = getenv('GRAFANA_OTLP_LOGS_TOKEN');

        $missing = [];

        if (!$endpoint) {
            $missing[] = 'GRAFANA_OTLP_LOGS_ENDPOINT';
        }

        if (!$instanceId) {
            $missing[] = 'GRAFANA_OTLP_LOGS_INSTANCE_ID';
        }

        if (!$token) {
            $missing[] = 'GRAFANA_OTLP_LOGS_TOKEN';
        }

        if ($missing) {
            error_log('[OTEL Logs] Variabel kosong: ' . implode(', ', $missing));
            return false;
        }

        try {
            $now = (string) (int) (microtime(true) * 1_000_000_000);

            $logAttributes = [
                'event.name' => $eventName,
            ];

            foreach ($attributes as $key => $value) {
                if (
                    is_scalar($value) &&
                    !preg_match('/password|token|secret|email|session/i', $key)
                ) {
                    $logAttributes[$key] = $value;
                }
            }

            $encodedAttributes = [];

            foreach ($logAttributes as $key => $value) {
                $encodedAttributes[] = [
                    'key' => $key,
                    'value' => is_bool($value)
                        ? ['boolValue' => $value]
                        : (is_int($value) || is_float($value)
                            ? ['doubleValue' => $value]
                            : ['stringValue' => (string) $value]),
                ];
            }

            $client = new Client(['timeout' => 2]);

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
                            'logRecords' => [[
                                'timeUnixNano' => $now,
                                'observedTimeUnixNano' => $now,
                                'severityText' => strtoupper($severity),
                                'body' => [
                                    'stringValue' => $message ?: $eventName,
                                ],
                                'attributes' => $encodedAttributes,
                            ]],
                        ]],
                    ]],
                ],
            ]);

            return true;
        } catch (\Throwable $e) {
            if ($e instanceof \GuzzleHttp\Exception\RequestException && $e->hasResponse()) {
                error_log('[OTEL Logs] HTTP ' . $e->getResponse()->getStatusCode());
            } else {
                error_log('[OTEL Logs] Pengiriman gagal: ' . get_class($e));
            }
            return false;
        }
    }
}
