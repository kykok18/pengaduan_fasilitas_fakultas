
/* ============================================================
   LOGIN ADMIN — US-11B-FE
   FITK SIBER AHSAN
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ========================================================
    // 1. ELEMENT HTML
    // ========================================================

    const loginForm =
        document.getElementById("adminLoginForm");

    const emailInput =
        document.getElementById("adminEmail");

    const passwordInput =
        document.getElementById("adminPassword");

    const togglePassword =
        document.getElementById("toggleAdminPassword");

    const eyeOpen =
        document.getElementById("adminEyeOpen");

    const eyeClosed =
        document.getElementById("adminEyeClosed");

    const loginButton =
        document.getElementById("adminLoginButton");

    const loginButtonText =
        document.getElementById("adminLoginButtonText");

    const loginSpinner =
        document.getElementById("adminLoginSpinner");

    const loginMessage =
        document.getElementById("adminLoginMessage");

    const emailError =
        document.getElementById("adminEmailError");

    const passwordError =
        document.getElementById("adminPasswordError");

    const successToast =
        document.getElementById("adminSuccessToast");

            // Notifikasi Login Gagal
    const errorToast =
        document.getElementById("adminErrorToast");

    const errorToastText =
        document.getElementById("adminErrorToastText");

        // Notifikasi khusus server gagal
const serverErrorToast =
    document.getElementById("adminServerErrorToast");

const serverErrorToastText =
    document.getElementById("adminServerErrorToastText");

    // Notifikasi internet terputus
const offlineToast =
    document.getElementById("adminOfflineToast");

const offlineToastText =
    document.getElementById("adminOfflineToastText");

    const passwordWrapper =
        passwordInput?.closest(".admin-password-wrapper");

    if (
        !loginForm ||
        !emailInput ||
        !passwordInput ||
        !passwordWrapper ||
        !togglePassword ||
        !eyeOpen ||
        !eyeClosed ||
        !loginButton ||
        !loginButtonText ||
        !loginSpinner ||
        !loginMessage ||
        !emailError ||
        !passwordError ||
        !errorToast ||
        !errorToastText ||
        !serverErrorToast ||
        !serverErrorToastText ||
        !offlineToast ||
        !offlineToastText
            ) {
        console.error(
            "Elemen Login Admin tidak lengkap. Periksa login-admin.html."
        );
        return;
    }

    // ========================================================
    // 2. KONFIGURASI
    // ========================================================

    const ADMIN_REDIRECT = "dashboard-admin.html";

    let isSubmitting = false;
    let isRedirecting = false;



    // ========================================================
    // 3. NOTIFIKASI LOGIN ADMIN
    // ========================================================

    // Menyembunyikan notifikasi
    function hideMessage() {

        loginMessage.hidden = true;
        loginMessage.textContent = "";
        loginMessage.classList.remove("is-success");

        errorToast.hidden = true;
        serverErrorToast.hidden = true;

        // Jangan sembunyikan pesan offline
        // selama koneksi masih terputus
        if (navigator.onLine) {
            offlineToast.hidden = true;
        }
    }


    // 1. AUTENTIKASI GAGAL
    function showMessage(message) {

        hideMessage();

        errorToastText.textContent =
            message || "Email atau password salah.";

        errorToast.hidden = false;
    }


    // 2. SERVER BERMASALAH
    function showServerError() {

        hideMessage();

        serverErrorToastText.textContent =
            "Terjadi kesalahan pada sistem. Silakan coba lagi.";

        serverErrorToast.hidden = false;
    }


    // 3. KONEKSI INTERNET TERPUTUS
    function showOfflineMessage() {

        loginMessage.hidden = true;
        loginMessage.textContent = "";

        errorToast.hidden = true;
        serverErrorToast.hidden = true;

        offlineToastText.textContent =
            "Periksa koneksi internet Anda. Silakan coba lagi.";

        offlineToast.hidden = false;
    }

// ========================================================
// DETEKSI KONEKSI DARI OFFLINE SUPPORT
// ========================================================

// Ketika internet terputus
window.addEventListener("fitk:offline", () => {
    showOfflineMessage();
});

// Ketika internet kembali
window.addEventListener("fitk:online", () => {
    offlineToast.hidden = true;
});

// Periksa kondisi internet ketika halaman dibuka
if (!navigator.onLine) {
    showOfflineMessage();
}



    // ========================================================
    // 4. VALIDASI INPUT SESUAI FIGMA
    // ========================================================

    function clearEmailError() {
        emailInput.classList.remove("is-invalid");
        emailInput.removeAttribute("aria-invalid");
        emailError.hidden = true;
    }

    function clearPasswordError() {
        passwordWrapper.classList.remove("is-invalid");
        passwordInput.removeAttribute("aria-invalid");
        passwordError.hidden = true;
    }

    function clearValidation() {
        clearEmailError();
        clearPasswordError();
    }

    function showEmailError(message = "E-mail wajib diisi.") {
        emailInput.classList.add("is-invalid");
        emailInput.setAttribute("aria-invalid", "true");

        const errorText = emailError.querySelector("span");

        if (errorText) {
            errorText.textContent = message;
        }

        emailError.hidden = false;
    }

    function showPasswordError(
        message = "Password wajib diisi."
    ) {
        passwordWrapper.classList.add("is-invalid");
        passwordInput.setAttribute("aria-invalid", "true");

        const errorText = passwordError.querySelector("span");

        if (errorText) {
            errorText.textContent = message;
        }

        passwordError.hidden = false;
    }

    function validateForm() {
        clearValidation();
        hideMessage();

        const rawEmail = emailInput.value;
        const email = rawEmail.trim();
        const password = passwordInput.value;

        // Kedua field kosong
        if (!email && !password) {
            showEmailError();
            showPasswordError();
            emailInput.focus();
            return false;
        }

        // E-mail kosong
        if (!email) {
            showEmailError();
            emailInput.focus();
            return false;
        }

        // Password kosong
        if (!password) {
            showPasswordError();
            passwordInput.focus();
            return false;
        }

        // Panjang E-mail maksimal 254 byte
        if (new TextEncoder().encode(email).length > 254) {
            showEmailError("E-mail maksimal 254 karakter.");
            emailInput.focus();
            return false;
        }

        // Email tidak boleh mengandung spasi
        if (/\s/.test(rawEmail)) {
            showEmailError("E-mail tidak boleh mengandung spasi.");
            emailInput.focus();
            return false;
        }

        

/* ================================================
   VALIDASI FORMAT E-MAIL — SESUAI FIGMA
   ================================================ */

