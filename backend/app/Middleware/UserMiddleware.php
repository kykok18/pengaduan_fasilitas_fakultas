<?php

require_once __DIR__ . '/AuthMiddleware.php';
require_once __DIR__ . '/../Models/User.php';
require_once __DIR__ . '/../Helpers/response.php';

class UserMiddleware
{
    /**
     * Memastikan pengguna sudah login dan memiliki role user.
     *
     * Role diperiksa dari session dan database.
     */
    public static function handle($conn)
    {
        // Pastikan session valid.
        AuthMiddleware::handle();

        // Pemeriksaan cepat dari session.
        if (($_SESSION['role'] ?? '') !== 'user') {
            errorResponse(
                "Akun ini tidak memiliki akses pengguna",
                403
            );
        }

        // Pemeriksaan ulang role dari database.
        $userModel = new User($conn);
        $user = $userModel->findById((int) $_SESSION['id_user']);

        if ($user === false) {
            errorResponse(
                "Terjadi kesalahan pada server",
                500
            );
        }

        if ($user === null) {
            errorResponse(
                "Silakan login terlebih dahulu",
                401
            );
        }

        if ($user['role'] !== 'user') {
            errorResponse(
                "Akun ini tidak memiliki akses pengguna",
                403
            );
        }

        return $user;
    }
}
