document.addEventListener("DOMContentLoaded", () => {

    // ==================================================
    // INTEGRASI DATA LANDING PAGE
    // Statistik dan pengaduan terkini diambil dari satu API.
    // ==================================================

    const statsSkeleton = document.getElementById("statsSkeleton");
    const statsContent = document.getElementById("statsContent");

    const complaintsSkeleton = document.getElementById("pengaduanSkeleton");
    const complaintsContent = document.getElementById("pengaduanContent");
    const complaintsContainer = complaintsContent
        ? complaintsContent.querySelector(".reports-list")
        : null;

    // Menghubungkan field statistik Backend dengan elemen HTML.
    const statElements = {
        total_pengaduan: document.getElementById("totalPengaduan"),
        sedang_ditangani: document.getElementById("sedangDitangani"),
        fasilitas_dilaporkan: document.getElementById("fasilitasDilaporkan"),
        pengaduan_selesai: document.getElementById("pengaduanSelesai")
    };

    // Menampilkan bagian statistik setelah request selesai.
    const showStatsContent = () => {
        statsSkeleton?.classList.add("skeleton-hidden");
        statsContent?.classList.remove("skeleton-hidden");
    };

    // Menampilkan bagian pengaduan setelah request selesai.
    const showComplaintsContent = () => {
        complaintsSkeleton?.classList.add("skeleton-hidden");
        complaintsContent?.classList.remove("skeleton-hidden");
    };

    // Menampilkan tanda fallback jika statistik gagal dimuat.
    const showStatsFallback = () => {
        Object.values(statElements).forEach((element) => {
            if (element) {
                element.textContent = "—";
            }
        });

        showStatsContent();
    };

    // Format tanggal dari created_at menjadi format Indonesia.
    const formatTanggal = (dateValue) => {
        if (!dateValue) return "-";

        const date = new Date(
            String(dateValue).replace(" ", "T")
        );

        if (Number.isNaN(date.getTime())) {
            return String(dateValue);
        }

        return date.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    // Mengubah status database menjadi label dan class CSS.
    const getStatusInfo = (status) => {
        const statusMap = {
            diajukan: {
                label: "Diajukan",
                className: "status-proses"
            },
            diproses: {
                label: "Dalam Perbaikan",
                className: "status-perbaikan"
            },
            "dalam perbaikan": {
                label: "Dalam Perbaikan",
                className: "status-perbaikan"
            },
            selesai: {
                label: "Selesai",
                className: "status-selesai"
            }
        };

        const normalizedStatus = String(status || "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");

        return statusMap[normalizedStatus] || {
            label: status || "Tidak diketahui",
            className: "status-proses"
        };
    };

    // Membentuk URL foto berdasarkan folder utama proyek.
    // Polanya mengikuti helper getFotoURL() pada dashboard.js.
    const getFotoURL = (fotoPath) => {
        if (!fotoPath) {
            return new URL(
                "img/foto-placeholder.png",
                document.baseURI
            ).href;
        }

        if (/^https?:\/\//i.test(fotoPath)) {
            return fotoPath;
        }

        const projectRoot = API_BASE_URL.replace(
            /\/backend\/api\/?$/,
            "/"
        );

        const cleanPath = String(fotoPath)
            .replace(/^\/+/, "")
            .replace(/^backend\//, "");

        return new URL(cleanPath, projectRoot).href;
    };

    // Membuat elemen metadata dengan aman menggunakan textContent.
    const createMetaItem = (iconClass, text) => {
        const item = document.createElement("span");

        const icon = document.createElement("i");
        icon.className = iconClass;
        icon.setAttribute("aria-hidden", "true");

        item.appendChild(icon);
        item.appendChild(document.createTextNode(` ${text || "-"}`));

        return item;
    };

    // Membuat elemen jumlah upvote/downvote/komentar.
    const createActionItem = (iconClass, value) => {
        const item = document.createElement("span");

        const icon = document.createElement("i");
        icon.className = iconClass;
        icon.setAttribute("aria-hidden", "true");

        const count = Number(value);
        const safeCount = Number.isFinite(count) && count >= 0
            ? count
            : 0;

        item.appendChild(icon);
        item.appendChild(
            document.createTextNode(
                ` ${typeof formatJumlah === "function"
                    ? formatJumlah(safeCount)
                    : String(Math.floor(safeCount))}`
            )
        );

        return item;
    };

    // Membuat satu kartu pengaduan berdasarkan data API.
    const createComplaintCard = (item) => {
        const card = document.createElement("div");
        card.className = "report-card";

        // Bagian gambar dan badge.
        const reportImage = document.createElement("div");
        reportImage.className = "report-image";

        const image = document.createElement("img");
        image.alt = item.judul
            ? `Foto pengaduan ${item.judul}`
            : "Foto pengaduan";
        image.loading = "lazy";

        const placeholderURL = new URL(
            "img/foto-placeholder.png",
            document.baseURI
        ).href;

        image.addEventListener("error", () => {
            if (image.src !== placeholderURL) {
                image.src = placeholderURL;
            }
        });

        image.src = getFotoURL(item.foto);

        const categoryBadge = document.createElement("span");
        categoryBadge.className = "badge badge-category";
        categoryBadge.textContent = item.nama_fasilitas || "Fasilitas";

        const statusInfo = getStatusInfo(item.status);

        const statusBadge = document.createElement("span");
        statusBadge.className = `badge badge-status ${statusInfo.className}`;
        statusBadge.textContent = statusInfo.label;

        reportImage.appendChild(image);
        reportImage.appendChild(categoryBadge);
        reportImage.appendChild(statusBadge);

        // Bagian konten pengaduan.
        const reportContent = document.createElement("div");
        reportContent.className = "report-content";

        const title = document.createElement("h3");
        title.textContent = item.judul || "Tanpa Judul";

        const reportMeta = document.createElement("div");
        reportMeta.className = "report-meta";

        reportMeta.appendChild(
            createMetaItem("fas fa-map-marker-alt", item.lokasi)
        );

        reportMeta.appendChild(
            createMetaItem("fas fa-calendar-alt", formatTanggal(item.created_at))
        );

        // Bagian jumlah interaksi dan tautan detail.
        const reportFooter = document.createElement("div");
        reportFooter.className = "report-footer";

        const reportActions = document.createElement("div");
        reportActions.className = "report-actions";

        reportActions.appendChild(
            createActionItem("fas fa-thumbs-up", item.upvote_count)
        );

        reportActions.appendChild(
            createActionItem("fas fa-thumbs-down", item.downvote_count)
        );

        reportActions.appendChild(
            createActionItem("fas fa-comment", item.comment_count)
        );

        const detailLink = document.createElement("a");
        detailLink.href = "login.html";
        detailLink.className = "link-detail";
        detailLink.appendChild(
            document.createTextNode("Lihat detail ")
        );

        const arrowIcon = document.createElement("i");
        arrowIcon.className = "fas fa-arrow-right";
        arrowIcon.setAttribute("aria-hidden", "true");

        detailLink.appendChild(arrowIcon);

        reportFooter.appendChild(reportActions);
        reportFooter.appendChild(detailLink);

        reportContent.appendChild(title);
        reportContent.appendChild(reportMeta);
        reportContent.appendChild(reportFooter);

        card.appendChild(reportImage);
        card.appendChild(reportContent);

        return card;
    };

    // Menampilkan maksimal tiga pengaduan terkini dari API.
    const renderLatestComplaints = (complaints) => {
        if (!complaintsContainer) return;

        // Hapus kartu statis/dummy yang sebelumnya ada di HTML.
        complaintsContainer.replaceChildren();

        if (!Array.isArray(complaints) || complaints.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "Belum ada pengaduan terkini.";
            emptyMessage.className = "empty-complaints-message";

            complaintsContainer.appendChild(emptyMessage);
            return;
        }

        complaints.slice(0, 3).forEach((item) => {
            complaintsContainer.appendChild(
                createComplaintCard(item)
            );
        });
    };

    // Memvalidasi dan menampilkan data statistik.
    const renderStatistics = (statistics) => {
        if (!statistics || typeof statistics !== "object") {
            throw new Error("Data statistik tidak ditemukan.");
        }

        const keys = Object.keys(statElements);

        keys.forEach((key) => {
            const value = statistics[key];

            if (
                value === null ||
                value === undefined ||
                !Number.isInteger(Number(value)) ||
                Number(value) < 0
            ) {
                throw new Error(`Data statistik ${key} tidak valid.`);
            }

            const element = statElements[key];

            if (element) {
                element.textContent = Number(value).toLocaleString("id-ID");
            }
        });

        showStatsContent();
    };

    // Mengambil seluruh data landing page melalui satu endpoint.
    const loadLandingPage = async () => {
        try {
            const response = await apiGetLandingPage();

            if (!response.ok || !response.data) {
                throw new Error(
                    response.message || "Gagal mengambil data landing page."
                );
            }

            const data = response.data;

            // Memastikan kedua bagian response tersedia.
            if (!Array.isArray(data.latest_complaints)) {
                throw new Error(
                    "Format data pengaduan terkini tidak valid."
                );
            }

            // Menampilkan statistik dan pengaduan terkini.
            renderStatistics(data.statistics);
            renderLatestComplaints(data.latest_complaints);

        } catch (error) {
            console.error(
                "Gagal memuat data Landing Page:",
                error
            );

            showStatsFallback();

            // Jangan menampilkan kartu dummy ketika API gagal.
            if (complaintsContainer) {
                complaintsContainer.replaceChildren();

                const errorMessage = document.createElement("p");
                errorMessage.textContent =
                    "Pengaduan terkini belum dapat dimuat.";
                errorMessage.className = "empty-complaints-message";

                complaintsContainer.appendChild(errorMessage);
            }

        } finally {
            // Pastikan kedua skeleton disembunyikan setelah request selesai.
            showStatsContent();
            showComplaintsContent();
        }
    };

    loadLandingPage();
});