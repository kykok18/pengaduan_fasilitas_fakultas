
/* ============================================================
   LOGIN ADMIN — US-11B-FE
   FITK SIBER AHSAN

   Fitur:
   1. Validasi email real-time (D-03 dan D-06)
   2. Validasi password
   3. Show / hide password
   4. Notifikasi login berhasil dan gagal
   5. Notifikasi server bermasalah
   6. Notifikasi koneksi internet terputus
   7. Loading saat proses login
   8. Integrasi API login admin
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ========================================================
    // 1. MENGAMBIL ELEMEN HTML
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

    // Notifikasi autentikasi gagal
    const errorToast =
        document.getElementById("adminErrorToast");

    const errorToastText =
        document.getElementById("adminErrorToastText");

    // Notifikasi server bermasalah
    const serverErrorToast =
        document.getElementById("adminServerErrorToast");

    const serverErrorToastText =
        document.getElementById("adminServerErrorToastText");

    // Notifikasi koneksi internet terputus
    const offlineToast =
        document.getElementById("adminOfflineToast");

    const offlineToastText =
        document.getElementById("adminOfflineToastText");

    const passwordWrapper =
        passwordInput?.closest(".admin-password-wrapper");

    // Pastikan seluruh elemen penting tersedia.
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
    // 2. KONFIGURASI LOGIN ADMIN
    // ========================================================

    // Halaman tujuan setelah login berhasil.
    const ADMIN_REDIRECT = "dashboard-admin.html";

    // Mencegah request login dikirim berulang.
    let isSubmitting = false;

    // Mencegah submit ketika proses redirect berlangsung.
    let isRedirecting = false;
    // Menyimpan status interaksi validasi.
    let emailHasBeenTouched = false;
    let passwordHasBeenTouched = false;
    let hasAttemptedLogin = false;

    // Gunakan validasi aplikasi, bukan popup bawaan browser.
    loginForm.noValidate = true;


    
    // ========================================================
    // REVISI SQA — BLOKIR EMOJI LOGIN ADMIN
    // E-mail dan Password
    // ========================================================

    // Menghindari konversi otomatis domain email menjadi
    // Punycode saat diuji melalui simulator iPhone.
    // Keyboard email dan validasi JS tetap digunakan.
    emailInput.type = "text";
    emailInput.setAttribute("inputmode", "email");
    emailInput.setAttribute("autocomplete", "username");

    // Deteksi emoji Unicode.
    const emojiPattern =
        /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u20E3\u200D\u{E0020}-\u{E007F}]/u;

    // Grave accent tetap diblokir seperti aturan sebelumnya.
    const graveAccentPattern =
        /[`\u02CB\uFF40\u0300\u0340]/u;

    const karakterEmailDiizinkan =
        /^[A-Za-z0-9._%+@-]*$/;

    const emojiSegmenter =
        typeof Intl.Segmenter === "function"
            ? new Intl.Segmenter("id", {
                granularity: "grapheme"
            })
            : null;

    function containsGraveAccent(character) {
        return (
            graveAccentPattern.test(character) ||
            character.normalize("NFD").includes("\u0300")
        );
    }

    // Menghapus emoji dan karakter terlarang.
    function removeForbiddenCharacters(field, text) {
        const nilai = String(text ?? "");

        const karakter = emojiSegmenter
            ? Array.from(
                emojiSegmenter.segment(nilai),
                item => item.segment
            )
            : Array.from(nilai);

        return karakter.filter(item => {
            if (emojiPattern.test(item)) return false;

            if (containsGraveAccent(item)) return false;

            if (
                field === emailInput &&
                !karakterEmailDiizinkan.test(item)
            ) {
                return false;
            }

            return true;
        }).join("");
    }

    // Dipakai oleh validasi yang sudah ada di bawah.
    const blockedInputEvents = new WeakSet();

    let lastAcceptedEmailValue =
        removeForbiddenCharacters(emailInput, emailInput.value);

    [emailInput, passwordInput].forEach(field => {

        const isEmail = field === emailInput;
        let emojiSedangDitolak = false;
        let sedangMembersihkan = false;

        function bersihkanInput() {
            if (sedangMembersihkan) return;

            sedangMembersihkan = true;

            try {
                const nilaiLama = field.value;

                let nilaiBaru =
                    removeForbiddenCharacters(field, nilaiLama);

                // Pengaman jika simulator masih menghasilkan
                // Punycode setelah emoji dimasukkan.
                if (
                    isEmail &&
                    emojiSedangDitolak &&
                    /(^|\.)xn--/i.test(
                        nilaiLama.split("@").slice(1).join("@")
                    )
                ) {
                    nilaiBaru = lastAcceptedEmailValue;
                }

                if (nilaiLama !== nilaiBaru) {
                    const posisi = field.selectionStart;

                    field.value = nilaiBaru;

                    if (posisi !== null) {
                        const posisiBaru = Math.min(
                            removeForbiddenCharacters(
                                field,
                                nilaiLama.slice(0, posisi)
                            ).length,
                            nilaiBaru.length
                        );

                        try {
                            field.setSelectionRange(
                                posisiBaru,
                                posisiBaru
                            );
                        } catch (_) {
                            // Abaikan tipe input tanpa dukungan
                            // pengaturan kursor.
                        }
                    }

                    // Perubahan karakter terlarang tidak
                    // dihitung sebagai interaksi validasi baru.
                    blockedInputEvents.add(field);
                }

                if (isEmail) {
                    lastAcceptedEmailValue = field.value;
                }

                emojiSedangDitolak = false;

            } finally {
                sedangMembersihkan = false;
            }
        }

        // Blokir sebelum karakter masuk.
        field.addEventListener("beforeinput", event => {
            if (typeof event.data !== "string") return;

            const nilaiBersih =
                removeForbiddenCharacters(field, event.data);

            if (nilaiBersih !== event.data) {
                emojiSedangDitolak = true;

                if (isEmail) {
                    lastAcceptedEmailValue = field.value;
                }

                if (event.cancelable) {
                    event.preventDefault();
                }

                // Pengaman untuk input virtual.
                queueMicrotask(bersihkanInput);
                requestAnimationFrame(bersihkanInput);
            } else {
                emojiSedangDitolak = false;
            }
        });

        // Bersihkan setiap perubahan input.
        field.addEventListener("input", bersihkanInput);

        // Menangani komposisi keyboard virtual.
        field.addEventListener(
            "compositionend",
            bersihkanInput
        );

        field.addEventListener(
            "change",
            bersihkanInput
        );

        field.addEventListener(
            "blur",
            bersihkanInput
        );

        // Tolak paste yang mengandung karakter terlarang.
        field.addEventListener("paste", event => {
            const teks =
                event.clipboardData?.getData("text") || "";

            if (
                removeForbiddenCharacters(field, teks) !== teks
            ) {
                event.preventDefault();
            }
        });

        // Tolak drag and drop karakter terlarang.
        field.addEventListener("drop", event => {
            const teks =
                event.dataTransfer?.getData("text") || "";

            if (
                removeForbiddenCharacters(field, teks) !== teks
            ) {
                event.preventDefault();
            }
        });
    });

    // ========================================================
    // STATUS TOMBOL LOGIN BERDASARKAN VALIDASI
    // ========================================================

    function syncLoginButton() {

        // Periksa apakah ada pesan error yang terlihat.
        const hasEmailError = !emailError.hidden;
        const hasPasswordError = !passwordError.hidden;

        const hasFieldError =
            hasEmailError || hasPasswordError;

        // Tombol dinonaktifkan jika:
        // 1. E-mail salah
        // 2. Password salah
        // 3. Login sedang diproses
        // 4. Halaman sedang redirect
        loginButton.disabled =
            hasFieldError ||
            isSubmitting ||
            isRedirecting;
    }




    // ========================================================
    // 3. PENGATURAN DURASI NOTIFIKASI
    // REVISI SQA — SEMUA NOTIFIKASI SELAMA 5 DETIK
    // KECUALI LOGIN BERHASIL
    // ========================================================

    const NOTIFICATION_DURATION = 5000;

    // Menyimpan timer notifikasi yang sedang berjalan.
    let notificationTimer = null;

    // Membatalkan timer sebelumnya agar tidak bertabrakan.
    function clearNotificationTimer() {
        if (notificationTimer !== null) {
            window.clearTimeout(notificationTimer);
            notificationTimer = null;
        }
    }

function hideMessage() {
    clearNotificationTimer();

    loginMessage.hidden = true;
    loginMessage.textContent = "";
    loginMessage.classList.remove("is-success");

    errorToast.hidden = true;
    serverErrorToast.hidden = true;

    // Notifikasi offline hanya boleh hilang
    // ketika koneksi sudah kembali.
    if (navigator.onLine) {
        offlineToast.hidden = true;
    }
}


    // ========================================================
    // TIMER NOTIFIKASI LOGIN ADMIN
    // ========================================================

    function startNotificationTimer() {
        clearNotificationTimer();

        notificationTimer = window.setTimeout(() => {
            hideMessage();
        }, NOTIFICATION_DURATION);
    }


    // ========================================================
    // 4. NOTIFIKASI AUTENTIKASI GAGAL
    // ========================================================

    function showMessage(message) {
        hideMessage();

        errorToastText.textContent =
            message ||
            "Mohon untuk mengisi E-mail dan password dengan benar.";

        errorToast.hidden = false;

        // Hilang otomatis setelah 5 detik.
        startNotificationTimer();
    }


    // ========================================================
    // 5. NOTIFIKASI SERVER BERMASALAH
    // ========================================================

    function showServerError() {
        hideMessage();

        serverErrorToastText.textContent =
            "Terjadi kesalahan pada sistem. Silakan coba lagi.";

        serverErrorToast.hidden = false;

        // Hilang otomatis setelah 5 detik.
        startNotificationTimer();
    }


    // ========================================================
    // 6. NOTIFIKASI KONEKSI INTERNET TERPUTUS
    // ========================================================

function showOfflineMessage() {
    hideMessage();

    offlineToastText.textContent =
        "Periksa koneksi internet Anda. Silakan coba lagi.";

    offlineToast.hidden = false;

    // Tidak menggunakan timer.
    // Notifikasi tetap muncul selama offline.
    clearNotificationTimer();
}


// ========================================================
// DETEKSI KONEKSI INTERNET — LOGIN ADMIN
// ========================================================

// Saat koneksi internet terputus.
window.addEventListener("offline", () => {
    showOfflineMessage();
});

// Mendukung sinyal dari offline-support.js.
window.addEventListener("fitk:offline", () => {
    showOfflineMessage();
});

// Saat koneksi internet kembali.
window.addEventListener("online", () => {
    if (navigator.onLine) {
        offlineToast.hidden = true;
    }
});

// Saat halaman pertama kali dibuka.
if (!navigator.onLine) {
    showOfflineMessage();
}


    // ========================================================
    // VALIDASI E-MAIL
    // ========================================================

    function clearEmailError() {

        emailInput.classList.remove("is-invalid");

        emailInput.removeAttribute("aria-invalid");

        emailError.hidden = true;

        // Periksa ulang status tombol Login.
        syncLoginButton();
    }

    function showEmailError(
        message = "E-mail wajib diisi."
    ) {

        emailInput.classList.add("is-invalid");

        emailInput.setAttribute(
            "aria-invalid",
            "true"
        );

        const errorText =
            emailError.querySelector("span");

        if (errorText) {
            errorText.textContent = message;
        }

        emailError.hidden = false;

        // Ada error: tombol Login menjadi disabled.
        syncLoginButton();
    }


    // ========================================================
    // VALIDASI PASSWORD
    // ========================================================

    function clearPasswordError() {

        passwordWrapper.classList.remove("is-invalid");

        passwordInput.removeAttribute("aria-invalid");

        passwordError.hidden = true;

        syncLoginButton();
    }

    function showPasswordError(
        message = "Password wajib diisi."
    ) {

        passwordWrapper.classList.add("is-invalid");

        passwordInput.setAttribute(
            "aria-invalid",
            "true"
        );

        const errorText =
            passwordError.querySelector("span");

        if (errorText) {
            errorText.textContent = message;
        }

        passwordError.hidden = false;

        syncLoginButton();
    }


    // Menghapus seluruh pesan kesalahan input.
    function clearValidation() {
        clearEmailError();
        clearPasswordError();
    }


    // ========================================================
    // 9. ATURAN VALIDASI EMAIL — D-03 DAN D-06
    // ========================================================

    /*
       Aturan email mengikuti halaman Login pengguna:

       Domain yang diizinkan:
       - .com
       - .id
       - .ac.id
       - .org

       Ketentuan tambahan:
       - Tidak boleh mengandung spasi
       - Tidak boleh mengandung dua titik berurutan
       - Tidak boleh diawali titik
       - Bagian sebelum @ tidak boleh diakhiri titik
       - Panjang maksimal 254 byte
    */

    const emailPattern =
    /^[A-Za-z0-9._%+-]+@(?:mail\.uinssc\.ac\.id|uinssc\.ac\.id|[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.(?:com|id|ac\.id|org))$/i;
    

    // ========================================================
    // 10. MEMERIKSA FORMAT EMAIL
    // ========================================================

    function getEmailError(required = false) {

        // Mengambil email asli tanpa menggunakan trim().
        // Tujuannya agar spasi dapat dideteksi.
        const email = emailInput.value;

        // Email kosong.
        if (!email) {
            return required
                ? "E-mail wajib diisi."
                : "";
        }

        // Perlindungan tambahan untuk email yang mengandung emoji.
if (emojiPattern.test(email)) {
    return "Format E-mail tidak sesuai.";
}

        // D-06: Email tidak boleh mengandung spasi.
        if (/\s/.test(email)) {
            return "Format E-mail tidak sesuai.";
        }

        // Panjang email maksimal 254 byte.
        if (
            new TextEncoder().encode(email).length > 254
        ) {
            return "E-mail maksimal 254 karakter.";
        }

        // Memeriksa domain dan format email.
        if (
            !emailPattern.test(email) ||
            email.includes("..") ||
            email.startsWith(".") ||
            email.split("@")[0].endsWith(".")
        ) {
            return "Format E-mail tidak sesuai.";
        }

        // Tidak ditemukan kesalahan.
        return "";
    }


    // ========================================================
    // 11. VALIDASI EMAIL SECARA REAL-TIME
    // ========================================================

    function validateEmailRealtime(required = false) {

        // Mengambil hasil validasi email.
        const error = getEmailError(required);

        // Jika salah, tampilkan border dan pesan merah.
        if (error) {
            showEmailError(error);
        } else {
            // Jika sudah benar, hilangkan pesan error.
            clearEmailError();
        }

        return !error;
    }



    // ========================================================
    // VALIDASI PASSWORD REAL-TIME
    // ========================================================

    function validatePasswordRealtime(required = false) {

        const password = passwordInput.value;
        // Tolak emoji jika masih ada di dalam password.
if (emojiPattern.test(password)) {
    showPasswordError(
        "Password tidak boleh mengandung emoji."
    );
    return false;
}


        // Password yang hanya berisi spasi dianggap kosong.
        // Tidak mengubah password asli yang diketik pengguna.
        if (password.trim() === "") {

            if (required) {
                showPasswordError(
                    "Password wajib diisi."
                );
                return false;
            }

            clearPasswordError();
            return true;
        }

        // Password maksimal 100 byte.
        if (
            new TextEncoder().encode(password).length > 100
        ) {
            showPasswordError(
                "Password maksimal 100 karakter."
            );

            return false;
        }

        // Tidak boleh mengandung karakter kontrol.
        if (/[\x00-\x1F\x7F]/.test(password)) {

            showPasswordError(
                "Password mengandung karakter tidak valid."
            );

            return false;
        }

        // Password sesuai aturan input.
        clearPasswordError();
        return true;
    }


    // ========================================================
    // VALIDASI FORM SEBELUM LOGIN
    // ========================================================

    function validateForm() {
        hasAttemptedLogin = true;

        hideMessage();

        // Keduanya wajib diisi dan memiliki format valid.
        const emailValid =
            validateEmailRealtime(true);

        const passwordValid =
            validatePasswordRealtime(true);

        // Fokus ke input yang bermasalah.
        if (!emailValid) {
            emailInput.focus();

        } else if (!passwordValid) {
            passwordInput.focus();
        }

        return emailValid && passwordValid;
    }



    // ========================================================
    // 13. MENCEGAH SPASI PADA INPUT EMAIL — D-06
    // ========================================================

    // Mencegah spasi sebelum karakter dimasukkan.
    // Tidak mengubah value, sehingga kursor tetap stabil.
    emailInput.addEventListener("beforeinput", (event) => {

        if (
            typeof event.data === "string" &&
            /\s/.test(event.data) &&
            event.cancelable
        ) {
            event.preventDefault();
        }
    });

    // Mencegah tombol Spacebar.
    emailInput.addEventListener("keydown", (event) => {

        if (
            event.key === " " ||
            event.key === "Spacebar"
        ) {
            event.preventDefault();
        }
    });

    // Menolak paste yang mengandung spasi.
    emailInput.addEventListener("paste", (event) => {

        const pastedText =
            event.clipboardData?.getData("text") || "";

        if (/\s/.test(pastedText)) {
            event.preventDefault();
        }
    });


    
    // ========================================================
    // VALIDASI EMAIL — PERSIST SAAT CHROME MINIMIZE
    // SQA WPFF-122
    // ========================================================

    // Saat pengguna mengetik email.
    emailInput.addEventListener("input", () => {
        if (blockedInputEvents.delete(emailInput)) return;
        emailHasBeenTouched = true;

        validateEmailRealtime(true);
    });

    // Saat nilai email berubah.
    emailInput.addEventListener("change", () => {
        validateEmailRealtime(
            emailHasBeenTouched || hasAttemptedLogin
        );
    });

    // Saat input kehilangan fokus.
    // Penting: jangan menghapus error wajib diisi.
    emailInput.addEventListener("blur", () => {
        validateEmailRealtime(
            emailHasBeenTouched || hasAttemptedLogin
        );
    });

    
    // ========================================================
    // VALIDASI SAAT HALAMAN SELESAI DIMUAT
    // WPFF-122
    // ========================================================

    window.addEventListener("load", () => {

        // Jika sudah pernah mengetik atau menekan Login,
        // pertahankan validasi email yang aktif.
        validateEmailRealtime(
            emailHasBeenTouched || hasAttemptedLogin
        );

        // Pertahankan validasi password jika sudah
        // pernah berinteraksi atau mencoba Login.
        if (passwordHasBeenTouched || hasAttemptedLogin) {
            validatePasswordRealtime(true);
        }
    });


    // ========================================================
    // VALIDASI PASSWORD REAL-TIME
    // WPFF-122
    // ========================================================

    
/* ========================================================
   REVISI SQA — EMOJI DIBLOKIR TANPA MEMUNCULKAN ERROR
   ======================================================== */

// Menyimpan nilai password terakhir yang diterima.
let lastAcceptedPasswordValue = passwordInput.value;

passwordInput.addEventListener("input", () => {
if (blockedInputEvents.delete(passwordInput)) return;
    // Nilai ini sudah dibersihkan oleh pemblokiran
    // emoji yang berada di bagian atas file.
    const currentPassword = passwordInput.value;

    // Jika emoji diblokir, nilai password tidak berubah.
    // Jangan anggap sebagai input baru dan jangan
    // tampilkan "Password wajib diisi".
    if (currentPassword === lastAcceptedPasswordValue) {
        return;
    }

    // Simpan perubahan yang benar-benar diterima.
    lastAcceptedPasswordValue = currentPassword;

    // Tandai interaksi hanya jika nilai berubah.
    passwordHasBeenTouched = true;

    // Validasi tetap berjalan untuk input yang diterima.
    // Termasuk ketika pengguna menghapus password
    // atau hanya memasukkan karakter spasi.
    validatePasswordRealtime(true);
});


    
// Saat pengguna keluar dari kolom password.
passwordInput.addEventListener("blur", (event) => {

    // Klik ikon mata bukan aktivitas pengisian password.
    // Jangan memunculkan error hanya karena ikon diklik.
    if (event.relatedTarget === togglePassword) {
        return;
    }

    // Validasi hanya jika sudah ada interaksi
    // atau pengguna sudah mencoba Login.
    if (passwordHasBeenTouched || hasAttemptedLogin) {
        validatePasswordRealtime(true);
    }
});



    // ========================================================
    // MEMPERTAHANKAN VALIDASI SAAT CHROME MINIMIZE
    // SQA WPFF-122
    // ========================================================

    function restoreValidationAfterFocus() {

        // Periksa email jika sebelumnya sudah divalidasi.
        if (
            emailHasBeenTouched ||
            hasAttemptedLogin ||
            !emailError.hidden
        ) {
            validateEmailRealtime(true);
        }

        // Periksa password jika sebelumnya sudah divalidasi.
        if (
            passwordHasBeenTouched ||
            hasAttemptedLogin ||
            !passwordError.hidden
        ) {
            validatePasswordRealtime(true);
        }
    }


    // Ketika jendela Chrome kembali aktif.
    window.addEventListener(
        "focus",
        restoreValidationAfterFocus
    );

    // Ketika tab Chrome kembali terlihat.
    document.addEventListener("visibilitychange", () => {

        if (!document.hidden) {
            restoreValidationAfterFocus();
        }
    });

    // Ketika halaman dipulihkan dari browser cache.
    window.addEventListener(
        "pageshow",
        restoreValidationAfterFocus
    );




    // ========================================================
    // SHOW / HIDE PASSWORD — SESUAI FIGMA
    // ========================================================

    function updatePasswordIcon() {

        // true jika password masih tersembunyi.
        const isHidden =
            passwordInput.type === "password";

        // Saat password tersembunyi:
        // tampilkan ikon mata terbuka.
        eyeOpen.hidden = !isHidden;

        eyeOpen.style.setProperty(
            "display",
            isHidden ? "block" : "none",
            "important"
        );

        // Saat password terlihat:
        // tampilkan ikon mata tertutup.
        eyeClosed.hidden = isHidden;

        eyeClosed.style.setProperty(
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


    // Event klik ikon mata.
    togglePassword.addEventListener("click", () => {

        passwordInput.type =
            passwordInput.type === "password"
                ? "text"
                : "password";

        updatePasswordIcon();

        passwordInput.focus();
    });

    // Kondisi awal ikon mata.
    updatePasswordIcon();


    // ========================================================
    // 16. LOADING SAAT LOGIN
    // ========================================================

    function setLoading(loading) {

        // Tombol dinonaktifkan selama request diproses.
        loginButton.disabled =
            loading ||
            isSubmitting ||
            isRedirecting ||
            !emailError.hidden ||
            !passwordError.hidden;

        loginButton.classList.toggle(
            "is-loading",
            loading
        );

        loginButtonText.textContent =
            loading ? "Loading..." : "Login";

        // Desain Figma tidak memakai spinner.
        loginSpinner.hidden = true;

        loginButton.setAttribute(
            "aria-busy",
            String(loading)
        );
    }


    // ========================================================
    // 17. PROSES LOGIN ADMIN
    // ========================================================

    loginForm.addEventListener("submit", async (event) => {

        // Mencegah form berpindah halaman secara default.
        event.preventDefault();

        // Mencegah submit berulang.
        if (isSubmitting || isRedirecting) {
            return;
        }

        // Pastikan emoji dan karakter terlarang
// tidak dikirim ke API Login Admin.
const emailBersih = removeForbiddenCharacters(
    emailInput,
    emailInput.value
);

const passwordBersih = removeForbiddenCharacters(
    passwordInput,
    passwordInput.value
);

if (
    emailInput.value !== emailBersih ||
    passwordInput.value !== passwordBersih
) {
    emailInput.value = emailBersih;
    passwordInput.value = passwordBersih;

    validateEmailRealtime(true);
    validatePasswordRealtime(true);
    return;
}

// Periksa input sebelum request dikirim.
if (!validateForm()) {
    return;
}

        // Periksa koneksi internet.
        if (!navigator.onLine) {
            showOfflineMessage();
            return;
        }

        // Ambil email tanpa mengubahnya.
        const email = emailInput.value;

        // Ambil password.
        const password = passwordInput.value;

        // Aktifkan loading.
        isSubmitting = true;
        setLoading(true);

        try {

            // Pastikan fungsi API tersedia.
            if (typeof apiLoginAdmin !== "function") {
                throw new Error(
                    "Fungsi API Login Admin tidak tersedia."
                );
            }

            // =================================================
            // 18. MENGIRIM EMAIL DAN PASSWORD KE BACKEND
            // =================================================

            // Backend bertugas memverifikasi akun,
            // password, role admin, dan PHP Session.
            const result = await apiLoginAdmin(
                email,
                password
            );

            if (!result) {
                throw new Error(
                    "Respons API Login Admin tidak tersedia."
                );
            }


            // =================================================
            // 19. KONDISI LOGIN ADMIN BERHASIL
            // =================================================

            if (
                result.ok === true &&
                result.status === "success" &&
                result.data?.role === "admin"
            ) {
                isRedirecting = true;

                hideMessage();
                clearValidation();

                // Tampilkan notifikasi berhasil sesuai Figma.
                if (successToast) {
                    successToast.hidden = false;
                }

                // Pertahankan loading sampai redirect.
                setLoading(true);

                // Arahkan ke Dashboard Admin.
                window.setTimeout(() => {
                    window.location.replace(
                        ADMIN_REDIRECT
                    );
                }, 1800);

                return;
            }


            // =================================================
            // 20. LOGIN BERHASIL TETAPI BUKAN ADMIN
            // =================================================

            // Frontend tidak memberikan akses admin
            // jika role dari Backend bukan admin.
            if (result.ok === true) {

                showMessage(
                    "Akun ini tidak memiliki akses admin."
                );

                return;
            }


            // =================================================
            // 21. MENANGANI RESPONS LOGIN GAGAL
            // =================================================

            const status = Number(result.httpStatus);

            // Request gagal, server tidak dapat dihubungi.
            if (status === 0) {

                if (!navigator.onLine) {
                    showOfflineMessage();
                } else {
                    showServerError();
                }

                return;
            }

            // Backend mengalami gangguan.
            if (status >= 500) {
                showServerError();
                return;
            }

            // Respons HTTP lainnya.
            switch (status) {

                // Data request tidak valid.
                case 400:
                    showMessage(
                        result.message ||
                        "Data login tidak valid."
                    );
                    break;

                // Email atau password salah.
                case 401:
                    showMessage(
                        result.message ||
                        "Mohon untuk mengisi E-mail dan password dengan benar."
                    );
                    break;

                // Akun tidak memiliki akses admin.
                case 403:
                    showMessage(
                        result.message ||
                        "Akun ini tidak memiliki akses admin."
                    );
                    break;

                // Ukuran data terlalu besar.
                case 413:
                    showMessage(
                        "Data login terlalu besar."
                    );
                    break;

                // Kesalahan lainnya.
                default:
                    showMessage(
                        result.message ||
                        "Login gagal diproses. Silakan coba lagi."
                    );
                    break;
            }

        } catch (error) {

            // =================================================
            // 22. MENANGANI ERROR JAVASCRIPT / REQUEST
            // =================================================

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

            // Jika login gagal, kembalikan tombol seperti semula.
            if (!isRedirecting) {

                isSubmitting = false;

                setLoading(false);
            }
        }
    });

});
