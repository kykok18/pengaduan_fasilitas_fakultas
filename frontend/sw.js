
/*
 * FITK SIBER AHSAN — SERVICE WORKER
 * Offline support untuk halaman frontend.
 *
 * Dashboard Admin:
 * - Halaman tetap dapat dibuka ketika offline.
 * - CSS dan JavaScript tersedia dari cache.
 * - Respons API tidak disimpan ke cache.
 */

// Versi baru agar cache lama diperbarui.
const CACHE_VERSION = "fitk-static-v9-20261204";

const SCOPE = new URL(self.registration.scope);

// ==================================================
// 1. FILE UTAMA
// ==================================================

const CORE_FILES = [
    "dashboard.html",
    "buat-pengaduan.html",
    "detail-pengaduan.html",
    "riwayat-pengaduan.html",
    "login-admin.html",

    // Dashboard Admin
    "dashboard-admin.html",

    "css/dashboard.css",
    "css/buat-pengaduan.css",
    "css/detail-pengaduan.css",
    "css/riwayat-pengaduan.css",
    "css/skeleton.css",
    "css/login-admin.css",

    // CSS Dashboard Admin
    "css/dashboard-admin.css",

    "javascript/api.js",
    "javascript/dashboard.js",
    "javascript/buat-pengaduan.js",

    "javascript/detail-pengaduan-vote.js",
    "javascript/detail-pengaduan-komentar.js",
    "javascript/detail-pengaduan.js",

    "javascript/riwayat-pengaduan.js",
    "javascript/logout.js",
    "javascript/login-admin.js",

    // JavaScript Dashboard Admin
    "javascript/dashboard-admin.js",

    "javascript/offline-support.js",

    "img/logo-fitk.png"
];

// ==================================================
// 2. FILE TAMBAHAN
// ==================================================

const OPTIONAL_FILES = [
    "index.html",
    "login.html",
    "register.html",

    "css/login.css",
    "css/register.css",
    "css/style.css",

    "javascript/login.js",
    "javascript/register.js",
    "javascript/app.js"
];

const ALL_FILES = [
    ...CORE_FILES,
    ...OPTIONAL_FILES
];

// Daftar path file yang boleh di-cache.
const allowedPaths = new Set(
    ALL_FILES.map(
        (path) => new URL(path, SCOPE).pathname
    )
);

// ==================================================
// 3. BATASI REQUEST YANG BOLEH DI-CACHE
// ==================================================

function isAllowed(request) {
    const url = new URL(request.url);

    return (
        request.method === "GET" &&
        url.origin === SCOPE.origin &&
        allowedPaths.has(url.pathname)
    );
}

// Query string tidak digunakan sebagai key cache.
function getCacheKey(url) {
    const parsed = new URL(url);

    return parsed.origin + parsed.pathname;
}

// ==================================================
// 4. VALIDASI RESPONS ASET
// ==================================================

function isValidAsset(path, response) {
    if (
        !response ||
        !response.ok ||
        response.type === "opaque"
    ) {
        return false;
    }

    const type = (
        response.headers.get("content-type") || ""
    ).toLowerCase();

    if (path.endsWith(".html")) {
        return type.includes("text/html");
    }

    if (path.endsWith(".js")) {
        return /javascript|ecmascript|text\/plain/.test(type);
    }

    if (path.endsWith(".css")) {
        return type.includes("text/css");
    }

    if (path.endsWith(".png")) {
        return type.includes("image/");
    }

    return false;
}

// ==================================================
// 5. SIMPAN FILE KE CACHE
// ==================================================

async function cacheFile(cache, path) {
    const url = new URL(path, SCOPE);

    const response = await fetch(url.href, {
        credentials: "same-origin",
        cache: "reload"
    });

    if (!isValidAsset(path, response)) {
        throw new Error(
            `Gagal menyimpan ${path} (HTTP ${response.status})`
        );
    }

    await cache.put(
        getCacheKey(url.href),
        response
    );
}

// ==================================================
// 6. INSTALL
// ==================================================

self.addEventListener("install", (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_VERSION);

        // Semua file inti wajib berhasil disimpan.
        await Promise.all(
            CORE_FILES.map(
                (path) => cacheFile(cache, path)
            )
        );

        // File tambahan boleh tidak tersedia.
        await Promise.allSettled(
            OPTIONAL_FILES.map(
                (path) => cacheFile(cache, path)
            )
        );

        await self.skipWaiting();
    })());
});

// ==================================================
// 7. ACTIVATE
// ==================================================

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();

        // Hapus cache statis versi lama.
        await Promise.all(
            keys
                .filter(
                    (key) =>
                        key.startsWith("fitk-static-") &&
                        key !== CACHE_VERSION
                )
                .map(
                    (key) => caches.delete(key)
                )
        );

        await self.clients.claim();
    })());
});

// ==================================================
// 8. FETCH — NETWORK FIRST, CACHE FALLBACK
// ==================================================

self.addEventListener("fetch", (event) => {
    const request = event.request;

    /*
     * Hanya file yang terdapat pada allowedPaths
     * yang boleh ditangani service worker.
     *
     * Endpoint API seperti dashboard_admin.php
     * tidak akan masuk cache.
     */
    if (!isAllowed(request)) {
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_VERSION);
        const key = getCacheKey(request.url);

        try {
            // Prioritas pertama: file terbaru dari server.
            const response = await fetch(request);
            const path = new URL(request.url).pathname;

            if (isValidAsset(path, response)) {
                event.waitUntil(
                    cache.put(
                        key,
                        response.clone()
                    )
                );
            }

            return response;

        } catch (error) {
            // Jika jaringan gagal, gunakan file cache.
            const cached = await cache.match(key);

            if (cached) {
                return cached;
            }

            return Response.error();
        }
    })());
});