const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

if (
    !emailInput.checkValidity() ||
    !emailPattern.test(email)
) {
    hideMessage();

    showEmailError("Format E-mail tidak sesuai.");

    emailInput.focus();
    return false;
}



        // Panjang Password maksimal 100 byte
        if (new TextEncoder().encode(password).length > 100) {
            showPasswordError("Password maksimal 100 karakter.");
            passwordInput.focus();
            return false;
        }

        // Password mengandung karakter kontrol
        if (/[\x00-\x1F\x7F]/.test(password)) {
            showPasswordError(
                "Password mengandung karakter tidak valid."
            );
            passwordInput.focus();
            return false;
        }

        return true;
    }

    // ========================================================
    // 5. HAPUS ERROR SAAT INPUT BERUBAH
    // ========================================================

    emailInput.addEventListener("input", () => {
        clearEmailError();
        hideMessage();
    });

    passwordInput.addEventListener("input", () => {
        clearPasswordError();
        hideMessage();
    });

    // ========================================================
    // 6. SHOW / HIDE PASSWORD — FIGMA
    // ========================================================


function updatePasswordIcon() {
    const isHidden = passwordInput.type === "password";

    // Password disembunyikan: mata tertutup muncul
    eyeClosed.hidden = !isHidden;
    eyeClosed.style.setProperty(
        "display",
        isHidden ? "block" : "none",
        "important"
    );

    // Password terlihat: mata terbuka muncul
    eyeOpen.hidden = isHidden;
    eyeOpen.style.setProperty(
        "display",
        isHidden ? "none" : "block",
        "important"
    );

    togglePassword.setAttribute(
        "aria-label",
        isHidden
            ? "Tampilkan password"
            : "Sembunyikan password"
    );

    togglePassword.setAttribute(
        "aria-pressed",
        String(!isHidden)
    );
}


    togglePassword.addEventListener("click", () => {
        passwordInput.type =
            passwordInput.type === "password"
                ? "text"
                : "password";

        updatePasswordIcon();
        passwordInput.focus();
    });

    // Mengatur ikon ketika halaman pertama dibuka
    updatePasswordIcon();

    // ========================================================
    // 7. LOADING LOGIN — FIGMA
    // ========================================================

    function setLoading(loading) {
        loginButton.disabled = loading;

        loginButton.classList.toggle(
            "is-loading",
            loading
        );

        loginButtonText.textContent =
            loading ? "Loading..." : "Login";

        // Figma tidak menggunakan spinner
        loginSpinner.hidden = true;

        loginButton.setAttribute(
            "aria-busy",
            String(loading)
        );
    }

    // ========================================================
    // 8. PROSES LOGIN ADMIN
    // ========================================================

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (isSubmitting || isRedirecting) {
            return;
        }

        // Validasi sebelum request API
        if (!validateForm()) {
            return;
        }

        // Periksa koneksi sebelum mengirim login
        if (!navigator.onLine) {
            showOfflineMessage();
            return;
        }

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        isSubmitting = true;
        setLoading(true);

        try {
            if (typeof apiLoginAdmin !== "function") {
                throw new Error(
                    "Fungsi API Login Admin tidak tersedia."
                );
            }

            // Backend melakukan autentikasi PHP Session
            const result = await apiLoginAdmin(
                email,
                password
            );

            // ================================================
            // LOGIN BERHASIL
            // ================================================

            if (
                result.ok === true &&
                result.status === "success" &&
                result.data?.role === "admin"
            ) {
                isRedirecting = true;

                hideMessage();
                clearValidation();

                if (successToast) {
                    successToast.hidden = false;
                }

                setLoading(true);

                window.setTimeout(() => {
                    window.location.replace(
                        ADMIN_REDIRECT
                    );
                }, 1800);

                return;
            }

            
// ================================================
// LOGIN DITOLAK / REQUEST GAGAL
// ================================================

// Respons autentikasi tidak sesuai
if (result.ok === true) {
    showServerError();
    return;
}


// Periksa status server
const status = Number(result.httpStatus);

// Koneksi terputus atau request gagal
if (status === 0) {

    if (!navigator.onLine) {
        showOfflineMessage();
    } else {
        showServerError();
    }

    return;
}

// Server mengalami gangguan
if (status >= 500) {
    showServerError();
    return;
}


// Penanganan respons lainnya
switch (status) {
    case 400:
        showMessage(
            result.message || "Data login tidak valid."
        );
        break;

    case 401:
        showMessage(
            result.message || "Email atau password salah."
        );
        break;

    case 403:
        showMessage(
            result.message ||
            "Akun ini tidak memiliki akses admin."
        );
        break;

    case 413:
        showMessage(
            "Data login terlalu besar."
        );
        break;

    default:
        showMessage(
            result.message ||
            "Login gagal diproses. Silakan coba lagi."
        );
}


        } catch (error) {

            console.error(
                "Terjadi kesalahan saat login admin:",
                error
            );

            if (!navigator.onLine) {
                showOfflineMessage();
            } else {
                showServerError();
            }

        } finally {
            if (!isRedirecting) {
                isSubmitting = false;
                setLoading(false);
            }
        }
    });
});
