
document.addEventListener('DOMContentLoaded', () => {

    // =========================
    // SKELETON
    // =========================

    // Menyiapkan tampilan sementara sebelum konten login ditampilkan.
    const loginSkeleton = document.getElementById('loginSkeleton');
    const loginContent = document.getElementById('loginContent');

    function showContent() {
        loginSkeleton?.classList.add('skeleton-hidden');
        loginContent?.classList.remove('skeleton-hidden');
    }

    // Menampilkan halaman setelah selesai dimuat.
    // Timer 8 detik menjadi cadangan jika proses load terlalu lama.
    window.addEventListener('load', () => setTimeout(showContent, 200));
    setTimeout(showContent, 8000);

    // =========================
    // ELEMEN
    // =========================

    // Menghubungkan JavaScript dengan elemen form pada HTML.
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const submitBtn = document.getElementById('submitBtn');
    const registerBtn = document.getElementById('registerBtn');
    const togglePassword = document.getElementById('togglePassword');
    const formMessage = document.getElementById('formMessage');


/* ==================================================
   VALIDASI LOGIN — BLOKIR EMOJI
   ================================================== */

// Mendeteksi emoji, termasuk emoji gabungan,
// bendera, dan variasi karakter emoji.
const emojiPattern =
    /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u20E3\u200D]/u;

const hapusEmoji = (teks) => {
    return String(teks).replace(
        /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u20E3\u200D]/gu,
        ""
    );
};

function blokirEmoji(input) {

    // Mencegah emoji sebelum masuk ke input.
    input.addEventListener("beforeinput", (event) => {
        if (
            typeof event.data === "string" &&
            emojiPattern.test(event.data) &&
            event.cancelable
        ) {
            event.preventDefault();
        }
    });

    // Menangani paste, drag-drop, autofill,
    // atau metode input lain.
    input.addEventListener("input", () => {
        if (!emojiPattern.test(input.value)) {
            return;
        }

        const posisi = input.selectionStart;
        const teksSebelumKursor =
            input.value.slice(0, posisi ?? 0);

        input.value = hapusEmoji(input.value);

        if (posisi !== null) {
            const posisiBaru =
                hapusEmoji(teksSebelumKursor).length;

            input.setSelectionRange(
                posisiBaru,
                posisiBaru
            );
        }
    });
}

