
/*
 * FITK SIBER AHSAN
 * Registrasi Service Worker dan penanganan offline.
 *
 * Tambahan:
 * Dashboard Admin menampilkan kondisi
 * "Gagal Memuat Pengaduan" ketika offline.
 */

(() => {
    "use strict";

    // ==================================================
    // 1. REGISTER SERVICE WORKER
    // ==================================================

    if ("serviceWorker" in navigator && window.isSecureContext) {
        window.addEventListener("load", () => {
            const swURL = new URL("./sw.js", document.baseURI);

            navigator.serviceWorker.register(swURL.href, {
                scope: new URL("./", document.baseURI).pathname
            }).catch((error) => {
                console.warn(
                    "Service Worker tidak terpasang:",
                    error
                );
            });
        });
    }


    
    // ==================================================
    // 3. SAAT KONEKSI OFFLINE
    // ==================================================

    function onOffline() {
        document.documentElement.dataset.network = "offline";

        // Memberi tahu semua halaman bahwa koneksi terputus.
        window.dispatchEvent(
            new CustomEvent("fitk:offline")
        );

        // Dashboard Admin mengatur error state sendiri
        // melalui dashboard-admin.js.
        if (document.getElementById("adminErrorState")) {
            return;
        }

        // Dashboard User.
        const dashboardRetry =
            document.getElementById("btnRetry");

        if (
            dashboardRetry &&
            document.getElementById("errorState")
        ) {
            dashboardRetry.click();
            return;
        }

        // Detail Pengaduan.
        const detailRetry =
            document.getElementById("detailRetryBtn");

        if (
            detailRetry &&
            document.getElementById("detailState")
        ) {
            detailRetry.click();
            return;
        }

        // Riwayat dan halaman lainnya cukup
        // menerima event fitk:offline di atas.
    }


    // ==================================================
    // 4. SAAT KONEKSI ONLINE
    // ==================================================

    function onOnline() {
        document.documentElement.dataset.network = "online";

        /*
         * Tidak otomatis mengirim ulang
         * POST voting atau komentar.
         *
         * Dashboard Admin:
         * pengguna bisa menekan Coba Lagi
         * untuk memuat data terbaru.
         */
        window.dispatchEvent(
            new CustomEvent("fitk:online")
        );
    }

    // ==================================================
    // 5. EVENT LISTENER KONEKSI
    // ==================================================

    window.addEventListener("offline", onOffline);

    window.addEventListener("online", onOnline);

    // ==================================================
    // 6. PERIKSA KONDISI AWAL
    // ==================================================

    if (!navigator.onLine) {
        if (document.readyState === "loading") {
            document.addEventListener(
                "DOMContentLoaded",
                onOffline,
                { once: true }
            );
        } else {
            onOffline();
        }
    }
})();
