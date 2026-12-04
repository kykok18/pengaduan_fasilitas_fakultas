
<?php

require_once __DIR__ . '/../Models/LandingPage.php';
require_once __DIR__ . '/../Helpers/response.php';

class LandingPageController
{
    private $landingPageModel;

    public function __construct($conn)
    {
        $this->landingPageModel = new LandingPage($conn);
    }

    public function index()
    {
        // Mengambil statistik landing page.
        $statistics = $this->landingPageModel->getStatistics();

        if ($statistics === false) {
            errorResponse("Gagal mengambil statistik landing page", 500);
        }

        // Mengambil maksimal 3 pengaduan terkini.
        $latestComplaints = $this->landingPageModel->getLatestComplaints();

        if ($latestComplaints === false) {
            errorResponse("Gagal mengambil data pengaduan terkini", 500);
        }

        // Menggabungkan statistik dan pengaduan terkini
        // dalam satu response untuk kebutuhan landing page.
        successResponse(
            "Data landing page berhasil diambil",
            [
                "statistics" => $statistics,
                "latest_complaints" => $latestComplaints
            ]
        );
    }
}