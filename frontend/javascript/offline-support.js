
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
    // 2. KONDISI OFFLINE DASHBOARD ADMIN
    // ==================================================

    function showAdminOfflineError() {

        // Elemen error yang sudah ada di Dashboard Admin.
        const errorState =
            document.getElementById("adminErrorState");

        // Jika bukan halaman Dashboard Admin, hentikan.
        if (!errorState) {
            return false;
        }

        // Sembunyikan kondisi lain agar tidak bertumpuk.
        const statesToHide = [
            "adminLoadingState",
            "adminEmptyState",
            "adminNotFoundState",
            "adminReportsList",
            "adminReportFooter"
        ];

        statesToHide.forEach((id) => {
            const element = document.getElementById(id);

            if (element) {
                element.hidden = true;
            }
        });

        // Tampilkan kondisi gagal memuat.
        errorState.hidden = false;

        // Gunakan teks sesuai Figma.
        const title = errorState.querySelector("h2, h3");

        const description = errorState.querySelector("p");

        if (title) {
            title.textContent = "Gagal Memuat Pengaduan";
        }

        if (description) {
            description.textContent =
                "Terjadi kesalahan saat memuat data pengaduan. " +
                "Periksa koneksi internet Anda dan coba lagi.";
        }

        // Pastikan tombol Coba Lagi dapat digunakan.
        // Event click yang sudah ada tetap dipertahankan.
        const retryButton =
            document.getElementById("adminRetryButton");

        if (retryButton) {
            retryButton.hidden = false;
            retryButton.disabled = false;
        }

        /*
         * Sesuai kesepakatan sebelumnya:
         * ketika gagal memuat karena offline,
         * statistik menampilkan 0, bukan —.
         */
        const summaryIds = [
            "countDiajukan",
            "countDalamPerbaikan",
            "countSelesai",
            "countDitolak"
        ];

        summaryIds.forEach((id) => {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = "0";
            }
        });

        return true;
    }

    // ==================================================
    // 3. SAAT KONEKSI OFFLINE
    // ==================================================

    function onOffline() {
        document.documentElement.dataset.network = "offline";

        // Dashboard Admin
        if (document.getElementById("adminErrorState")) {

            // Berikan sinyal offline terlebih dahulu.
            window.dispatchEvent(
                new CustomEvent("fitk:offline")
            );

            // Tampilkan state error yang sudah ada.
            showAdminOfflineError();

            return;
        }

        // Dashboard Mahasiswa / Pegawai
        const dashboardRetry =
            document.getElementById("btnRetry");

        if (
            dashboardRetry &&
            document.getElementById("errorState")
        ) {
            dashboardRetry.click();
            return;
        }

        // Detail Pengaduan
        const detailRetry =
            document.getElementById("detailRetryBtn");

        if (
            detailRetry &&
            document.getElementById("detailState")
        ) {
            detailRetry.click();
            return;
        }

        // Riwayat Pengaduan
        if (
            document.getElementById("riwayatList") &&
            document.getElementById("riwayatError")
        ) {
            window.dispatchEvent(
                new CustomEvent("fitk:offline")
            );
            return;
        }

        // Halaman lainnya
        window.dispatchEvent(
            new CustomEvent("fitk:offline")
        );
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
