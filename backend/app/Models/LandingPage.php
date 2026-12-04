
<?php

class LandingPage
{
    private $conn;

    public function __construct($conn)
    {
        $this->conn = $conn;
    }

    /**
     * Mengambil ringkasan statistik untuk landing page.
     * Fasilitas dihitung berdasarkan id_fasilitas yang unik
     * dan hanya fasilitas yang pernah memiliki pengaduan.
     */
    public function getStatistics()
    {
        $query = "
            SELECT
                COUNT(*) AS total_pengaduan,
                COALESCE(SUM(CASE WHEN status = 'dalam perbaikan' THEN 1 ELSE 0 END), 0) AS sedang_ditangani,
                COUNT(DISTINCT id_fasilitas) AS fasilitas_dilaporkan,
                COALESCE(SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END), 0) AS pengaduan_selesai
            FROM pengaduan
        ";

        $stmt = mysqli_prepare($this->conn, $query);

        if (!$stmt) {
            error_log('Gagal menyiapkan query statistik landing page: ' . mysqli_error($this->conn));
            return false;
        }

        if (!mysqli_stmt_execute($stmt)) {
            error_log('Gagal menjalankan query statistik landing page: ' . mysqli_stmt_error($stmt));
            mysqli_stmt_close($stmt);
            return false;
        }

        $result = mysqli_stmt_get_result($stmt);

        if ($result === false) {
            error_log('Gagal mengambil hasil statistik landing page: ' . mysqli_stmt_error($this->conn));
            mysqli_stmt_close($stmt);
            return false;
        }

        $row = mysqli_fetch_assoc($result);

        mysqli_free_result($result);
        mysqli_stmt_close($stmt);

        if ($row === null) {
            error_log('Hasil query statistik landing page tidak ditemukan.');
            return false;
        }

        return [
            'total_pengaduan' => (int) $row['total_pengaduan'],
            'sedang_ditangani' => (int) $row['sedang_ditangani'],
            'fasilitas_dilaporkan' => (int) $row['fasilitas_dilaporkan'],
            'pengaduan_selesai' => (int) $row['pengaduan_selesai']
        ];
    }

    /**
     * Mengambil maksimal 3 pengaduan terkini untuk landing page.
     * Pengaduan berstatus ditolak tidak ditampilkan, mengikuti
     * ketentuan daftar pengaduan pada Dashboard.
     * Pengurutan berdasarkan created_at terbaru, lalu id_pengaduan.
     */
    public function getLatestComplaints()
    {
        $query = "
            SELECT
                p.id_pengaduan,
                p.judul,
                p.lokasi,
                p.status,
                p.foto,
                p.created_at,
                f.nama_fasilitas,
                COALESCE(vc.upvote_count, 0) AS upvote_count,
                COALESCE(vc.downvote_count, 0) AS downvote_count,
                COALESCE(kc.comment_count, 0) AS comment_count
            FROM pengaduan p
            LEFT JOIN fasilitas f ON f.id_fasilitas = p.id_fasilitas
            LEFT JOIN (
                SELECT
                    id_pengaduan,
                    SUM(CASE WHEN tipe_vote = 'upvote' THEN 1 ELSE 0 END) AS upvote_count,
                    SUM(CASE WHEN tipe_vote = 'downvote' THEN 1 ELSE 0 END) AS downvote_count
                FROM vote
                GROUP BY id_pengaduan
            ) vc ON vc.id_pengaduan = p.id_pengaduan
            LEFT JOIN (
                SELECT
                    id_pengaduan,
                    COUNT(*) AS comment_count
                FROM komentar
                GROUP BY id_pengaduan
            ) kc ON kc.id_pengaduan = p.id_pengaduan
            WHERE p.status <> 'ditolak'
            ORDER BY p.created_at DESC, p.id_pengaduan DESC
            LIMIT 3
        ";

        $stmt = mysqli_prepare($this->conn, $query);

        if (!$stmt) {
            error_log('Gagal menyiapkan query pengaduan terkini: ' . mysqli_error($this->conn));
            return false;
        }

        if (!mysqli_stmt_execute($stmt)) {
            error_log('Gagal menjalankan query pengaduan terkini: ' . mysqli_stmt_error($stmt));
            mysqli_stmt_close($stmt);
            return false;
        }

        $result = mysqli_stmt_get_result($stmt);

        if ($result === false) {
            error_log('Gagal mengambil hasil pengaduan terkini: ' . mysqli_stmt_error($stmt));
            mysqli_stmt_close($stmt);
            return false;
        }

        $complaints = mysqli_fetch_all($result, MYSQLI_ASSOC);

        mysqli_free_result($result);
        mysqli_stmt_close($stmt);

        // Menjaga tipe data numerik agar konsisten pada response JSON.
        foreach ($complaints as &$complaint) {
            $complaint['id_pengaduan'] = (int) $complaint['id_pengaduan'];
            $complaint['upvote_count'] = (int) $complaint['upvote_count'];
            $complaint['downvote_count'] = (int) $complaint['downvote_count'];
            $complaint['comment_count'] = (int) $complaint['comment_count'];
        }
        unset($complaint);

        return $complaints;
    }
}