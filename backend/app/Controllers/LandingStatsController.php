<?php

require_once __DIR__ . '/../Models/LandingStats.php';
require_once __DIR__ . '/../Helpers/response.php';

class LandingStatsController
{
    private $landingStatsModel;

    public function __construct($conn)
    {
        $this->landingStatsModel = new LandingStats($conn);
    }

    public function index()
    {
        // Mengambil statistik pengaduan dan fasilitas untuk landing page.
        $statistics = $this->landingStatsModel->getStatistics();

        if ($statistics === false) {
            errorResponse('Gagal mengambil statistik landing page', 500);
        }

        successResponse(
            'Statistik landing page berhasil diambil',
            $statistics
        );
    }
}