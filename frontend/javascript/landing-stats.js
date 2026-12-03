
document.addEventListener("DOMContentLoaded", () => {

    // ==================================================
    // INTEGRASI STATISTIK LANDING PAGE
    // ==================================================

    const statsSkeleton = document.getElementById("statsSkeleton");
    const statsContent = document.getElementById("statsContent");

    // Menghubungkan field respons Backend dengan HTML.
    const statElements = {
        total_pengaduan: document.getElementById("totalPengaduan"),
        sedang_ditangani: document.getElementById("sedangDitangani"),
        fasilitas_dilaporkan: document.getElementById("fasilitasDilaporkan"),
        pengaduan_selesai: document.getElementById("pengaduanSelesai")
    };

    // Menampilkan kartu statistik setelah request selesai.
    const showStatsContent = () => {
        statsSkeleton?.classList.add("skeleton-hidden");
        statsContent?.classList.remove("skeleton-hidden");
    };

    // Jika API gagal, angka dummy tidak ditampilkan.
    const showFallback = () => {
        Object.values(statElements).forEach((element) => {
            if (element) {
                element.textContent = "—";
            }
        });

        showStatsContent();
    };

    // Mengambil statistik dari Backend.
    const loadLandingStats = async () => {
        try {
            const response = await apiGetLandingStats();

            if (
                !response.ok ||
                !response.data
            ) {
                throw new Error(
                    response.message || "Gagal mengambil statistik."
                );
            }

            const data = response.data;

            // Validasi nilai sebelum dimasukkan ke HTML.
            for (const key of Object.keys(statElements)) {
                const value = data[key];

                if (
                    value === null ||
                    value === undefined ||
                    !Number.isInteger(Number(value)) ||
                    Number(value) < 0
                ) {
                    throw new Error(
                        `Data statistik ${key} tidak valid.`
                    );
                }
            }

            // Memperbarui angka keempat kartu.
            Object.entries(statElements).forEach(([key, element]) => {
                if (!element) return;

                element.textContent = Number(
                    data[key]
                ).toLocaleString("id-ID");
            });

            showStatsContent();

        } catch (error) {
            console.error(
                "Gagal memuat statistik Landing Page:",
                error
            );

            showFallback();
        }
    };

    loadLandingStats();
});
