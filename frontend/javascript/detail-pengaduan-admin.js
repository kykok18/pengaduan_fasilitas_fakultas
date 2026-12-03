
/* ============================================================
   US-16B-FE — DETAIL PENGADUAN ADMIN
   FITK SIBER AHSAN

   Endpoint:
   GET detail_pengaduan_admin.php?id_pengaduan=...

   Fitur:
   - Detail pengaduan berdasarkan ID
   - Foto menggunakan URL Backend
   - Status diproses = Dalam Perbaikan
   - Jumlah Upvote dan Downvote (read-only)
   - Daftar komentar (read-only)
   - Loading, error, not found, empty komentar
   - Pemeriksaan akses melalui AdminMiddleware
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ========================================================
    // 1. ELEMENT HTML
    // ========================================================

    const $ = (id) => document.getElementById(id);

    const el = {
        sidebar: $("adminSidebar"),
        overlay: $("sidebarOverlay"),
        menuToggle: $("menuToggle"),

        avatar: $("adminInitial"),

        state: $("detailState"),
        placeholder: $("statePlaceholder"),

        detailCard: $("detailCard"),
        commentCard: $("commentCard"),

        photo: $("detailPhoto"),
        category: $("detailCategory"),
        status: $("detailStatus"),

        title: $("detailTitle"),
        location: $("detailLocation"),
        date: $("detailDate"),
        description: $("detailDescription"),

        upvote: $("upvoteCount"),
        downvote: $("downvoteCount"),

        commentCount: $("commentCount"),
        commentList: $("commentList")
    };

    // ========================================================
    // 2. MENGAMBIL ID PENGADUAN DARI URL
    // ========================================================

    const params = new URLSearchParams(
        window.location.search
    );

    const idPengaduan = params.get("id_pengaduan");

    const validId =
        typeof idPengaduan === "string" &&
        /^[1-9]\d*$/.test(idPengaduan) &&
        Number.isSafeInteger(Number(idPengaduan));

    // Nomor request untuk mencegah respons lama
    // menimpa data dari request terbaru.
    let requestId = 0;

    // ========================================================
    // 3. SIDEBAR RESPONSIVE
    // ========================================================

    function setSidebar(open) {
        el.sidebar?.classList.toggle("open", open);
        el.overlay?.classList.toggle("visible", open);

        el.menuToggle?.setAttribute(
            "aria-expanded",
            String(open)
        );

        el.overlay?.setAttribute(
            "aria-hidden",
            String(!open)
        );
    }

    el.menuToggle?.addEventListener("click", () => {
        const open = !el.sidebar?.classList.contains("open");
        setSidebar(open);
    });

    el.overlay?.addEventListener("click", () => {
        setSidebar(false);
    });

    // Logout belum menjadi bagian US-16B-FE.
    // Tidak menambahkan modal atau request logout.

    // ========================================================
    // 4. TAMPILAN PROFIL ADMIN
    // ========================================================

    if (typeof getUserSession === "function") {
        const user = getUserSession();

        if (user?.nama && el.avatar) {
            el.avatar.textContent = String(user.nama)
                .charAt(0)
                .toUpperCase();
        }
    }

    // Catatan:
    // Identitas localStorage bukan sumber otorisasi.
    // Hak akses Admin diverifikasi oleh Backend PHP
    // melalui AdminMiddleware dan PHP Session.

    // ========================================================
    // 5. FORMAT TANGGAL
    // ========================================================

    function formatDate(value) {
        if (!value) return "-";

        const stringDate = String(value).trim();

        const parsed = new Date(
            stringDate.replace(" ", "T")
        );

        if (Number.isNaN(parsed.getTime())) {
            return stringDate;
        }

        return parsed.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // ========================================================
    // 6. FOTO PENGADUAN — SAMA SEPERTI DASHBOARD USER
    // ========================================================

    function photoURL(fotoPath) {

        // Jika tidak ada foto, tidak gunakan placeholder.
        if (!fotoPath) return "";

        const path = String(fotoPath).trim();

        if (!path) return "";

        // URL foto dari Cloudinary atau sumber HTTPS.
        if (/^https?:\/\//i.test(path)) {
            return path;
        }

        // Hindari skema URL yang tidak aman dan traversal path.
        if (
            !/^[a-zA-Z0-9_./-]+$/.test(path) ||
            path.split("/").includes("..")
        ) {
            return "";
        }

        if (typeof API_BASE_URL !== "string") {
            return "";
        }

        // Mengikuti Dashboard User:
        // Hapus /backend/api dari URL API
        // agar foto mengarah ke folder proyek.

        const projectRoot = API_BASE_URL.replace(
            /\/backend\/api\/?$/,
            "/"
        );

        const cleanPath = path
            .replace(/^\/+/, "")
            .replace(/^backend\//, "");

        // Contoh:
        // uploads/pengaduan/nama-foto.jpg
        //
        // Hasil:
        // http://localhost/pengaduan_fasilitas_fakultas/
        // uploads/pengaduan/nama-foto.jpg

        return new URL(cleanPath, projectRoot).href;
    }

    // ========================================================
    // 7. PEMETAAN STATUS BACKEND
    // ========================================================

    function getStatusInfo(statusValue) {

        const normalized = String(statusValue ?? "")
            .toLowerCase()
            .trim()
            .replace(/_/g, " ")
            .replace(/\s+/g, " ");

        const statusMap = {

            "diajukan": {
                label: "Diajukan",
                className: "diajukan"
            },

            "diproses": {
                label: "Dalam Perbaikan",
                className: "dalam-perbaikan"
            },

            "dalam perbaikan": {
                label: "Dalam Perbaikan",
                className: "dalam-perbaikan"
            },

            "selesai": {
                label: "Selesai",
                className: "selesai"
            },

            "ditolak": {
                label: "Ditolak",
                className: "ditolak"
            }
        };

        return statusMap[normalized] || {
            label: statusValue || "Tidak diketahui",
            className: ""
        };
    }

    // ========================================================
    // 8. MENAMPILKAN LOADING / ERROR / NOT FOUND
    // ========================================================

    function showState(type) {

        el.detailCard.hidden = true;
        el.commentCard.hidden = true;

        el.state.hidden = false;
        el.placeholder.hidden = false;

        // -------------------------------
        // LOADING
        // -------------------------------

        if (type === "loading") {

            el.state.innerHTML = `
                <div class="detail-state">

                    <span class="state-ring">
                        <span class="state-spinner"></span>
                    </span>

                    <h2>Loading...</h2>

                    <p>
                        Mohon tunggu sebentar, data
                        pengaduan sedang dimuat.
                    </p>

                </div>
            `;

            return;
        }

        // -------------------------------
        // PENGADUAN TIDAK DITEMUKAN
        // -------------------------------

        if (type === "not-found") {

            el.state.innerHTML = `
                <div class="detail-state">

                    <span class="state-ring">

                        <svg viewBox="0 0 32 32"
                             fill="none"
                             stroke="currentColor"
                             stroke-width="2"
                             aria-hidden="true">

                            <circle
                                cx="13"
                                cy="13"
                                r="9"
                            />

                            <path d="m20 20 9 9"/>
                        </svg>

                    </span>

                    <h2>
                        Pengaduan Tidak Ditemukan
                    </h2>

                    <p>
                        Pengaduan yang Anda akses tidak
                        ditemukan atau sudah tidak tersedia
                        dalam sistem.
                    </p>

                </div>
            `;

            return;
        }

        // -------------------------------
        // ERROR
        // -------------------------------

        el.state.innerHTML = `
            <div class="detail-state">

                <span class="state-ring error-ring">
                </span>

                <h2>Gagal Memuat Pengaduan</h2>

                <p>
                    Terjadi kesalahan saat memuat data
                    pengaduan. Periksa koneksi internet
                    Anda dan coba lagi.
                </p>

                <button
                    type="button"
                    class="state-retry"
                    id="detailRetryButton">
                    Coba Lagi
                </button>

            </div>
        `;

        $("detailRetryButton")?.addEventListener(
            "click",
            loadDetail
        );
    }

    // ========================================================
    // 9. MENAMPILKAN FOTO DARI URL BACKEND
    // ========================================================

    function renderPhoto(fotoPath) {

        const image = el.photo;
        const url = photoURL(fotoPath);

        // Bersihkan atribut dari gambar sebelumnya.
        image.removeAttribute("src");
        image.onerror = null;

        // Jika tidak ada URL, sembunyikan elemen gambar.
        if (!url) {
            image.hidden = true;
            image.alt = "Foto pengaduan tidak tersedia";
            return;
        }

        image.hidden = false;
        image.alt = "Foto bukti pengaduan";

        // Jika URL foto gagal dimuat, jangan
        // mengalihkan ke foto-placeholder.png.
        image.onerror = () => {
            console.error(
                "Gagal memuat foto pengaduan:",
                url
            );

            image.hidden = true;
        };

        image.src = url;
    }

    // ========================================================
    // 10. MEMBUAT EMPTY STATE KOMENTAR
    // ========================================================

    function renderEmptyComments() {

        const empty = document.createElement("div");

        empty.className = "comment-empty";

        empty.innerHTML = `
            <svg viewBox="0 0 24 24"
                 fill="currentColor"
                 aria-hidden="true">

                <path
                    d="M12 3C5.9 3 1 6.8 1 11.5c0 2.2 1 4.1 2.7 5.6L2 21l5.2-2.2c1.5.5 3.1.7 4.8.7 6.1 0 11-3.8 11-8.5S18.1 3 12 3Z"
                />
            </svg>

            <span>
                Belum ada komentar pada pengaduan ini.
            </span>
        `;

        el.commentList.appendChild(empty);
    }

    // ========================================================
    // 11. RENDER SATU KOMENTAR
    // ========================================================

    function createComment(comment) {

        const item = document.createElement("article");

        item.className = "comment-row";

        // Bagian nama dan tanggal.
        const top = document.createElement("div");

        top.className = "comment-row-top";

        const author = document.createElement("span");

        author.className = "comment-author";
        author.textContent =
            comment.nama || "Pengguna";

        const date = document.createElement("time");

        date.className = "comment-date";
        date.textContent = formatDate(
            comment.created_at
        );

        // Isi komentar.
        const message = document.createElement("p");

        message.className = "comment-message";
        message.textContent =
            comment.isi_komentar || "";

        // Menggunakan textContent agar isi komentar
        // tidak dijalankan sebagai HTML.
        top.append(author, date);

        item.append(top, message);

        return item;
    }

    // ========================================================
    // 12. MENAMPILKAN DAFTAR KOMENTAR
    // ========================================================

    function renderComments(comments, totalComments) {

        el.commentList.replaceChildren();

        const jumlah = Number(totalComments);

        const count =
            Number.isSafeInteger(jumlah) &&
            jumlah >= 0
                ? jumlah
                : comments.length;

        el.commentCount.textContent = String(count);

        // Belum ada komentar.
        if (comments.length === 0) {
            renderEmptyComments();
            return;
        }

        // Tampilkan setiap komentar.
        comments.forEach((comment) => {
            el.commentList.appendChild(
                createComment(comment)
            );
        });
    }

    // ========================================================
    // 13. RENDER DETAIL PENGADUAN
    // ========================================================

    function renderDetail(data) {

        // Respons Backend:
        //
        // data.pengaduan
        // data.vote
        // data.total_komentar
        // data.komentar

        if (
            !data ||
            !data.pengaduan ||
            !data.vote ||
            !Array.isArray(data.komentar)
        ) {
            throw new Error(
                "Struktur respons API tidak sesuai."
            );
        }

        const pengaduan = data.pengaduan;
        const vote = data.vote;
        const comments = data.komentar;

        // ------------------------------------
        // FOTO
        // ------------------------------------

        renderPhoto(pengaduan.foto);

        // ------------------------------------
        // KATEGORI FASILITAS
        // ------------------------------------

        el.category.textContent =
            pengaduan.nama_fasilitas || "Fasilitas";

        // ------------------------------------
        // STATUS
        // ------------------------------------

        const statusInfo = getStatusInfo(
            pengaduan.status
        );

        el.status.className =
            "detail-status " + statusInfo.className;

        el.status.textContent = statusInfo.label;

        // ------------------------------------
        // JUDUL
        // ------------------------------------

        el.title.textContent =
            pengaduan.judul || "Pengaduan tanpa judul";

        // ------------------------------------
        // LOKASI
        // ------------------------------------

        el.location.textContent =
            pengaduan.lokasi || "-";

        // ------------------------------------
        // TANGGAL
        // ------------------------------------

        el.date.textContent = formatDate(
            pengaduan.created_at
        );

        // ------------------------------------
        // DESKRIPSI
        // ------------------------------------

        el.description.textContent =
            pengaduan.deskripsi || "-";

        // ------------------------------------
        // UPVOTE DAN DOWNVOTE
        // ------------------------------------

        el.upvote.textContent = String(
            Math.max(0, Number(vote.upvote) || 0)
        );

        el.downvote.textContent = String(
            Math.max(0, Number(vote.downvote) || 0)
        );

        // Tidak ada event klik pada vote.

        // ------------------------------------
        // KOMENTAR
        // ------------------------------------

        renderComments(
            comments,
            data.total_komentar
        );

        // ------------------------------------
        // MENAMPILKAN HALAMAN DETAIL
        // ------------------------------------

        el.state.hidden = true;
        el.placeholder.hidden = true;

        el.detailCard.hidden = false;
        el.commentCard.hidden = false;
    }

    // ========================================================
    // 14. REQUEST DATA DETAIL DARI BACKEND
    // ========================================================

    async function loadDetail() {

        // Jika URL tidak memiliki ID yang valid.
        if (!validId) {
            showState("not-found");
            return;
        }

        // Nomor request yang sedang berjalan.
        const currentRequest = ++requestId;

        showState("loading");

        try {

            if (typeof apiRequest !== "function") {
                throw new Error(
                    "Fungsi apiRequest tidak ditemukan."
                );
            }

            // Endpoint khusus Admin.
            // PHP Session dikirim melalui api.js.

            const endpoint =
                "detail_pengaduan_admin.php" +
                "?id_pengaduan=" +
                encodeURIComponent(idPengaduan);

            const response = await apiRequest(
                endpoint,
                null,
                "GET"
            );

            // Abaikan respons request lama.
            if (currentRequest !== requestId) {
                return;
            }

            // ------------------------------------
            // AKSES TIDAK SAH / BUKAN ADMIN
            // ------------------------------------

            if (
                response.httpStatus === 401 ||
                response.httpStatus === 403
            ) {

                // Hanya membersihkan profil lokal.
                // PHP Session dikelola Backend.
                if (
                    typeof clearUserSession === "function"
                ) {
                    clearUserSession();
                }

                window.location.replace(
                    "login-admin.html"
                );

                return;
            }

            // ------------------------------------
            // PENGADUAN TIDAK DITEMUKAN
            // ------------------------------------

            if (response.httpStatus === 404) {
                showState("not-found");
                return;
            }

            // ------------------------------------
            // VALIDASI RESPONS
            // ------------------------------------

            if (!response.ok || !response.data) {
                throw new Error(
                    response.message ||
                    "Gagal mengambil data pengaduan."
                );
            }

            // ------------------------------------
            // TAMPILKAN DETAIL
            // ------------------------------------

            renderDetail(response.data);

        } catch (error) {

            // Jangan timpa tampilan dari request baru.
            if (currentRequest !== requestId) {
                return;
            }

            console.error(
                "Gagal memuat Detail Pengaduan Admin:",
                error
            );

            showState("error");
        }
    }

    // ========================================================
    // 15. MEMUAT ULANG KETIKA KEMBALI DARI BFCache
    // ========================================================

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            loadDetail();
        }
    });

    // ========================================================
    // 16. MENJALANKAN DETAIL PERTAMA KALI
    // ========================================================

    loadDetail();

});
