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
        status: ["dalam_perbaikan", "selesai", "ditolak"].includes(
    sessionStorage.getItem("adminDashboardTab")
)
    ? sessionStorage.getItem("adminDashboardTab")
    : "dalam_perbaikan",
        search: "",
        sort: "terbaru",

        page: 1,
        limit: 10,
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
    
const normalStatus = (value) => {
    const status = String(value ?? "")
        .toLowerCase()
        .trim()
        .replace(/_/g, " ")
        .replace(/\s+/g, " ");

    if (status === "diproses") {
        return "dalam perbaikan";
    }

    return status;
};


function showPanel(type) {

    // Ketika data sedang dimuat atau gagal dimuat,
    // semua statistik ditampilkan sebagai 0.
    if (type === "loading" || type === "error") {

        Object.values(el.counts).forEach((node) => {
            if (node) {
                node.textContent = "0";
            }
        });
    }

    // Hanya satu kondisi panel yang terlihat.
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


    // ========================================================
    // ERROR STATE DASHBOARD ADMIN
    // ========================================================


function showError() {
    showPanel("error");

    if (el.errorTitle) {
        el.errorTitle.textContent = "Gagal Memuat Pengaduan";
    }

    if (el.errorMessage) {
        el.errorMessage.textContent =
            "Terjadi kesalahan saat memuat data pengaduan. Periksa koneksi internet Anda dan coba lagi.";
    }

    if (el.retry) {
        el.retry.disabled = false;
    }

    const retryList = $("btnRetryAdminList");

    if (retryList) {
        retryList.disabled = false;
    }
}



    // ========================================================
    // 5. MENAMPILKAN EMPAT RINGKASAN PENGADUAN
    // ========================================================


function renderCounts(summary) {

    // Format angka ringkas untuk keempat kartu.
    const formatCount = (value) => {
        const count = Number(value);

        if (
            !Number.isFinite(count) ||
            !Number.isInteger(count) ||
            count < 0
        ) {
            return "0";
        }

        return new Intl.NumberFormat("en-US", {
            notation: "compact",
            compactDisplay: "short",
            maximumFractionDigits: 1
        })
        .format(count)
        .replace(/K/g, "K");
    };

    // Mengisi jumlah berdasarkan data Backend.
    Object.entries(el.counts).forEach(([key, node]) => {

        if (!node) return;

        const rawCount = summary?.[key];
        const count = Number(rawCount);

        node.textContent = formatCount(rawCount);

        // Angka lengkap tetap dapat dilihat saat hover.
        node.title =
            Number.isSafeInteger(count) && count >= 0
                ? count.toLocaleString("id-ID")
                : String(rawCount ?? "0");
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


function photoURL(fotoPath) {

    // Jika Backend tidak mengirim foto
    if (!fotoPath) return "";

    // Jika foto berupa URL lengkap, gunakan langsung
    if (/^https?:\/\//i.test(fotoPath)) {
        return fotoPath;
    }

    // Mengambil alamat folder utama proyek
    const projectRoot = API_BASE_URL.replace(
        /\/backend\/api\/?$/,
        "/"
    );

    // Membersihkan path foto
    const cleanPath = String(fotoPath)
        .replace(/^\/+/, "")
        .replace(/^backend\//, "");

    // Menggabungkan URL foto seperti Dashboard User
    return new URL(cleanPath, projectRoot).href;
}


    // ========================================================
    // 8. MEMBUAT IKON PADA KARTU PENGADUAN
    // ========================================================


function svgIcon(name) {

    // SVG asli dari Figma.
    const icons = {

        pin: {
            width: 12,
            height: 16,
            viewBox: "0 0 12 16",
            content: `
                <path d="M6 0C2.69254 0 7.06038e-05 2.87056 7.06038e-05 6.3968C-0.0224291 11.5462 5.34001 15.6722 5.565 15.8481C5.6925 15.944 5.85 16 6 16C6.15 16 6.3075 15.952 6.435 15.8481C6.65999 15.6722 12.0224 11.5542 11.9999 6.3968C11.9999 2.87056 9.30746 0 6 0ZM6 9.5952C4.34252 9.5952 3.00004 8.16392 3.00004 6.3968C3.00004 4.62968 4.34252 3.1984 6 3.1984C7.65748 3.1984 8.99997 4.62968 8.99997 6.3968C8.99997 8.16392 7.65748 9.5952 6 9.5952Z" fill="#474747"/>
            `
        },

        calendar: {
            width: 16,
            height: 16,
            viewBox: "0 0 16 16",
            content: `
                <path d="M0 14.5C0 15.3281 0.767857 16 1.71429 16H14.2857C15.2321 16 16 15.3281 16 14.5V6H0V14.5ZM11.4286 8.375C11.4286 8.16875 11.6214 8 11.8571 8H13.2857C13.5214 8 13.7143 8.16875 13.7143 8.375V9.625C13.7143 9.83125 13.5214 10 13.2857 10H11.8571C11.6214 10 11.4286 9.83125 11.4286 9.625V8.375ZM11.4286 12.375C11.4286 12.1688 11.6214 12 11.8571 12H13.2857C13.5214 12 13.7143 12.1688 13.7143 12.375V13.625C13.7143 13.8313 13.5214 14 13.2857 14H11.8571C11.6214 14 11.4286 13.8313 11.4286 13.625V12.375ZM6.85714 8.375C6.85714 8.16875 7.05 8 7.28571 8H8.71429C8.95 8 9.14286 8.16875 9.14286 8.375V9.625C9.14286 9.83125 8.95 10 8.71429 10H7.28571C7.05 10 6.85714 9.83125 6.85714 9.625V8.375ZM6.85714 12.375C6.85714 12.1688 7.05 12 7.28571 12H8.71429C8.95 12 9.14286 12.1688 9.14286 12.375V13.625C9.14286 13.8313 8.95 14 8.71429 14H7.28571C7.05 14 6.85714 13.8313 6.85714 13.625V12.375ZM2.28571 8.375C2.28571 8.16875 2.47857 8 2.71429 8H4.14286C4.37857 8 4.57143 8.16875 4.57143 8.375V9.625C4.57143 9.83125 4.37857 10 4.14286 10H2.71429C2.47857 10 2.28571 9.83125 2.28571 9.625V8.375ZM2.28571 12.375C2.28571 12.1688 2.47857 12 2.71429 12H4.14286C4.37857 12 4.57143 12.1688 4.57143 12.375V13.625C4.57143 13.8313 4.37857 14 4.14286 14H2.71429C2.47857 14 2.28571 13.8313 2.28571 13.625V12.375ZM14.2857 2H12.5714V0.5C12.5714 0.225 12.3143 0 12 0H10.8571C10.5429 0 10.2857 0.225 10.2857 0.5V2H5.71429V0.5C5.71429 0.225 5.45714 0 5.14286 0H4C3.68571 0 3.42857 0.225 3.42857 0.5V2H1.71429C0.767857 2 0 2.67188 0 3.5V5H16V3.5C16 2.67188 15.2321 2 14.2857 2Z" fill="#474747"/>
            `
        },

        arrow: {
            width: 12,
            height: 21,
            viewBox: "0 0 12 21",
            content: `
                <path d="M1.25 1.25L10.25 10.25L1.25 19.25" stroke="black" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            `
        }
    };

    const icon = icons[name];

    if (!icon) {
        return document.createElementNS(
            "http://www.w3.org/2000/svg", "svg"
        );
    }

    const svg = document.createElementNS(
        "http://www.w3.org/2000/svg", "svg"
    );

    svg.setAttribute("viewBox", icon.viewBox);
    svg.setAttribute("width", icon.width);
    svg.setAttribute("height", icon.height);
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("admin-svg-" + name);

    // Semua path berasal dari konstanta SVG Figma di atas.
    svg.innerHTML = icon.content;

    return svg;
}



    
function metaItem(iconName, content) {

    // Pembungkus informasi lokasi atau tanggal.
    const item = document.createElement("span");
    item.className = "admin-meta-item";

    // Frame ikon sesuai Figma, lebar 35px.
    const iconFrame = document.createElement("span");
    iconFrame.className = "admin-meta-icon";

    iconFrame.append(svgIcon(iconName));

    // Teks lokasi atau tanggal dari Backend.
    const label = document.createElement("span");
    label.className = "admin-meta-label";
    label.textContent = String(content ?? "");

    item.append(iconFrame, label);

    return item;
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
            `detail-pengaduan-admin.html?id_pengaduan=${encodeURIComponent(id)}`;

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

// Ambil foto langsung dari URL Backend
const foto = photoURL(item.foto);

if (foto) {
    img.src = foto;
} else {
    img.alt = "Foto pengaduan tidak tersedia";
    img.style.display = "none";
}

// Jika URL foto gagal dimuat,
// jangan ganti dengan placeholder
img.addEventListener("error", () => {
    console.error(
        "Gagal memuat foto pengaduan:",
        img.src
    );

    img.style.display = "none";
});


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
        Number(pagination?.total_data) || 0
    );

    const totalPages = Math.max(
        0,
        Number(pagination?.total_pages) || 0
    );

    const current = Math.max(
        1,
        Math.min(
            Number(pagination?.current_page) || state.page,
            Math.max(1, totalPages)
        )
    );

    const limit = Math.max(
        1,
        Number(pagination?.per_page) || state.limit
    );

    state.totalPages = totalPages;
    state.page = current;

    const first = total > 0
        ? (current - 1) * limit + 1
        : 0;

    const last = Math.min(
        total,
        first + itemCount - 1
    );

    if (el.result) {
        el.result.textContent =
            `Menampilkan ${last} dari ${total}`;
    }

    el.pagination.replaceChildren();

    // Satu halaman tidak membutuhkan pagination.
    if (totalPages <= 1) {
        el.pagination.hidden = true;
        return;
    }

    el.pagination.hidden = false;

    // Tombol Prev
    el.pagination.append(
        pageButton(
            "‹ Prev",
            current - 1,
            current <= 1
        )
    );

    // Tambahkan tombol nomor halaman.
    const addPage = (page) => {
        el.pagination.append(
            pageButton(
                String(page),
                page,
                false,
                page === current
            )
        );
    };

    // Tambahkan tanda titik-titik.
    const addDots = () => {
        const dots = document.createElement("span");

        dots.className = "admin-page-dots";
        dots.textContent = "…";
        dots.setAttribute("aria-hidden", "true");

        el.pagination.append(dots);
    };

    // Mengikuti aturan Dashboard User.
    // Maksimal empat tombol nomor halaman.
    if (totalPages <= 4) {

        for (let page = 1; page <= totalPages; page++) {
            addPage(page);
        }

    } else {

        const start = Math.max(
            1,
            Math.min(current, totalPages - 3)
        );

        if (start + 3 >= totalPages) {

            // Empat halaman terakhir.
            for (
                let page = start;
                page <= totalPages;
                page++
            ) {
                addPage(page);
            }

        } else {

            // Tiga nomor + titik-titik + halaman terakhir.
            for (
                let page = start;
                page <= start + 2;
                page++
            ) {
                addPage(page);
            }

            addDots();
            addPage(totalPages);
        }
    }

    // Tombol Next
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
    // BATAS WAKTU REQUEST DASHBOARD
    // ========================================================

    async function requestWithTimeout(requestPromise, timeout = 10000) {
        let timeoutId;

        try {
            return await Promise.race([
                requestPromise,

                new Promise((_, reject) => {
                    timeoutId = setTimeout(() => {
                        reject(new Error("REQUEST_TIMEOUT"));
                    }, timeout);
                })
            ]);

        } finally {
            clearTimeout(timeoutId);
        }
    }


    // ========================================================
    // 13. MENGAMBIL DATA DARI BACKEND
    // ========================================================


async function loadDashboard() {

    const requestId = ++state.requestId;

    // Tampilkan loading terlebih dahulu.
    showPanel("loading");

    // Jika masih offline, kembali ke error state.
    if (!navigator.onLine) {
        showError();
        return;
    }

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

            
            const response = await requestWithTimeout(
                apiRequest(
                    `dashboard_admin.php?${params}`,
                    null,
                    "GET"
                ),
                10000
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

            // Abaikan error dari request lama.
            if (requestId !== state.requestId) {
                return;
            }

            console.error(
                "Gagal memuat Dashboard Admin:",
                error
            );

            if (!navigator.onLine) {
                showError(
                    "Koneksi internet terputus. " +
                    "Periksa koneksi lalu coba lagi."
                );

            } else if (error.message === "REQUEST_TIMEOUT") {
                showError(
                    "Waktu memuat data terlalu lama. " +
                    "Silakan coba lagi."
                );


            } else if (
                error.message === "NETWORK_ERROR" ||
                error.message === "SERVER_ERROR"
            ) {
                showError(
                    "Gagal mengambil data dari server. " +
                    "Silakan coba lagi."
                );


            } else {
                showError(
                    "Terjadi kesalahan saat memuat data " +
                    "pengaduan. Periksa koneksi internet " +
                    "Anda dan coba lagi."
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

        sessionStorage.setItem("adminDashboardTab", status);
        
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
// JUMLAH PENGADUAN PER HALAMAN
// Mendukung pilihan 5, 10, dan 20 baris
// ========================================================


const adminPageSize = document.getElementById("adminPageSize");

adminPageSize?.addEventListener("change", () => {
    const selectedLimit = Number(adminPageSize.value);

    if (![10, 25, 50, 100].includes(selectedLimit)) {
        return;
    }

    state.limit = selectedLimit;
    state.page = 1;

    loadDashboard();
});



    // ========================================================
    // 17. TOMBOL COBA LAGI
    // ========================================================

    


let retryTimer = null;

function retryDashboard() {

    // Jika retry sebelumnya belum berjalan, batalkan.
    clearTimeout(retryTimer);

    // Tampilkan loading ketika Coba Lagi diklik.
    showPanel("loading");

    // Beri kesempatan browser menampilkan loading.
    retryTimer = setTimeout(() => {
        retryTimer = null;

        // loadDashboard menangani offline,
        // kegagalan API, timeout, dan sukses.
        loadDashboard();

    }, 200);
}




    // Tombol retry utama.
    el.retry?.addEventListener(
        "click",
        retryDashboard
    );

    // Tombol retry alternatif apabila tersedia.
    $("btnRetryAdminList")?.addEventListener(
        "click",
        retryDashboard
    );



    
    // ========================================================
    // DETEKSI KONEKSI INTERNET DASHBOARD ADMIN
    // ========================================================

    // Ketika koneksi internet terputus.
    function handleDashboardOffline() {

        // Abaikan hasil request lama.
        ++state.requestId;

        // Batalkan retry yang masih dijadwalkan.
        clearTimeout(retryTimer);
        retryTimer = null;

        // Tampilkan error selama masih offline.
        showError();
    }

    // Ketika koneksi internet kembali.
    function handleDashboardOnline() {

        if (!navigator.onLine) {
            return;
        }

        // Ambil data kembali secara otomatis.
        // Loading menggantikan tampilan error.
        // Jika berhasil, daftar pengaduan muncul kembali.
        // Jika gagal, error tetap ditampilkan.
        loadDashboard();
    }

    // Internet terputus.
    window.addEventListener(
        "offline",
        handleDashboardOffline
    );

    // Mendukung offline-support.js.
    window.addEventListener(
        "fitk:offline",
        handleDashboardOffline
    );

    // Internet terhubung kembali.
    window.addEventListener(
        "online",
        handleDashboardOnline
    );

    // Periksa ketika halaman dibuka dalam keadaan offline.
    if (!navigator.onLine) {
        handleDashboardOffline();
    }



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

    selectStatus(state.status);

});