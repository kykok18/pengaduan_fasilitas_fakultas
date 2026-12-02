<?php

/**
 * Mengirim event komentar baru ke Node.js SSE.
 *
 * Best effort:
 * Kegagalan SSE tidak boleh menggagalkan penyimpanan komentar.
 */
function publishKomentarSSE($id_pengaduan, $komentar, $total_komentar)
{
    if (!function_exists('curl_init')) {
        error_log('SSE publisher: ekstensi cURL tidak tersedia.');
        return false;
    }

    $url = getenv('SSE_INTERNAL_URL')
        ?: 'http://127.0.0.1:3001/internal/publish';

    $secret = getenv('SSE_INTERNAL_SECRET') ?: '';

    $secretHasCRLF = preg_match('/[\\r\\n]/', $secret) === 1;

    error_log(
        'SSE publisher diagnostic: secret length=' . strlen($secret) .
        '; contains CR/LF=' . ($secretHasCRLF ? 'yes' : 'no')
    );

    if ($secretHasCRLF) {
        error_log('SSE publisher: secret mengandung karakter CR/LF; request dibatalkan.');
        return false;
    }

    if ($secret === '') {
        error_log('SSE publisher: secret internal belum dikonfigurasi.');
        return false;
    }

    $payload = json_encode(
        [
            'id_pengaduan' => (int) $id_pengaduan,
            'komentar' => $komentar,
            'total_komentar' => (int) $total_komentar
        ],
        JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
    );

    if ($payload === false) {
        error_log('SSE publisher: gagal membentuk payload JSON.');
        return false;
    }

    $ch = curl_init($url);

    if ($ch === false) {
        error_log('SSE publisher: gagal membuat koneksi cURL.');
        return false;
    }

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'X-Internal-Secret: ' . $secret
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT_MS => 500,
        CURLOPT_TIMEOUT_MS => 1500,
        CURLOPT_NOSIGNAL => true,
        CURLOPT_FOLLOWLOCATION => false
    ]);

    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    $responseSize = $response === false ? 0 : strlen((string) $response);
    $curlError = curl_error($ch);
    $curlErrno = curl_errno($ch);

    curl_close($ch);

    if ($response === false) {
        error_log('SSE publisher: koneksi gagal. ' . $curlError);
        return false;
    }

    if ($httpCode !== 202) {
        error_log(
            'SSE publisher: Node mengembalikan HTTP ' .
            $httpCode .
            '. Ukuran respons: ' . $responseSize .
            '. Content-Type: ' . ($contentType ?: '(kosong)') .
            '. cURL errno: ' . $curlErrno .
            '. cURL error: ' . ($curlError ?: '(tidak ada)') .
            '. Respons: ' .
            substr((string) $response, 0, 300)
        );
        return false;
    }

    return true;
}
