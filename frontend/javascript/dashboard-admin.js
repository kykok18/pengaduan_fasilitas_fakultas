
/* ==========================================================
   DASHBOARD ADMIN — US-12B-FE
   FITK SIBER AHSAN
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ======================================================
    // 1. MENGAMBIL ELEMEN HTML
    // ======================================================

    const $ = (id) => document.getElementById(id);

    const el = {
        sidebar: $("adminSidebar"),
        overlay: $("sidebarOverlay"),
        menu: $("menuToggle"),

        tabs: [...document.querySelectorAll(".status-tab")],

        search: $("adminSearch"),
        clear: $("clearSearch"),
        sort: $("adminSort"),

        counts: {
            diajukan: $("countDiajukan"),
            dalam_perbaikan: $("countDalamPerbaikan"),
            selesai: $("countSelesai"),
            ditolak: $("countDitolak")
        },

        loading: $("adminLoadingState"),
        error: $("adminErrorState"),
        errorTitle: $("adminErrorTitle"),
        errorMessage: $("adminErrorMessage"),
        retry: $("adminRetryButton"),
        empty: $("adminEmptyState"),
        notFound: $("adminNotFoundState"),

        list: $("adminReportsList"),
        footer: $("adminReportFooter"),
        result: $("adminResultSummary"),
        pagination: $("adminPagination"),

        initial: $("adminInitial"),
        diajukan: $("summaryDiajukan"),

        logout: $("logoutBtn"),
        logoutModal: $("logoutModalOverlay"),
        logoutConfirm: $("btnConfirmLogout"),
        logoutCancel: $("btnCancelLogout"),
        logoutRetry: $("btnRetryLogout"),
        logoutError: $("logoutErrorMessage")
    };

    // Pastikan elemen penting tersedia.
    if (
        !el.list ||
        !el.search ||
        !el.pagination ||
        !el.loading ||
        !el.error
    ) {
        console.error(
            "HTML Dashboard Admin belum lengkap."
        );
        return;
    }

    // ======================================================
    // 2. MENYIMPAN KONDISI DASHBOARD (STATE)
    // ======================================================

    const state = {
        status: "dalam_perbaikan",
        search: "",
        sort: "terbaru",
        page: 1,
        limit: 5,

        totalPages: 0,
        totalData: 0,

        requestVersion: 0,
        searchTimer: null,
        loggingOut: false
    };

    // ======================================================
    // 3. FUNGSI BANTUAN
    // ======================================================

    // Menampilkan atau menyembunyikan elemen.
    const show = (element, visible) => {
        if (element) {
            element.hidden = !visible;
        }
    };

    // Mengubah tanggal backend menjadi format Indonesia.
    function formatTanggal(value) {
        if (!value) return "-";

        const date = new Date(
            String(value).replace(" ", "T")
        );

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        return date.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // Mengubah path foto backend menjadi URL gambar.
    function fotoURL(path) {
        const fallback = "img/foto-placeholder.png";

        if (!path) return fallback;

        const value = String(path).trim();

        // Backend mungkin mengirim URL lengkap Cloudinary.
        if (/^https?:\/\//i.test(value)) {
            return value;
        }

        // Tolak path yang tidak sesuai format.
        if (!/^\/?[\w.\-/]+$/.test(value)) {
            return fallback;
        }

        if (value.startsWith("/")) {
            return new URL(
                value,
                location.origin
            ).href;
        }

        if (typeof API_BASE_URL !== "string") {
            return fallback;
        }

        // API berada di backend/api.
        // Foto berada di backend/uploads.
        const backendRoot = API_BASE_URL.replace(
            /\/api\/?$/,
            "/"
        );

        const cleanPath = value.replace(
            /^backend\//,
            ""
        );

        return new URL(
            cleanPath,
            backendRoot
        ).href;
    }

    // Menentukan tulisan dan warna status.
    function labelStatus(value) {
        const status = String(value || "")
            .toLowerCase()
            .replace(/_/g, " ")
            .trim();

        if (status === "selesai") {
            return ["Selesai", "status-complete"];
        }

        if (status === "ditolak") {
            return ["Ditolak", "status-rejected"];
        }

        return [
            "Dalam Perbaikan",
            "status-repair"
        ];
    }

    // ======================================================
    // 4. KONDISI LOADING, ERROR, DAN KOSONG
    // ======================================================

    function panel(mode) {
        show(el.loading, mode === "loading");
        show(el.error, mode === "error");
        show(el.empty, mode === "empty");
        show(el.notFound, mode === "not-found");
        show(el.list, mode === "list");
        show(el.footer, mode === "list");

        el.list.setAttribute(
            "aria-busy",
            String(mode === "loading")
        );
    }

    function gagal(message) {
        if (el.errorTitle) {
            el.errorTitle.textContent =
                "Gagal Memuat Dashboard";
        }

        if (el.errorMessage) {
            el.errorMessage.textContent = message;
        }

        panel("error");
    }

    // ======================================================
    // 5. MENAMPILKAN EMPAT ANGKA RINGKASAN
    // ======================================================

    function angkaRingkasan(ringkasan) {
        Object.entries(el.counts).forEach(
            ([key, node]) => {
                const n = Number(ringkasan?.[key]);

                if (node) {
                    node.textContent =
                        Number.isFinite(n) && n >= 0
                            ? String(n)
                            : "0";
                }
            }
        );
    }

    // ======================================================
    // 6. MEMBUAT SATU BARIS PENGADUAN
    // ======================================================

    function buatBaris(item) {
        const id = Number(item.id_pengaduan);

        // ID harus benar-benar valid.
        if (
            !Number.isSafeInteger(id) ||
            id <= 0
        ) {
            return null;
        }

        // Kartu menjadi link ke Detail Pengaduan.
        const link = document.createElement("a");

        link.className = "admin-report-row";

        link.href =
            `detail-pengaduan.html?id_pengaduan=${encodeURIComponent(id)}`;

        link.setAttribute(
            "aria-label",
            `Lihat detail: ${item.judul || "Pengaduan"}`
        );

        // FOTO PENGADUAN
        const picture = document.createElement("div");
        picture.className = "admin-report-image";

        const img = document.createElement("img");

        img.alt = "Foto pengaduan";
        img.loading = "lazy";

        // Jika foto gagal dimuat, gunakan placeholder.
        img.addEventListener("error", () => {
            if (
                !img.src.endsWith(
                    "/img/foto-placeholder.png"
                )
            ) {
                img.src = "img/foto-placeholder.png";
            }
        });

        img.src = fotoURL(item.foto);

        // BADGE KATEGORI
        const category = document.createElement("span");

        category.className = "admin-category-badge";
        category.textContent =
            item.nama_fasilitas || "Fasilitas";

        picture.append(img, category);

        // INFORMASI PENGADUAN
        const info = document.createElement("div");
        info.className = "admin-report-info";

        const title = document.createElement("h3");
        title.className = "admin-report-title";

        title.textContent =
            item.judul || "Pengaduan tanpa judul";

        // LOKASI DAN TANGGAL
        const meta = document.createElement("div");
        meta.className = "admin-report-meta";

        const lokasi = document.createElement("span");
        lokasi.textContent =
            `📍 ${item.lokasi || "Lokasi tidak tersedia"}`;

        const tanggal = document.createElement("span");
        tanggal.textContent =
            `▦ ${formatTanggal(item.created_at)}`;

        meta.append(lokasi, tanggal);
        info.append(title, meta);

        // BADGE STATUS
        const [statusLabel, statusClass] =
            labelStatus(item.status);

        const badge = document.createElement("span");

        badge.className =
            `admin-status-badge ${statusClass}`;

        badge.textContent = statusLabel;

        // PANAH MENUJU DETAIL
        const arrow = document.createElement("span");

        arrow.className = "admin-report-arrow";
        arrow.textContent = "›";

        arrow.setAttribute(
            "aria-hidden",
            "true"
        );

        link.append(
            picture,
            info,
            badge,
            arrow
        );

        return link;
    }

    // ======================================================
    // 7. MENAMPILKAN DAFTAR PENGADUAN
    // ======================================================

    function tampilkanDaftar(items) {
        el.list.replaceChildren();

        // Jika tidak ada hasil.
        if (!items.length) {
            panel(
                state.search
                    ? "not-found"
                    : "empty"
            );

            return;
        }

        // Membuat baris berdasarkan respons backend.
        items.forEach((item) => {
            const row = buatBaris(item);

            if (row) {
                el.list.append(row);
            }
        });

        panel(
            el.list.childElementCount
                ? "list"
                : "empty"
        );
    }

    // ======================================================
    // 8. MEMBUAT TOMBOL PAGINATION
    // ======================================================

    function buatTombolHalaman(
        text,
        page,
        disabled = false,
        selected = false
    ) {
        const btn = document.createElement("button");

        btn.type = "button";
        btn.className = "admin-page-button";
        btn.textContent = text;
        btn.disabled = disabled;

        if (selected) {
            btn.classList.add("active");

            btn.setAttribute(
                "aria-current",
                "page"
            );
        }

        btn.addEventListener("click", () => {
            if (page === state.page) return;

            state.page = page;
            muatDashboard();
        });

        return btn;
    }

    // ======================================================
    // 9. MENAMPILKAN PAGINATION
    // ======================================================

    function pagination(data, jumlahSaatIni) {
        const total = Number(data?.total_data);
        const pages = Number(data?.total_pages);

        state.totalData = Number.isFinite(total)
            ? total
            : jumlahSaatIni;

        state.totalPages = Number.isFinite(pages)
            ? pages
            : 1;

        state.page =
            Number(data?.current_page) || state.page;

        el.pagination.replaceChildren();

        // Informasi jumlah pengaduan yang ditampilkan.
        if (el.result) {
            const awal =
                state.totalData === 0
                    ? 0
                    : (state.page - 1) * state.limit + 1;

            const akhir = Math.min(
                (state.page - 1) * state.limit +
                    jumlahSaatIni,
                state.totalData
            );

            el.result.textContent =
                `Menampilkan ${awal}–${akhir} dari ${state.totalData}`;
        }

        // Sembunyikan tombol jika hanya 1 halaman.
        if (state.totalPages <= 1) return;

        // TOMBOL PREV
        el.pagination.append(
            buatTombolHalaman(
                "‹ Prev",
                state.page - 1,
                state.page === 1
            )
        );

        // MAKSIMAL EMPAT TOMBOL NOMOR
        const start = Math.max(
            1,
            Math.min(
                state.page - 1,
                state.totalPages - 3
            )
        );

        for (
            let page = start;
            page <= Math.min(
                state.totalPages,
                start + 3
            );
            page++
        ) {
            el.pagination.append(
                buatTombolHalaman(
                    String(page),
                    page,
                    false,
                    page === state.page
                )
            );
        }

        // TOMBOL NEXT
        el.pagination.append(
            buatTombolHalaman(
                "Next ›",
                state.page + 1,
                state.page >= state.totalPages
            )
        );
    }

    // ======================================================
    // 10. MENGAMBIL DATA DASHBOARD DARI BACKEND
    // ======================================================

    async function muatDashboard() {
        const versi = ++state.requestVersion;

        panel("loading");

        try {
            if (typeof apiRequest !== "function") {
                throw new Error(
                    "api.js belum dimuat. Periksa urutan script."
                );
            }

            // Mengirim status, pencarian, halaman, dan sort.
            const query = new URLSearchParams({
                status: state.status,
                page: String(state.page),
                limit: String(state.limit),
                search: state.search,
                sort: state.sort
            });

            // Endpoint khusus Dashboard Admin.
            const res = await apiRequest(
                `dashboard_admin.php?${query}`,
                null,
                "GET"
            );

            // Abaikan respons request yang sudah tidak aktif.
            if (versi !== state.requestVersion) {
                return;
            }

            // Jika PHP Session tidak valid.
            if (
                res.httpStatus === 401 ||
                res.httpStatus === 403
            ) {
                if (
                    typeof clearUserSession === "function"
                ) {
                    clearUserSession();
                }

                location.replace(
                    "login-admin.html"
                );

                return;
            }

            // Respons backend harus valid.
            if (
                !res.ok ||
                !res.data ||
                !Array.isArray(res.data.pengaduan)
            ) {
                throw new Error(
                    res.message ||
                    "Data dashboard gagal dimuat."
                );
            }

            // Mengisi empat jumlah pengaduan.
            angkaRingkasan(
                res.data.ringkasan
            );

            // Inisial admin dari respons backend.
            if (
                el.initial &&
                res.data.user?.nama
            ) {
                el.initial.textContent =
                    String(res.data.user.nama)
                        .charAt(0)
                        .toUpperCase();
            }

            // Pastikan pengaduan sesuai status tab aktif.
            const sesuaiStatus =
                res.data.pengaduan.filter((item) =>
                    String(item.status)
                        .toLowerCase()
                        .replace(/_/g, " ")
                        .trim() ===
                    state.status.replace(/_/g, " ")
                );

            // Tampilkan daftar.
            tampilkanDaftar(sesuaiStatus);

            // Tampilkan pagination.
            if (sesuaiStatus.length > 0) {
                pagination(
                    res.data.pagination,
                    sesuaiStatus.length
                );
            }

        } catch (error) {
            // Abaikan error dari request lama.
            if (versi !== state.requestVersion) {
                return;
            }

            console.error(
                "Gagal memuat Dashboard Admin:",
                error
            );

            if (!navigator.onLine) {
                gagal(
                    "Koneksi internet terputus. Periksa koneksi lalu coba lagi."
                );
            } else {
                gagal(
                    "Data dashboard gagal dimuat. Silakan coba lagi."
                );
            }
        }
    }

    // ======================================================
    // 11. PERGANTIAN TAB STATUS
    // ======================================================

    function pilihStatus(status) {
        const statusValid = [
            "dalam_perbaikan",
            "selesai",
            "ditolak"
        ];

        if (!statusValid.includes(status)) {
            return;
        }

        state.status = status;
        state.page = 1;

        // Ubah tampilan tab aktif.
        el.tabs.forEach((tab) => {
            const active =
                tab.dataset.status === status;

            tab.classList.toggle(
                "active",
                active
            );

            tab.setAttribute(
                "aria-selected",
                String(active)
            );
        });

        // Meminta data berdasarkan tab baru.
        muatDashboard();
    }

    // Event klik pada tiga tab.
    el.tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            pilihStatus(tab.dataset.status);
        });
    });

    // Event klik pada summary card.
    document
        .querySelectorAll("[data-summary-status]")
        .forEach((card) => {
            card.addEventListener("click", () => {
                pilihStatus(card.dataset.summaryStatus);
            });
        });

    // Klik Diajukan menuju Verifikasi Pengaduan.
    el.diajukan?.addEventListener("click", () => {
        location.href = "verifikasi-pengaduan.html";
    });

    // Coba memuat ulang data ketika gagal.
    el.retry?.addEventListener(
        "click",
        muatDashboard
    );

    // ======================================================
    // 12. PENCARIAN PENGADUAN
    // ======================================================

    el.search.addEventListener("input", () => {
        clearTimeout(state.searchTimer);

        show(
            el.clear,
            el.search.value.length > 0
        );

        // Menunggu 350 ms agar tidak terlalu banyak request.
        state.searchTimer = setTimeout(() => {
            state.search = el.search.value.trim();
            state.page = 1;

            muatDashboard();
        }, 350);
    });

    // Menghapus pencarian.
    el.clear?.addEventListener("click", () => {
        el.search.value = "";

        show(el.clear, false);

        clearTimeout(state.searchTimer);

        state.search = "";
        state.page = 1;

        muatDashboard();
        el.search.focus();
    });

    // ======================================================
    // 13. URUTKAN PENGADUAN
    // ======================================================

    el.sort?.addEventListener("change", () => {
        state.sort = el.sort.value;
        state.page = 1;

        muatDashboard();
    });

    // ======================================================
    // 14. SIDEBAR MOBILE
    // ======================================================

    function tutupMenu() {
        el.sidebar?.classList.remove("open");
        el.overlay?.classList.remove("visible");

        el.menu?.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    el.menu?.addEventListener("click", () => {
        const isOpen =
            el.sidebar?.classList.toggle("open");

        el.overlay?.classList.toggle(
            "visible",
            Boolean(isOpen)
        );

        el.menu.setAttribute(
            "aria-expanded",
            String(Boolean(isOpen))
        );
    });

    el.overlay?.addEventListener(
        "click",
        tutupMenu
    );

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            tutupMenu();
        }
    });

    // ======================================================
    // 15. MODAL DAN PROSES LOGOUT ADMIN
    // ======================================================

    function tutupLogout() {
        if (!state.loggingOut) {
            show(el.logoutModal, false);
        }
    }

    // Membuka modal logout.
    el.logout?.addEventListener("click", () => {
        show(el.logoutError, false);
        show(el.logoutRetry, false);
        show(el.logoutConfirm, true);
        show(el.logoutModal, true);
    });

    el.logoutCancel?.addEventListener(
        "click",
        tutupLogout
    );

    // Klik area luar modal untuk menutupnya.
    el.logoutModal?.addEventListener(
        "click",
        (event) => {
            if (
                event.target === el.logoutModal
            ) {
                tutupLogout();
            }
        }
    );

    async function prosesLogout() {
        if (state.loggingOut) return;

        state.loggingOut = true;

        if (el.logoutConfirm) {
            el.logoutConfirm.disabled = true;
        }

        if (el.logoutRetry) {
            el.logoutRetry.disabled = true;
        }

        try {
            // Meminta backend mengakhiri PHP Session.
            const res = await apiLogout();

            if (
                !res.ok &&
                res.httpStatus !== 401
            ) {
                throw new Error(res.message);
            }

            // Hapus informasi user dari browser.
            if (
                typeof clearUserSession === "function"
            ) {
                clearUserSession();
            }

            // Kembali ke halaman Login Admin.
            location.replace("login-admin.html");

        } catch (error) {
            console.error(
                "Logout admin gagal:",
                error
            );

            show(el.logoutError, true);
            show(el.logoutConfirm, false);
            show(el.logoutRetry, true);

        } finally {
            state.loggingOut = false;

            if (el.logoutConfirm) {
                el.logoutConfirm.disabled = false;
            }

            if (el.logoutRetry) {
                el.logoutRetry.disabled = false;
            }
        }
    }

    el.logoutConfirm?.addEventListener(
        "click",
        prosesLogout
    );

    el.logoutRetry?.addEventListener(
        "click",
        prosesLogout
    );

    // ======================================================
    // 16. MEMUAT DATA SAAT DASHBOARD DIBUKA
    // ======================================================

    muatDashboard();
});
