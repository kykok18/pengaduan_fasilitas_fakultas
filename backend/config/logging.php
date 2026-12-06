<?php

declare(strict_types=1);

if (!function_exists('otel_log_event')) {
    function otel_log_event(
        string $eventName,
        string $severity = 'INFO',
        array $attributes = [],
        string $message = ''
    ): bool {
        try {
            $queueDir = getenv('OTEL_LOG_QUEUE_DIR')
                ?: __DIR__ . '/../../storage/otel-queue';

            if (
                !is_dir($queueDir) &&
                !mkdir($queueDir, 0700, true) &&
                !is_dir($queueDir)
            ) {
                return false;
            }

            $logAttributes = [];

            foreach ($attributes as $key => $value) {
                if (
                    is_scalar($value) &&
                    !preg_match(
                        '/password|token|secret|email|session/i',
                        $key
                    )
                ) {
                    $logAttributes[$key] = $value;
                }
            }

            $payload = [
                'timestamp' => (int) (microtime(true) * 1_000_000_000),
                'event_name' => $eventName,
                'severity' => strtoupper($severity),
                'message' => $message ?: $eventName,
                'attributes' => $logAttributes,
            ];

            $json = json_encode(
                $payload,
                JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE
            );

            $id = bin2hex(random_bytes(12));

            $temporaryFile = $queueDir . '/.' . $id . '.tmp';
            $queueFile = $queueDir . '/' . $id . '.json';

            $handle = @fopen($temporaryFile, 'xb');

            if ($handle === false) {
                return false;
            }

            $length = strlen($json);
            $offset = 0;

            while ($offset < $length) {
                $written = fwrite($handle, substr($json, $offset));

                if ($written === false || $written === 0) {
                    break;
                }

                $offset += $written;
            }

            $writeOk = ($offset === $length);
            $chmodOk = $writeOk && @chmod($temporaryFile, 0600);
            $flushOk = $chmodOk && fflush($handle);
            $syncOk = $flushOk && (
                !function_exists('fsync') || fsync($handle)
            );
            $closeOk = fclose($handle);

            if (!$writeOk || !$chmodOk || !$flushOk || !$syncOk || !$closeOk) {
                @unlink($temporaryFile);
                return false;
            }

            if (!rename($temporaryFile, $queueFile)) {
                @unlink($temporaryFile);
                return false;
            }

            return true;
        } catch (\Throwable $e) {
            error_log('[OTEL Queue] Gagal menyimpan log: ' . get_class($e));
            return false;
        }
    }
}
