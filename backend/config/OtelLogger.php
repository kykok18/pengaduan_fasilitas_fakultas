<?php

declare(strict_types=1);

namespace App\Observability;

final class OtelLogger extends \Psr\Log\AbstractLogger
{
    public function log(
        $level,
        string|\Stringable $message,
        array $context = []
    ): void {
        error_log(sprintf(
            '[OpenTelemetry] %s: %s',
            strtoupper((string) $level),
            (string) $message
        ));
    }
}
