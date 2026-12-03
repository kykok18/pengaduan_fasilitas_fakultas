#!/bin/sh
set -eu

PORT="${PORT:-10000}"

case "$PORT" in
    ''|*[!0-9]*)
        echo "[ENTRYPOINT] PORT harus berupa angka." >&2
        exit 1
        ;;
esac

if [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then
    echo "[ENTRYPOINT] PORT harus berada di antara 1 dan 65535." >&2
    exit 1
fi

if [ -z "${SSE_INTERNAL_SECRET:-}" ]; then
    echo "[ENTRYPOINT] SSE_INTERNAL_SECRET wajib diatur." >&2
    exit 1
fi

if [ "${#SSE_INTERNAL_SECRET}" -lt 32 ]; then
    echo "[ENTRYPOINT] SSE_INTERNAL_SECRET minimal 32 karakter." >&2
    exit 1
fi

export PORT

echo "[ENTRYPOINT] Menyiapkan konfigurasi Nginx pada port ${PORT}..."

envsubst '${PORT}' \
    < /etc/nginx/templates/default.conf.template \
    > /etc/nginx/conf.d/default.conf

echo "[ENTRYPOINT] Memvalidasi konfigurasi Nginx..."

nginx -t

echo "[ENTRYPOINT] Menjalankan PHP, Node SSE, dan Nginx..."

exec /usr/bin/supervisord -n -c /etc/supervisor/conf.d/supervisord.conf
