<?php

require_once __DIR__ . '/../Validators/AuthValidator.php';
require_once __DIR__ . '/../Models/User.php';
require_once __DIR__ . '/../Helpers/response.php';
require_once __DIR__ . '/../Helpers/password.php';
require_once __DIR__ . '/../Helpers/session.php';

class AuthController
{
    private $userModel;

    public function __construct($conn)
    {
        $this->userModel = new User($conn);
    }

    public function registrasi()
    {
        // Ambil data JSON dari request
        $data = json_decode(file_get_contents("php://input"), true);

        // Validasi format JSON
        if (json_last_error() !== JSON_ERROR_NONE) {
            errorResponse(
                "Format JSON tidak valid",
                400
            );
        }

        // Validasi data request
        if (!is_array($data)) {
            errorResponse(
                "Data request tidak valid",
                400
            );
        }

        // Validasi input
        $validation = AuthValidator::validateRegister($data);

        if ($validation !== true) {
            errorResponse(
                $validation,
                400
            );
        }

        // Ambil data
        $nama = trim($data['nama']);
        $email = trim($data['email']);
        $password = $data['password'];

        // Cek email
        $emailExists = $this->userModel->emailExists($email);

        if ($emailExists === null) {
            errorResponse(
                "Terjadi kesalahan pada server",
                500
            );
        }

        if ($emailExists === true) {
            errorResponse(
                "Email sudah terdaftar",
                409
            );
        }

        // Hash password
        $password_hash = hashPassword($password);

        // Simpan user
        $id_user = $this->userModel->create(
            $nama,
            $email,
            $password_hash
        );

        if ($id_user === false) {
            errorResponse(
                "Registrasi gagal",
                500
            );
        }

        // Response berhasil
        successResponse(
            "Registrasi berhasil",
            [
                "id_user" => $id_user,
                "nama" => $nama,
                "email" => $email,
                "role" => "user"
            ],
            201
        );
    }


