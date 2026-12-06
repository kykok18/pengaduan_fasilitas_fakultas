<?php

declare(strict_types=1);

use OpenTelemetry\Contrib\Otlp\MetricExporter;
use OpenTelemetry\Contrib\Otlp\OtlpHttpTransportFactory;
use OpenTelemetry\SDK\Common\Attribute\Attributes;
use OpenTelemetry\SDK\Metrics\MeterProviderBuilder;
use OpenTelemetry\SDK\Metrics\MetricReader\ExportingReader;
use OpenTelemetry\SDK\Resource\ResourceInfo;

$endpoint = getenv('GRAFANA_OTLP_ENDPOINT');

if ($endpoint && str_ends_with($endpoint, '/v1/traces')) {
    $endpoint = substr($endpoint, 0, -strlen('/v1/traces')) . '/v1/metrics';
}
$instanceId = getenv('GRAFANA_OTLP_INSTANCE_ID');
$token = getenv('GRAFANA_OTLP_TOKEN');

if (!$endpoint || !$instanceId || !$token) {
    throw new RuntimeException('Konfigurasi Grafana OTLP belum lengkap');
}

$transport = (new OtlpHttpTransportFactory())->create(
    $endpoint,
    'application/x-protobuf',
    [
        'Authorization' => 'Basic ' . base64_encode(
            $instanceId . ':' . $token
        ),
    ],
    null,
    2.0,
    100,
    0
);

$exporter = new MetricExporter($transport);
$reader = new ExportingReader($exporter);

$resource = ResourceInfo::create(
    Attributes::create([
        'service.name' => 'pengaduan-fasilitas-fakultas',
        'service.namespace' => 'fakultas',
        'deployment.environment' => getenv('APP_ENV') ?: 'production',
    ])
);

$meterProvider = (new MeterProviderBuilder())
    ->addReader($reader)
    ->setResource($resource)
    ->build();

$meter = $meterProvider->getMeter(
    'pengaduan-fasilitas-fakultas',
    '0.1.0'
);

$gauge = $meter->createGauge(
    'pengaduan_total',
    '{complaint}',
    'Total pengaduan fasilitas fakultas'
);

return static function (int $total) use (
    $gauge,
    $meterProvider
): bool {
    try {
        $gauge->record($total);
        return $meterProvider->forceFlush();
    } catch (Throwable $e) {
        error_log('[Metrics] Export gagal: ' . get_class($e));
        return false;
    } finally {
        $meterProvider->shutdown();
    }
};