// Terapkan pada Login User.
blokirEmoji(emailInput);
blokirEmoji(passwordInput);



    // Jika elemen penting tidak ditemukan, hentikan proses.
    // Ini mencegah JavaScript mengakses elemen yang tidak tersedia.
    if (!loginForm || !emailInput || !passwordInput ||
        !submitBtn || !formMessage) {
        console.error('Elemen form login tidak ditemukan.');
        return;
    }



    // ==================================================
    // D-06: BLOKIR SPASI PADA LOGIN
    // E-MAIL DAN PASSWORD
    // ==================================================

    function blokirSpasi(input) {

        // Cegah spasi saat mengetik.
        input.addEventListener('beforeinput', (event) => {
            if (
                typeof event.data === 'string' &&
                /\s/.test(event.data) &&
                event.cancelable
            ) {
                event.preventDefault();
            }
        });

        // Cegah tombol Spacebar.
        input.addEventListener('keydown', (event) => {
            if (event.key === ' ' || event.key === 'Spacebar') {
                event.preventDefault();
            }
        });

        // Bersihkan spasi dari paste, autofill,
        // atau metode input lainnya.
        input.addEventListener('input', () => {
            const nilai = input.value;

            if (!/\s/.test(nilai)) return;

            const posisi = input.selectionStart;
            const sebelumKursor = nilai.slice(0, posisi ?? 0);

            input.value = nilai.replace(/\s/g, '');

            if (posisi !== null) {
                const posisiBaru =
                    sebelumKursor.replace(/\s/g, '').length;

                input.setSelectionRange(posisiBaru, posisiBaru);
            }
        });
    }

    blokirSpasi(emailInput);
    blokirSpasi(passwordInput);



    // =========================
    // IKON NOTIFIKASI SVG
    // =========================

    // Menyimpan ikon berdasarkan kondisi yang diberikan backend.
    // success: berhasil, server: gangguan sistem,
    // auth: autentikasi gagal, offline: koneksi terputus.
    const icons = {
        success: `
            <svg class="notification-icon" width="41" height="41"
                 viewBox="0 0 41 41" fill="none"
                 xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="20.17" cy="20.17" r="20.17" fill="#15A367"/>
                <path d="M11.5 20.5L17.5 26.5L29.5 14.5"
                      stroke="white" stroke-width="3"
                      stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `,

        server: `
            <svg class="notification-icon" width="40" height="40"
                 viewBox="0 0 40 40" fill="none"
                 xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="20" cy="20" r="20" fill="#C41B1B"/>
                <path d="M13 13L27 27M27 13L13 27"
                      stroke="white" stroke-width="3"
                      stroke-linecap="round"/>
            </svg>
        `,

        auth: `
            <svg class="notification-icon" width="43" height="40"
                 viewBox="0 0 43 40" fill="none"
                 xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M21.5 0C9.626 0 0 8.955 0 20S9.626 40 21.5 40 43 31.045 43 20 33.374 0 21.5 0Z"
                      fill="#D02316"/>
                <path d="M21.5 10V22M21.5 29V29.1"
                      stroke="white" stroke-width="3.5"
                      stroke-linecap="round"/>
            </svg>
        `,

        offline: `
            <svg class="notification-icon" width="45" height="35"
                 viewBox="0 0 45 35" fill="none"
                 xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M2 10C13-1 32-1 43 10
                         M8 17C16 9 29 9 37 17
                         M15 24C19 20 26 20 30 24"
                      stroke="#FEB807" stroke-width="4"
                      stroke-linecap="round"/>
                <circle cx="22.5" cy="31" r="2.5" fill="#FEB807"/>
            </svg>
        `
    };

    // =========================
    // TOGGLE PASSWORD
    // =========================

    // Mengubah tipe password menjadi text ketika ikon mata diklik,
    // lalu mengembalikannya menjadi password jika diklik lagi.
    if (togglePassword) {
        togglePassword.addEventListener('click', () => {
            const isPassword = passwordInput.type === 'password';
            passwordInput.type = isPassword ? 'text' : 'password';

            const icon = togglePassword.querySelector('iconify-icon');

            if (icon) {
                icon.setAttribute(
                    'icon',
                    isPassword
                        ? 'akar-icons:eye-closed'
                        : 'akar-icons:eye'
                );
            }
        });
    }

    // =========================
    // VALIDASI
    // =========================

    // Mengatur pesan kesalahan email dan memberi border merah.
    // Jika pesannya kosong, tanda error dihilangkan.
    function setEmailError(message) {
        const wrapper = document.getElementById('emailWrapper');
        const errorText = document.getElementById('emailError');

        if (wrapper) wrapper.classList.toggle('invalid', Boolean(message));
        if (errorText) errorText.textContent = message || '';

        updateButtonState();
    }

    // Mengatur pesan kesalahan dan border pada input password.
    function setPasswordError(message) {
        const wrapper = document.getElementById('passwordWrapper');
        const errorText = document.getElementById('passwordError');

        if (wrapper) wrapper.classList.toggle('invalid', Boolean(message));
        if (errorText) errorText.textContent = message || '';

        updateButtonState();
    }

    // Memvalidasi input sebelum data dikirim ke API login.
    // Frontend hanya memeriksa kolom wajib dan format email,
    // bukan menentukan apakah akun benar-benar terdaftar.
    function validateForm() {
        const email = emailInput.value;
        const password = passwordInput.value;
        let valid = true;


/* ============================================================
   VALIDASI E-MAIL LOGIN — DEFECT D-03
   Ekstensi yang diizinkan:
   .com, .id, .ac.id, .org
   ============================================================ */

const emailPattern =
    /^[A-Za-z0-9._%+-]+@(?:mail\.uinssc\.ac\.id|uinssc\.ac\.id|[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.(?:com|id|ac\.id|org))$/i;


        // Email wajib diisi.
        if (!email.trim()) {
            setEmailError('E-mail wajib diisi.');
            valid = false;

        // D-06: Email tidak boleh mengandung spasi.
        } else if (/\s/.test(email)) {
            setEmailError('Format E-mail tidak sesuai.');
            valid = false;

        // Memeriksa format email.
        } else if (
            !emailPattern.test(email) ||
            email.includes('..') ||
            email.startsWith('.') ||
            email.split('@')[0].endsWith('.')
        ) {
            setEmailError('Format E-mail tidak sesuai.');
            valid = false;

        } else {
            setEmailError('');
        }




        // Password wajib diisi. Kecocokannya diperiksa backend.
        if (!password) {
            setPasswordError('Password wajib diisi.');
            valid = false;
        } else {
            setPasswordError('');
        }

        return valid;
    }

    // Tombol dinonaktifkan jika masih ada kesalahan input
    // atau sedang menunggu proses login selesai.
    function updateButtonState() {
        const hasError = Boolean(
            document.querySelector('.input-wrapper.invalid') ||
            document.querySelector('.error-message:not(:empty)')
        );

        const isLoading = submitBtn.dataset.loading === 'true';

        submitBtn.disabled = hasError || isLoading;
    }

    // =========================
    // NOTIFIKASI
    // =========================

    // Pesan yang ditampilkan berdasarkan hasil proses login.
    const messages = {
        success: {
            title: 'LOGIN BERHASIL',
            desc: 'Login berhasil. Anda akan dialihkan ke halaman dashboard.'
        },
        logoutSuccess: {
            title: 'LOGOUT BERHASIL',
            desc: 'Anda berhasil logout dari akun ini.'
        },
        server: {
            title: 'LOGIN GAGAL',
            desc: 'Terjadi kesalahan pada sistem. Silakan coba lagi.'
        },
        auth: {
            title: 'GAGAL MELAKUKAN AUTENTIKASI',
            desc: 'Mohon untuk mengisi E-mail dan password dengan benar.'
        },
        offline: {
            title: 'KONEKSI INTERNET TERPUTUS',
            desc: 'Periksa koneksi internet Anda. Silakan coba <br>lagi.'
        }
    };

    let notificationTimer = null;

    // Memilih ikon dan pesan sesuai jenis notifikasi,
    // kemudian menampilkannya pada halaman login.

    function showMessage(type) {
        clearTimeout(notificationTimer);
        notificationTimer = null;

        // Jika masih offline, prioritaskan notifikasi koneksi.
        if (!navigator.onLine && type !== 'offline') {
            type = 'offline';
        }

        const selected = messages[type] || messages.server;

        formMessage.innerHTML = `
            <div class="notification-icon-wrapper ${type}">
                ${type === 'logoutSuccess'
                    ? icons.success
                    : (icons[type] || icons.server)}
            </div>
            <div class="notification-content">
                <div class="notification-title">${selected.title}</div>
                <div class="notification-desc">${selected.desc}</div>
            </div>
        `;

        formMessage.className = `form-message ${
            type === 'logoutSuccess' ? 'success' : type
        }`;

        formMessage.hidden = false;
        formMessage.setAttribute('role', 'alert');
        formMessage.setAttribute('aria-live', 'polite');

        // Hanya notifikasi error biasa yang hilang 5 detik.
        if (type === 'auth' || type === 'server') {
            notificationTimer = setTimeout(() => {
                hideMessage();
            }, 5000);
        }
    }

    function hideMessage() {
        clearTimeout(notificationTimer);
        notificationTimer = null;

        // Notifikasi offline tetap muncul selama koneksi terputus.
        if (
            !navigator.onLine &&
            formMessage.classList.contains('offline')
        ) {
            return;
        }

        formMessage.hidden = true;
        formMessage.innerHTML = '';
        formMessage.className = 'form-message';
    }


    // =========================
    // SUBMIT LOGIN
    // =========================

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideMessage();

        // Jalankan validasi frontend sebelum menghubungi backend.
        const isValid = validateForm();
        updateButtonState();

        // Jika input tidak valid, proses dihentikan.
        // Artinya tidak ada request login yang dikirim.
        if (!isValid) return;

        const email = emailInput.value;
        const password = passwordInput.value;
        const originalText = submitBtn.textContent;
        let loginSucceeded = false;

        // Mengubah tombol menjadi Loading dan menonaktifkannya
        // selama menunggu respons autentikasi.
        submitBtn.dataset.loading = 'true';
        updateButtonState();
        submitBtn.textContent = 'Loading...';

        if (registerBtn) {
    registerBtn.classList.add('is-disabled');
    registerBtn.setAttribute('aria-disabled', 'true');
    registerBtn.setAttribute('tabindex', '-1');
}

        // try digunakan untuk menjalankan proses request.
        // catch menangani error, sedangkan finally mengatur
        // kondisi tombol setelah proses selesai.
        try {

            // Jangan mengirim request jika browser sedang offline.
            if (!navigator.onLine) {
                showMessage('offline');
                return;
            }

            // Memanggil apiLogin(email, password) dari api.js.
            const response = await apiLogin(email, password);

            if (!response) {
                showMessage(navigator.onLine ? 'server' : 'offline');
                return;
            }

            // Login dianggap berhasil jika request HTTP berhasil
            if (response.ok && response.status === 'success') {

                // Menyimpan data pengguna dari respons backend
                // ke localStorage melalui fungsi di api.js.
                if (
                    response.data &&
                    typeof saveUserSession === 'function'
                ) {
                    saveUserSession(response.data);
                }

                loginSucceeded = true;
                showMessage('success');

                // Hapus halaman dashboard terakhir dari akun sebelumnya
                sessionStorage.removeItem('dashboardReturnPage');

                // Redirect ke Dashboard setelah notifikasi sukses
                setTimeout(() => {
                    window.location.replace('dashboard.html');
                }, 1500);

                return;
            }

            // Memeriksa jenis kegagalan berdasarkan respons API.


            if (
                response.httpStatus === 0 ||
                !navigator.onLine
            ) {
                showMessage('offline');
            } else if (
                response.httpStatus === 401 ||
                response.httpStatus === 403
            ) {
                showMessage('auth');
            } else {
                showMessage('server');
            }

        } catch (error) {

            // Menangani error yang terjadi selama proses login.
            console.error('Login error:', error);
            showMessage(navigator.onLine ? 'server' : 'offline');

        
} finally {

    // Jika login gagal, kembalikan tombol seperti semula.
    if (!loginSucceeded) {

        // Hentikan loading tombol Login.
        submitBtn.dataset.loading = 'false';

        // Kembalikan tulisan tombol Login.
        submitBtn.textContent = originalText;

        // Perbarui kondisi tombol Login.
        updateButtonState();

        // Aktifkan kembali tombol Registrasi.
        if (registerBtn) {
            registerBtn.classList.remove('is-disabled');
            registerBtn.removeAttribute('aria-disabled');
            registerBtn.removeAttribute('tabindex');
        }
    }
}

    });


    // Menghapus pesan error ketika pengguna memperbaiki email.
    


    // ==================================================
    // VALIDASI EMAIL LANGSUNG — DEFECT D-06
    // ==================================================

    function checkEmailDomain() {

        // Mengambil email tanpa menghapus spasi.
        const email = emailInput.value;

        const emailPattern =
    /^[A-Za-z0-9._%+-]+@(?:mail\.uinssc\.ac\.id|uinssc\.ac\.id|[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.(?:com|id|ac\.id|org))$/i;
    

        // Jika kosong, jangan tampilkan error.
        if (!email.trim()) {
            setEmailError('');
            return;
        }

        // Menolak email yang mengandung spasi.
        if (/\s/.test(email)) {
            setEmailError('Format E-mail tidak sesuai.');
            return;
        }

        // Memeriksa format email.
        const invalidEmail =
            !emailPattern.test(email) ||
            email.includes('..') ||
            email.startsWith('.') ||
            email.split('@')[0].endsWith('.');

        if (invalidEmail) {
            setEmailError('Format E-mail tidak sesuai.');
        } else {
            setEmailError('');
        }
    }


// Saat pengguna mengetik
emailInput.addEventListener('input', () => {
    hideMessage();
    checkEmailDomain();
});

// Saat nilai E-mail berubah
emailInput.addEventListener('change', checkEmailDomain);

// Saat pengguna keluar dari kolom E-mail
emailInput.addEventListener('blur', checkEmailDomain);

// Saat halaman dibuka dengan E-mail yang sudah terisi
window.addEventListener('load', () => {
    checkEmailDomain();
});



    // Menghapus pesan error ketika pengguna memperbaiki password.
    passwordInput.addEventListener('input', () => {
        setPasswordError('');
        hideMessage();
    });

    // Menampilkan notifikasi jika koneksi terputus
    // ketika halaman Login sedang terbuka.
    
    
    // =========================================
    // NOTIFIKASI STATUS KONEKSI INTERNET
    // =========================================

    window.addEventListener('offline', () => {
        showMessage('offline');
    });

    window.addEventListener('online', () => {
        if (formMessage.classList.contains('offline')) {
            hideMessage();
        }
    });

    // Jika halaman dibuka dalam keadaan offline.
    if (!navigator.onLine) {
        showMessage('offline');
    }



    // =========================================
    // RESET LOGIN SAAT KEMBALI DARI BROWSER BACK
    // =========================================

    window.addEventListener('pageshow', (event) => {

        // Hanya reset ketika halaman dipulihkan dari BFCache.
        if (!event.persisted) return;

        // Kosongkan email dan password.
        loginForm.reset();

        emailInput.value = '';
        passwordInput.value = '';

        // Hapus pesan validasi.
        setEmailError('');
        setPasswordError('');

        // Hilangkan notifikasi sebelumnya.
        hideMessage();

        // Kembalikan tombol Login ke kondisi awal.
        submitBtn.dataset.loading = 'false';
        submitBtn.textContent = 'Login';

        updateButtonState();
    });

});