    public function login()
    {
        // Batasi ukuran request.
        $loginPerfStartNs = $GLOBALS['loginPerfRequestStartNs'] ?? hrtime(true);
        $rawBody = file_get_contents("php://input");

        if ($rawBody === false) {
            errorResponse("Gagal membaca data request", 400);
        }

        if (strlen($rawBody) > 4096) {
            errorResponse("Data request terlalu besar", 413);
        }

        // Decode JSON satu kali.
        $data = json_decode($rawBody, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            errorResponse("Format JSON tidak valid", 400);
        }

        if (!is_array($data)) {
            errorResponse("Data request tidak valid", 400);
        }

        // Pastikan tipe data benar.
        if (
            !isset($data['email'], $data['password']) ||
            !is_string($data['email']) ||
            !is_string($data['password'])
        ) {
            errorResponse("Email dan password harus berupa teks", 400);
        }

        // Validasi input.
        $validation = AuthValidator::validateLogin($data);

        if ($validation !== true) {
            errorResponse($validation, 400);
        }

        $email = trim($data['email']);
        $password = $data['password'];

        // Cari akun berdasarkan email.
        $loginQueryStartNs = hrtime(true);
        $user = $this->userModel->findByEmail($email);
        $loginQueryMs = (hrtime(true) - $loginQueryStartNs) / 1e6;

        if ($user === false) {
            errorResponse("Terjadi kesalahan pada server", 500);
        }

        // Tolak jika email tidak ditemukan.
        if ($user === null) {
            hashPassword($password);
            errorResponse(
                "Mohon untuk mengisi E-mail dan password dengan benar.",
                401
            );
        }

        // Verifikasi password terhadap hash database.
        $loginPasswordStartNs = hrtime(true);
        $loginPasswordValid = verifyPassword($password, $user['password']);
        $loginPasswordMs = (hrtime(true) - $loginPasswordStartNs) / 1e6;

        if (!$loginPasswordValid) {
            errorResponse(
                "Mohon untuk mengisi E-mail dan password dengan benar.",
                401
            );
        }

        // Session hanya dibuat setelah autentikasi berhasil.
        $loginSessionStartNs = hrtime(true);
        $loginSessionStarted = startSecureSession();
        $loginSessionStartMs = (hrtime(true) - $loginSessionStartNs) / 1e6;

        if (!$loginSessionStarted) {
            errorResponse("Gagal memulai session", 500);
        }

        $loginSessionRegenerateStartNs = hrtime(true);
        $loginSessionRegenerated = session_regenerate_id(true);
        $loginSessionRegenerateMs = (hrtime(true) - $loginSessionRegenerateStartNs) / 1e6;

        if (!$loginSessionRegenerated) {
            errorResponse("Gagal memperbarui session", 500);
        }

        // Bersihkan data session sebelumnya.
        $_SESSION = [];

        $_SESSION['id_user'] = $user['id_user'];
        $_SESSION['nama'] = $user['nama'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['role'] = $user['role'];

        error_log(sprintf(
            '[LOGIN_PERF] db_connect_ms=%.2f query_ms=%.2f password_verify_ms=%.2f session_start_ms=%.2f session_regenerate_ms=%.2f app_total_ms=%.2f',
            $GLOBALS['loginPerfDbConnectMs'] ?? -1,
            $loginQueryMs,
            $loginPasswordMs,
            $loginSessionStartMs,
            $loginSessionRegenerateMs,
            (hrtime(true) - $loginPerfStartNs) / 1e6
        ));

        successResponse("Login berhasil", [
            "id_user" => $user['id_user'],
            "nama" => $user['nama'],
            "email" => $user['email'],
            "role" => $user['role']
        ]);
    }

    /**
     * Login khusus akun dengan role admin.
     *
     * Urutan pemeriksaan:
     * 1. Format dan isi request
     * 2. Email dan password
     * 3. Role akun
     * 4. Pembuatan session
     *
     * Session hanya dibuat setelah seluruh pemeriksaan berhasil.
     */
    public function loginAdmin()
    {
        // Batasi ukuran request agar tidak membebani server
        $rawBody = file_get_contents("php://input");

        if ($rawBody === false) {
            errorResponse("Gagal membaca data request", 400);
        }

        if (strlen($rawBody) > 4096) {
            errorResponse("Data request terlalu besar", 413);
        }

        // Ambil data JSON dari request
        $data = json_decode(file_get_contents("php://input"), true);

        // Validasi format JSON
        if (json_last_error() !== JSON_ERROR_NONE) {
            errorResponse("Format JSON tidak valid", 400);
        }

        // Validasi data request
        if (!is_array($data)) {
            errorResponse("Data request tidak valid", 400);
        }

        $data = json_decode($rawBody, true);

        // Validasi input login admin
        $validation = AuthValidator::validateLoginAdmin($data);

        if ($validation !== true) {
            errorResponse($validation, 400);
        }

        // Ambil email dan password
        $email = trim($data['email']);
        $password = $data['password'];

        // Cari akun berdasarkan email
        $user = $this->userModel->findByEmail($email);

        if ($user === false) {
            errorResponse("Terjadi kesalahan pada server", 500);
        }


        if ($user === null) {
            // Samakan waktu proses agar email yang terdaftar
            // tidak mudah diketahui dari lama respons.
            hashPassword($password);

            errorResponse("Mohon untuk mengisi E-mail dan password dengan benar.", 401);
        }

        // Verifikasi password
        if (!verifyPassword($password, $user['password'])) {
            errorResponse("Mohon untuk mengisi E-mail dan password dengan benar.", 401);
        }

        // Pastikan akun memiliki role admin
        if ($user['role'] !== 'admin') {
            errorResponse("Akun ini tidak memiliki akses admin.", 403);
        }

        // Mulai session dengan konfigurasi keamanan.
        if (!startSecureSession()) {
            errorResponse("Gagal memulai session", 500);
        }

        // Perbarui ID session setelah login berhasil.
        if (!session_regenerate_id(true)) {
            errorResponse("Gagal memperbarui session", 500);
        }

        // Hapus data session lama, misalnya session pengguna biasa.
        $_SESSION = [];

        // Simpan data admin ke session
        $_SESSION['id_user'] = $user['id_user'];
        $_SESSION['nama'] = $user['nama'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['role'] = $user['role'];

        // Response berhasil
        successResponse("Login admin berhasil", [
            "id_user" => $user['id_user'],
            "nama" => $user['nama'],
            "email" => $user['email'],
            "role" => $user['role']
        ]);
    }
}