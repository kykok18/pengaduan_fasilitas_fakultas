<?php

require_once __DIR__ . '/../Models/Pengaduan.php';
require_once __DIR__ . '/../Models/Vote.php';
require_once __DIR__ . '/../Models/Komentar.php';
require_once __DIR__ . '/../Helpers/response.php';

class DetailPengaduanAdminController
{
    private $pengaduanModel;
    private $voteModel;
    private $komentarModel;

    public function __construct($conn)
    {
        $this->pengaduanModel = new Pengaduan($conn);
        $this->voteModel = new Vote($conn);
        $this->komentarModel = new Komentar($conn);
    }

    /**
     * Menampilkan detail pengaduan khusus Admin.
     * Admin hanya dapat melihat data, tanpa melakukan interaksi.
     */
    public function detailPengaduan()
    {
        // Validasi ID pengaduan.
        $idPengaduan = $_GET['id_pengaduan'] ?? null;

        if ($idPengaduan === null || $idPengaduan === '') {
            errorResponse("ID pengaduan wajib diisi", 400);
        }

        if (!is_string($idPengaduan)) {
            errorResponse("ID pengaduan tidak valid", 400);
        }

        $idPengaduan = filter_var(
            $idPengaduan,
            FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 1]]
        );

        if ($idPengaduan === false) {
            errorResponse("ID pengaduan tidak valid", 400);
        }

        // Ambil data utama pengaduan.
        $pengaduan = $this->pengaduanModel->getDetailPengaduanAdmin(
            $idPengaduan
        );

        if ($pengaduan === false) {
            errorResponse("Gagal mengambil detail pengaduan", 500);
        }

        if ($pengaduan === null) {
            errorResponse("Pengaduan tidak ditemukan", 404);
        }

        // Ambil jumlah Upvote dan Downvote seluruh pengguna.
        $vote = $this->voteModel->getVoteCount($idPengaduan);

        if ($vote === false) {
            errorResponse("Gagal mengambil jumlah vote pengaduan", 500);
        }

        // Ambil daftar komentar beserta nama penulis.
        $komentar = $this->komentarModel->getDaftarKomentar(
            $idPengaduan
        );

        if ($komentar === false) {
            errorResponse("Gagal mengambil daftar komentar pengaduan", 500);
        }

        // Kirim seluruh data setelah semua query berhasil.
        successResponse(
            "Detail pengaduan berhasil diambil",
            [
                "pengaduan" => $pengaduan,
                "vote" => $vote,
                "total_komentar" => count($komentar),
                "komentar" => $komentar
            ]
        );
    }
}
