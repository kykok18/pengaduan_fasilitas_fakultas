
/* ============================================================
   FITK SIBER AHSAN — DASHBOARD ADMIN (US-12B-FE)
   
   Fitur:
   1. Ringkasan jumlah pengaduan
   2. Tab status pengaduan
   3. Pencarian dan sorting
   4. Daftar pengaduan dan pagination
   5. Loading, empty, not found, dan error
   6. Sidebar responsif dan logout
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ========================================================
    // 1. MENGAMBIL ELEMEN HTML
    // ========================================================

    const $ = (id) => document.getElementById(id);

    const el = {
        sidebar: $("adminSidebar"),
        overlay: $("sidebarOverlay"),
        menu: $("menuToggle"),

        tabs: [...document.querySelectorAll(".status-tab")],

        search: $("adminSearch"),
        clearSearch: $("clearSearch"),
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

        avatar: $("adminInitial"),
        submitted: $("summaryDiajukan"),

        logout: $("logoutBtn"),
        logoutModal: $("logoutModalOverlay"),
        logoutConfirm: $("btnConfirmLogout"),
        logoutCancel: $("btnCancelLogout"),
        logoutRetry: $("btnRetryLogout"),
        logoutError: $("logoutErrorMessage")
    };

    // Pastikan elemen utama tersedia.
    if (
        [
            el.search,
            el.sort,
            el.list,
            el.pagination,
            el.loading,
            el.error,
            el.empty,
            el.notFound,
            el.footer
        ].some((node) => !node)
    ) {
        console.error(
            "Elemen Dashboard Admin belum lengkap. Cek ID pada HTML."
        );

        return;
    }

    // ========================================================
    // 2. STATE DASHBOARD ADMIN
    // ========================================================

    // State adalah data sementara yang berubah ketika
    // admin memilih tab, mencari, atau mengganti halaman.

    const state = {
        status: "dalam_perbaikan",
        search: "",
        sort: "terbaru",

        page: 1,
        limit: 5,
        totalPages: 0,

        requestId: 0,
        searchTimer: null,
        loggingOut: false
    };

    // ========================================================
    // 3. FUNGSI BANTUAN
    // ========================================================

    // Menyembunyikan atau menampilkan elemen.
    const hide = (node, isHidden) => {
        if (node) {
            node.hidden = isHidden;
        }
    };

    // Menyamakan penulisan status Backend.
    // Contoh: dalam_perbaikan menjadi dalam perbaikan.
    const normalStatus = (value) =>
        String(value ?? "")
            .toLowerCase()
            .trim()
            .replace(/_/g, " ")
            .replace(/\s+/g, " ");

    // ========================================================
    // 4. MENGATUR KONDISI PANEL
    // ========================================================

    function showPanel(type) {

        // Hanya satu kondisi yang terlihat dalam satu waktu.
        hide(el.loading, type !== "loading");
        hide(el.error, type !== "error");
        hide(el.empty, type !== "empty");
        hide(el.notFound, type !== "notfound");
        hide(el.list, type !== "list");
        hide(el.footer, type !== "list");

        el.list.setAttribute(
            "aria-busy",
            String(type === "loading")
        );
    }

    // Menampilkan pesan jika request Backend gagal.
    function showError(message) {

        if (el.errorTitle) {
            el.errorTitle.textContent =
                "Gagal Memuat Pengaduan";
        }

        if (el.errorMessage) {
            el.errorMessage.textContent = message;
        }

        showPanel("error");
    }

    // ========================================================
    // 5. MENAMPILKAN EMPAT RINGKASAN PENGADUAN
    // ========================================================

    function renderCounts(summary) {

        // Mengisi jumlah berdasarkan data dari Backend.
        Object.entries(el.counts).forEach(([key, node]) => {

            const count = Number(summary?.[key]);

            if (node) {
                node.textContent =
                    Number.isSafeInteger(count) && count >= 0
                        ? String(count)
                        : "0";
            }
        });
    }

    // ========================================================
    // 6. FORMAT TANGGAL
    // ========================================================

    function formatDate(value) {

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

    // ========================================================
    // 7. MENENTUKAN URL FOTO PENGADUAN
    // ========================================================

    function photoURL(value) {

        const fallback = new URL(
            "img/foto-placeholder.png",
            document.baseURI
        ).href;

        if (!value) return fallback;

        const path = String(value).trim();

        // Foto yang tersimpan di Cloudinary.
        if (/^https?:\/\//i.test(path)) {
            return path;
        }

        // Validasi sederhana untuk path lokal.
        if (
            !/^[a-zA-Z0-9_./-]+$/.test(path) ||
            path.includes("..")
        ) {
            return fallback;
        }

        if (typeof API_BASE_URL !== "string") {
            return fallback;
        }

        // Mengambil alamat folder Backend.
        const backendBase = API_BASE_URL.replace(
            /\/api\/?$/,
            "/"
        );

        const clean = path.replace(/^\/+/, "");

        // Jika path sudah berisi folder proyek.
        if (
            clean.startsWith(
                "pengaduan_fasilitas_fakultas/"
            )
        ) {
            return new URL(
                "/" + clean,
                location.origin
            ).href;
        }

        // Contoh: backend/uploads/pengaduan/foto.jpg
        if (clean.startsWith("backend/")) {
            return new URL(
                clean.substring(8),
                backendBase
            ).href;
        }

        // Contoh: uploads/pengaduan/foto.jpg
        if (clean.startsWith("uploads/")) {
            return new URL(
                clean,
                backendBase
            ).href;
        }

        // Contoh: pengaduan/foto.jpg
        if (clean.startsWith("pengaduan/")) {
            return new URL(
                "uploads/" + clean,
                backendBase
            ).href;
        }

        // Jika Backend hanya mengirim nama file.
        if (!clean.includes("/")) {
            return new URL(
                "uploads/pengaduan/" + clean,
                backendBase
            ).href;
        }

        return new URL(clean, backendBase).href;
    }

    // ========================================================
    // 8. MEMBUAT IKON PADA KARTU PENGADUAN
    // ========================================================

    function svgIcon(name) {

        const paths = {
            pin: `
                <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z"/>
                <circle cx="12" cy="10" r="2.4"/>
            `,

            calendar: `
                <rect x="3" y="5" width="18" height="16" rx="2"/>
                <path d="M7 3v4M17 3v4M3 10h18M8 14h2M13 14h2M8 17h2M13 17h2"/>
            `,

            arrow: `
                <path d="m9 4 8 8-8 8"/>
            `
        };

        const svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "20");
        svg.setAttribute("height", "20");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "2");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");

        // Path SVG statis, bukan berasal dari input pengguna.
        svg.innerHTML = paths[name];

        return svg;
    }

    // Menampilkan ikon beserta teks lokasi atau tanggal.
    function metaItem(iconName, content) {

        const span = document.createElement("span");

        span.style.display = "inline-flex";
        span.style.alignItems = "center";
        span.style.gap = "6px";

        span.append(
            svgIcon(iconName),
            document.createTextNode(content)
        );

        return span;
    }

    // ========================================================
    // 9. MEMBUAT SATU BARIS KARTU PENGADUAN
    // ========================================================

    function makeRow(item) {

        const id = Number(item.id_pengaduan);

        if (
            !Number.isSafeInteger(id) ||
            id < 1
        ) {
            return null;
        }

        // Membuka halaman Detail Pengaduan saat diklik.
        const row = document.createElement("a");

        row.className = "admin-report-row";

        row.href =
            `detail-pengaduan.html?id_pengaduan=${encodeURIComponent(id)}`;

        row.setAttribute(
            "aria-label",
            `Lihat detail ${item.judul || "pengaduan"}`
        );

        // ----------------------------------------------------
        // FOTO
        // ----------------------------------------------------

        const picture = document.createElement("div");
        picture.className = "admin-report-image";

        const img = document.createElement("img");

        img.alt = item.judul
            ? `Foto ${item.judul}`
            : "Foto pengaduan";

        img.loading = "lazy";

        const placeholder = new URL(
            "img/foto-placeholder.png",
            document.baseURI
        ).href;

        // Tampilkan placeholder jika gambar tidak ditemukan.
        img.addEventListener("error", () => {
            if (img.src !== placeholder) {
                img.src = placeholder;
            }
        });

        img.src = photoURL(item.foto);

        // ----------------------------------------------------
        // BADGE KATEGORI
        // ----------------------------------------------------

        const category = document.createElement("span");

        category.className = "admin-category-badge";

        category.textContent =
            item.nama_fasilitas || "Fasilitas";

        picture.append(img, category);

        // ----------------------------------------------------
        // JUDUL, LOKASI, DAN TANGGAL
        // ----------------------------------------------------

        const info = document.createElement("div");
        info.className = "admin-report-info";

        const title = document.createElement("h3");
        title.className = "admin-report-title";

        title.textContent =
            item.judul || "Pengaduan tanpa judul";

        const metadata = document.createElement("div");
        metadata.className = "admin-report-meta";

        metadata.append(
            metaItem(
                "pin",
                item.lokasi || "Lokasi tidak tersedia"
            ),

            metaItem(
                "calendar",
                formatDate(item.created_at)
            )
        );

        info.append(title, metadata);

        // ----------------------------------------------------
        // BADGE STATUS
        // ----------------------------------------------------

        const label = document.createElement("span");

        const status = normalStatus(item.status);

        const details = {
            "dalam perbaikan": [
                "Dalam Perbaikan",
                "status-repair"
            ],

            "selesai": [
                "Selesai",
                "status-complete"
            ],

            "ditolak": [
                "Ditolak",
                "status-rejected"
            ]
        }[status] || [
            "Tidak diketahui",
            "status-repair"
        ];

        label.className =
            `admin-status-badge ${details[1]}`;

        label.textContent = details[0];

        // ----------------------------------------------------
        // PANAH KE HALAMAN DETAIL
        // ----------------------------------------------------

        const arrow = document.createElement("span");
        arrow.className = "admin-report-arrow";

        arrow.append(svgIcon("arrow"));

        // Gabungkan seluruh elemen kartu.
        row.append(
            picture,
            info,
            label,
            arrow
        );

        return row;
    }

    // ========================================================
    // 10. MEMBUAT TOMBOL PAGINATION
    // ========================================================

    function pageButton(
        text,
        page,
        disabled = false,
        active = false
    ) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "admin-page-button";
        button.textContent = text;
        button.disabled = disabled;

        if (active) {
            button.classList.add("active");

            button.setAttribute(
                "aria-current",
                "page"
            );
        }

        button.addEventListener("click", () => {

            if (
                disabled ||
                page === state.page
            ) {
                return;
            }

            state.page = page;

            loadDashboard();
        });

        return button;
    }

    // ========================================================
    // 11. MENAMPILKAN PAGINATION
    // ========================================================

    function renderPagination(pagination, itemCount) {

        const total = Math.max(
            0,
            Number(pagination.total_data) || 0
        );

        const totalPages = Math.max(
            0,
            Number(pagination.total_pages) || 0
        );

        const current = Math.max(
            1,
            Number(pagination.current_page) || state.page
        );

        const limit = Math.max(
            1,
            Number(pagination.per_page) || state.limit
        );

        state.totalPages = totalPages;
        state.page = current;

        // Hitung posisi data yang sedang ditampilkan.
        const first = (current - 1) * limit + 1;

        const last = Math.min(
            total,
            first + itemCount - 1
        );

        if (el.result) {
            el.result.textContent =
                `Menampilkan ${last} dari ${total}`;
        }

        el.pagination.replaceChildren();

        // Tidak memerlukan pagination jika hanya satu halaman.
        if (totalPages <= 1) {
            return;
        }

        // Tombol Previous.
        el.pagination.append(
            pageButton(
                "‹ Prev",
                current - 1,
                current <= 1
            )
        );

        // Maksimal empat nomor halaman.
        const start = Math.max(
            1,
            Math.min(current - 1, totalPages - 3)
        );

        const end = Math.min(
            totalPages,
            start + 3
        );

        for (
            let page = start;
            page <= end;
            page++
        ) {
            el.pagination.append(
                pageButton(
                    String(page),
                    page,
                    false,
                    page === current
                )
            );
        }

        // Tombol Next.
        el.pagination.append(
            pageButton(
                "Next ›",
                current + 1,
                current >= totalPages
            )
        );
    }

    // ========================================================
    // 12. MENAMPILKAN DAFTAR PENGADUAN
    // ========================================================

    function renderReports(items, pagination) {

        // Bersihkan daftar sebelumnya.
        el.list.replaceChildren();

        // ----------------------------------------------------
        // KONDISI DATA KOSONG
        // ----------------------------------------------------

        if (items.length === 0) {

            if (state.search) {

                // Ada kata kunci tetapi tidak ada hasil.
                showPanel("notfound");

            } else {

                // Belum ada pengaduan pada status tersebut.
                showPanel("empty");
            }

            return;
        }

        // ----------------------------------------------------
        // KONDISI DATA TERSEDIA
        // ----------------------------------------------------

        for (const item of items) {

            const row = makeRow(item);

            if (row) {
                el.list.append(row);
            }
        }

        if (!el.list.childElementCount) {

            showError(
                "Data pengaduan dari server tidak valid."
            );

            return;
        }

        // Tampilkan pagination dan daftar.
        renderPagination(
            pagination,
            el.list.childElementCount
        );

        showPanel("list");
    }

    // ========================================================
    // 13. MENGAMBIL DATA DARI BACKEND
    // ========================================================

    async function loadDashboard() {

        // Nomor request mencegah respons lama menimpa yang baru.
        const requestId = ++state.requestId;

        // Tampilkan loading.
        showPanel("loading");

        try {

            if (typeof apiRequest !== "function") {
                throw new Error(
                    "api.js belum dimuat."
                );
            }

            // Menyusun parameter untuk Backend.
            const params = new URLSearchParams({
                status: state.status,
                page: String(state.page),
                limit: String(state.limit),
                search: state.search,
                sort: state.sort
            });

            // ------------------------------------------------
            // REQUEST GET KE DASHBOARD ADMIN
            // ------------------------------------------------

            const response = await apiRequest(
                `dashboard_admin.php?${params}`,
                null,
                "GET"
            );

            // Abaikan respons dari request sebelumnya.
            if (requestId !== state.requestId) {
                return;
            }

            // ------------------------------------------------
            // SESSION ADMIN TIDAK VALID
            // ------------------------------------------------

            if (
                response.httpStatus === 401 ||
                response.httpStatus === 403
            ) {

                if (
                    typeof clearUserSession === "function"
                ) {
                    clearUserSession();
                }

                location.replace("login-admin.html");

                return;
            }

            // ------------------------------------------------
            // VALIDASI RESPONS API
            // ------------------------------------------------

            if (
                !response.ok ||
                !response.data ||
                !Array.isArray(response.data.pengaduan) ||
                !response.data.ringkasan ||
                !response.data.pagination
            ) {
                throw new Error(
                    response.message ||
                    "Respons dashboard tidak valid."
                );
            }

            const data = response.data;

            // ------------------------------------------------
            // TAMPILKAN RINGKASAN
            // ------------------------------------------------

            renderCounts(data.ringkasan);

            // Inisial admin berdasarkan respons Backend.
            if (
                el.avatar &&
                data.user?.nama
            ) {
                el.avatar.textContent =
                    String(data.user.nama)
                        .charAt(0)
                        .toUpperCase();
            }

            // ------------------------------------------------
            // PASTIKAN DATA SESUAI TAB AKTIF
            // ------------------------------------------------

            const filtered = data.pengaduan.filter(
                (item) =>
                    normalStatus(item.status) ===
                    normalStatus(state.status)
            );

            // ------------------------------------------------
            // TAMPILKAN DAFTAR ATAU EMPTY STATE
            // ------------------------------------------------

            renderReports(
                filtered,
                data.pagination
            );

        } catch (error) {

            // Abaikan error dari request yang sudah tidak aktif.
            if (requestId !== state.requestId) {
                return;
            }

            console.error(
                "Gagal memuat Dashboard Admin:",
                error
            );

            // Koneksi internet dan error server dibedakan.
            if (!navigator.onLine) {

                showError(
                    "Koneksi internet terputus. " +
                    "Periksa koneksi lalu coba lagi."
                );

            } else {

                showError(
                    "Terjadi kesalahan saat memuat data " +
                    "pengaduan. Silakan coba lagi."
                );
            }
        }
    }

    // ========================================================
    // 14. PERGANTIAN TAB STATUS
    // ========================================================

    function selectStatus(status) {

        const validStatus = [
            "dalam_perbaikan",
            "selesai",
            "ditolak"
        ];

        if (!validStatus.includes(status)) {
            return;
        }

        state.status = status;
        state.page = 1;

        // Pindahkan garis hijau ke tab yang aktif.
        el.tabs.forEach((tab) => {

            const active =
                tab.dataset.status === status;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-selected",
                String(active)
            );
        });

        // Ambil data sesuai tab yang dipilih.
        loadDashboard();
    }

    // Event klik pada tiga tab.
    el.tabs.forEach((tab) => {

        tab.addEventListener("click", () => {

            selectStatus(
                tab.dataset.status
            );
        });
    });

    // Event klik Summary Card:
    // Dalam Perbaikan, Selesai, dan Ditolak.
    document
        .querySelectorAll("[data-summary-status]")
        .forEach((card) => {

            card.addEventListener("click", () => {

                selectStatus(
                    card.dataset.summaryStatus
                );
            });
        });

    // Klik Summary Card Diajukan menuju US-13.
    el.submitted?.addEventListener("click", () => {

        location.href = "verifikasi-pengaduan.html";
    });

    // ========================================================
    // 15. FITUR PENCARIAN
    // ========================================================

    el.search.addEventListener("input", () => {

        // Batalkan penundaan pencarian sebelumnya.
        clearTimeout(state.searchTimer);

        // Tampilkan tombol X jika ada teks.
        hide(
            el.clearSearch,
            !el.search.value
        );

        // Abaikan request lama.
        ++state.requestId;

        showPanel("loading");

        // Tunggu 350 ms sebelum mengirim request.
        state.searchTimer = setTimeout(() => {

            state.search = el.search.value.trim();

            // Pencarian selalu mulai dari halaman pertama.
            state.page = 1;

            loadDashboard();

        }, 350);
    });

    // Menghapus kata kunci pencarian.
    el.clearSearch?.addEventListener("click", () => {

        clearTimeout(state.searchTimer);

        el.search.value = "";

        hide(el.clearSearch, true);

        state.search = "";
        state.page = 1;

        loadDashboard();

        el.search.focus();
    });

    // ========================================================
    // 16. FITUR SORTING
    // ========================================================

    el.sort.addEventListener("change", () => {

        state.sort =
            el.sort.value === "terlama"
                ? "terlama"
                : "terbaru";

        state.page = 1;

        loadDashboard();
    });

    // ========================================================
    // 17. TOMBOL COBA LAGI
    // ========================================================

    // Tombol retry dari HTML awal.
    el.retry?.addEventListener(
        "click",
        loadDashboard
    );

    // Mendukung tombol retry jika menggunakan HTML terbaru.
    $("btnRetryAdminList")?.addEventListener(
        "click",
        loadDashboard
    );

    // ========================================================
    // 18. SIDEBAR MOBILE
    // ========================================================

    function closeSidebar() {

        el.sidebar?.classList.remove("open");
        el.overlay?.classList.remove("visible");

        el.menu?.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    // Buka/tutup sidebar menggunakan menu hamburger.
    el.menu?.addEventListener("click", () => {

        const open =
            el.sidebar?.classList.toggle("open") || false;

        el.overlay?.classList.toggle(
            "visible",
            open
        );

        el.menu.setAttribute(
            "aria-expanded",
            String(open)
        );
    });

    // Klik area luar sidebar untuk menutup menu.
    el.overlay?.addEventListener(
        "click",
        closeSidebar
    );

    // ========================================================
    // 19. MODAL LOGOUT ADMIN
    // ========================================================

    function closeLogout() {

        if (!state.loggingOut) {
            hide(el.logoutModal, true);
        }
    }

    // Membuka modal konfirmasi logout.
    el.logout?.addEventListener("click", () => {

        hide(el.logoutError, true);
        hide(el.logoutRetry, true);
        hide(el.logoutConfirm, false);
        hide(el.logoutModal, false);
    });

    // Membatalkan logout.
    el.logoutCancel?.addEventListener(
        "click",
        closeLogout
    );

    // Klik di luar modal untuk menutupnya.
    el.logoutModal?.addEventListener(
        "click",
        (event) => {

            if (
                event.target === el.logoutModal
            ) {
                closeLogout();
            }
        }
    );

    // ========================================================
    // 20. PROSES LOGOUT KE BACKEND
    // ========================================================

    async function logoutAdmin() {

        if (state.loggingOut) {
            return;
        }

        state.loggingOut = true;

        if (el.logoutConfirm) {
            el.logoutConfirm.disabled = true;
        }

        if (el.logoutRetry) {
            el.logoutRetry.disabled = true;
        }

        try {

            if (typeof apiLogout !== "function") {
                throw new Error(
                    "apiLogout tidak tersedia."
                );
            }

            // Meminta Backend mengakhiri PHP Session.
            const response = await apiLogout();

            if (
                !response.ok &&
                response.httpStatus !== 401
            ) {
                throw new Error(
                    response.message || "Logout gagal."
                );
            }

            // Hapus informasi user dari browser.
            if (
                typeof clearUserSession === "function"
            ) {
                clearUserSession();
            }

            // Kembali ke Login Admin.
            location.replace("login-admin.html");

        } catch (error) {

            console.error(
                "Logout admin gagal:",
                error
            );

            // Tampilkan pesan gagal dan tombol ulangi.
            hide(el.logoutError, false);
            hide(el.logoutConfirm, true);
            hide(el.logoutRetry, false);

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

    // Tombol konfirmasi dan coba lagi logout.
    el.logoutConfirm?.addEventListener(
        "click",
        logoutAdmin
    );

    el.logoutRetry?.addEventListener(
        "click",
        logoutAdmin
    );

    // Tombol Escape menutup sidebar atau modal.
    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {

            closeSidebar();
            closeLogout();
        }
    });

    // ========================================================
    // 21. MEMUAT DASHBOARD PERTAMA KALI
    // ========================================================

    loadDashboard();

});
