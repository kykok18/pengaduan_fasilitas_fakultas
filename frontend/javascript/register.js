
document.addEventListener('DOMContentLoaded', () => {
    // ============================================================
    // REGISTER.JS — FITK SIBER AHSAN
    // ============================================================

    window.addEventListener('unhandledrejection', event => {
        event.preventDefault();
        console.error('Promise Error:', event.reason);
    });

    const registerSkeleton = document.getElementById('registerSkeleton');
    const registerContent = document.getElementById('registerContent');

    function showRegisterContent() {
        registerSkeleton?.classList.add('skeleton-hidden');
        registerContent?.classList.remove('skeleton-hidden');
    }

    showRegisterContent();

    // ============================================================
    // ELEMEN FORM
    // ============================================================

    const registerForm = document.getElementById('registerForm');
    const fullnameInput = document.getElementById('fullname');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const formMessage = document.getElementById('formMessage');
    const submitBtn = registerForm?.querySelector('.btn-register');
    const loginLink = document.querySelector('.login-text a');

    if (
        !registerForm ||
        !fullnameInput ||
        !emailInput ||
        !passwordInput ||
        !confirmPasswordInput ||
        !formMessage ||
        !submitBtn
    ) {
        console.error('Elemen formulir registrasi tidak lengkap.');
        return;
    }

    // ============================================================
    // BLOKIR EMOJI — SEMUA INPUT REGISTRASI
    // ============================================================

    const emojiPattern =
        /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u20E3\u200D\u{E0020}-\u{E007F}]/u;

    const emojiPatternGlobal =
        /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u20E3\u200D\u{E0020}-\u{E007F}]/gu;

    const hapusEmoji = teks =>
        String(teks ?? '').replace(emojiPatternGlobal, '');

    const karakterEmailDiizinkan = /^[A-Za-z0-9._%+@-]*$/;

    const seluruhInput = [
        fullnameInput,
        emailInput,
        passwordInput,
        confirmPasswordInput
    ];

    function blokirEmoji(input) {
        if (!input) return;

        const isEmail = input === emailInput;

        let nilaiAman = input.value;
        let percobaanEmoji = false;
        let sedangBersihkan = false;

        function bersihkanInput() {
            if (sedangBersihkan) return;

            sedangBersihkan = true;

            try {
                const nilaiSekarang = input.value;
                let nilaiBaru = hapusEmoji(nilaiSekarang);

                if (isEmail) {
                    const domain = nilaiSekarang.split('@')
                        .slice(1).join('@');

                    // Menangani konversi Punycode pada simulator.
                    if (
                        percobaanEmoji &&
                        /(^|\.)xn--/i.test(domain)
                    ) {
                        nilaiBaru = nilaiAman;
                    } else {
                        nilaiBaru = nilaiBaru.replace(
                            /[^A-Za-z0-9._%+@-]/g,
                            ''
                        );
                    }
                }

                if (nilaiBaru !== nilaiSekarang) {
                    const posisi = input.selectionStart;

                    const sebelumKursor = posisi === null
                        ? ''
                        : hapusEmoji(
                            nilaiSekarang.slice(0, posisi)
                        );

                    const posisiBaru = posisi === null
                        ? null
                        : (
                            isEmail
                                ? sebelumKursor.replace(
                                    /[^A-Za-z0-9._%+@-]/g,
                                    ''
                                ).length
                                : sebelumKursor.length
                        );

                    input.value = nilaiBaru;

                    if (posisiBaru !== null) {
                        try {
                            const kursor = Math.min(
                                posisiBaru,
                                nilaiBaru.length
                            );

                            input.setSelectionRange(
                                kursor,
                                kursor
                            );
                        } catch (_) {
                            // Beberapa tipe input tidak mendukung
                            // pengaturan posisi kursor.
                        }
                    }
                }

                nilaiAman = input.value;
                percobaanEmoji = false;

            } finally {
                sedangBersihkan = false;
            }
        }

        // Cegah emoji sebelum dimasukkan.
        input.addEventListener('beforeinput', event => {
            const data = event.data;

            const tidakDiizinkan =
                typeof data === 'string' &&
                (
                    emojiPattern.test(data) ||
                    (
                        isEmail &&
                        !karakterEmailDiizinkan.test(data)
                    )
                );

            if (!tidakDiizinkan) return;

            nilaiAman = input.value;
            percobaanEmoji = true;

            if (event.cancelable) {
                event.preventDefault();
            }

            // Perlindungan tambahan untuk input virtual.
            queueMicrotask(bersihkanInput);
            requestAnimationFrame(bersihkanInput);
        });

        // Bersihkan nilai setelah input berubah.
        input.addEventListener('input', event => {
            if (
                typeof event.data === 'string' &&
                emojiPattern.test(event.data)
            ) {
                percobaanEmoji = true;
            }

            bersihkanInput();
        });

        input.addEventListener(
            'compositionend',
            bersihkanInput
        );

        input.addEventListener(
            'change',
            bersihkanInput
        );

        input.addEventListener(
            'blur',
            bersihkanInput
        );

        // Menangani paste.
        input.addEventListener('paste', event => {
            const teks =
                event.clipboardData?.getData('text') || '';

            const hasil = isEmail
                ? hapusEmoji(teks).replace(
                    /[^A-Za-z0-9._%+@-]/g,
                    ''
                )
                : hapusEmoji(teks);

            if (teks === hasil) return;

            event.preventDefault();

            if (isEmail) {
                // Tolak paste yang mengandung karakter
                // tidak diperbolehkan pada email.
                return;
            }

            try {
                input.setRangeText(
                    hasil,
                    input.selectionStart ?? input.value.length,
                    input.selectionEnd ?? input.value.length,
                    'end'
                );

                bersihkanInput();

                input.dispatchEvent(
                    new Event('input', { bubbles: true })
                );

            } catch (error) {
                console.error(
                    'Gagal membersihkan input:',
                    error
                );
            }
        });
    }

    // Terapkan satu kali pada keempat input.
    seluruhInput.forEach(blokirEmoji);

    // ============================================================
    // MENCEGAH SPASI PADA EMAIL
    // ============================================================

    emailInput.addEventListener('beforeinput', event => {
        if (
            typeof event.data === 'string' &&
            /\s/.test(event.data) &&
            event.cancelable
        ) {
            event.preventDefault();
        }
    });

    emailInput.addEventListener('keydown', event => {
        if (
            event.key === ' ' ||
            event.key === 'Spacebar'
        ) {
            event.preventDefault();
        }
    });

    emailInput.addEventListener('paste', event => {
        const teks =
            event.clipboardData?.getData('text') || '';

        if (/\s/.test(teks)) {
            event.preventDefault();
        }
    });

    // ============================================================
    // TOGGLE PASSWORD
    // ============================================================

    document.addEventListener('click', event => {
        const button = event.target.closest(
            '.toggle-password'
        );

        if (!button) return;

        event.preventDefault();

        const input = document.getElementById(
            button.dataset.target
        );

        if (!input) return;

        const isHidden = input.type === 'password';

        input.type = isHidden ? 'text' : 'password';

        const icon = button.querySelector(
            'iconify-icon'
        );

        if (icon) {
            icon.setAttribute(
                'icon',
                isHidden
                    ? 'akar-icons:eye-closed'
                    : 'akar-icons:eye'
            );
        }

        button.setAttribute(
            'aria-label',
            isHidden
                ? 'Sembunyikan password'
                : 'Tampilkan password'
        );

        button.setAttribute(
            'aria-pressed',
            String(isHidden)
        );
    });

    // ============================================================
    // STATUS TOMBOL REGISTRASI
    // ============================================================

    function updateButtonState() {
        const hasInvalidInput =
            registerForm.querySelector(
                '.input-wrapper.invalid'
            );

        const hasFormError =
            !formMessage.hidden &&
            formMessage.classList.contains('error');

        const isLoading =
            submitBtn.dataset.loading === 'true';

        submitBtn.disabled = Boolean(
            hasInvalidInput ||
            hasFormError ||
            isLoading
        );

        if (loginLink) {
            loginLink.classList.toggle(
                'disabled',
                isLoading
            );

            loginLink.setAttribute(
                'aria-disabled',
                String(isLoading)
            );

            if (isLoading) {
                loginLink.setAttribute('tabindex', '-1');
            } else {
                loginLink.removeAttribute('tabindex');
            }
        }
    }

    // ============================================================
    // ERROR HANDLING
    // ============================================================

    function showError(input, message) {
        const errorElement = document.getElementById(
            `${input.id}Error`
        );

        if (errorElement) {
            errorElement.textContent = message;
        }

        const wrapper = input.closest('.input-wrapper');

        if (wrapper) {
            wrapper.classList.toggle(
                'invalid',
                Boolean(message)
            );

            wrapper.classList.toggle(
                'valid',
                !message && input.value.trim() !== ''
            );
        }

        input.setAttribute(
            'aria-invalid',
            String(Boolean(message))
        );
    }

    function clearError(input) {
        showError(input, '');
    }

    // ============================================================
    // NOTIFIKASI
    // ============================================================

    let notificationTimer = null;

    function showMessage(messageHTML, type) {
        if (!navigator.onLine && type !== 'offline') {
            type = 'offline';

            messageHTML = `
                <div class="msg-title">
                    KONEKSI INTERNET TERPUTUS
                </div>
                <div class="msg-desc">
                    Periksa koneksi internet Anda.
                    Silakan coba lagi.
                </div>
            `;
        }

        let iconHTML = '';

        if (type === 'success') {
            iconHTML = `
                <svg width="41" height="41"
                    viewBox="0 0 41 41"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <circle
                        cx="20.5"
                        cy="20.5"
                        r="20"
                        fill="#15A367"/>
                    <path
                        d="M11 20L18 27L30 14"
                        stroke="white"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"/>
                </svg>
            `;
        } else if (type === 'offline') {
            iconHTML = `
                <svg width="45" height="35"
                    viewBox="0 0 45 35"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M3 10C14 -1 31 -1 42 10
                           M9 18C16 11 29 11 36 18
                           M16 26C19 23 26 23 29 26"
                        stroke="#FEB807"
                        stroke-width="4"
                        stroke-linecap="round"/>
                    <circle
                        cx="22.5"
                        cy="32"
                        r="3"
                        fill="#FEB807"/>
                </svg>
            `;
        } else {
            iconHTML = `
                <svg width="40" height="40"
                    viewBox="0 0 40 40"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <circle
                        cx="20"
                        cy="20"
                        r="20"
                        fill="#C41B1B"/>
                    <path
                        d="M13 13L27 27M27 13L13 27"
                        stroke="white"
                        stroke-width="3"
                        stroke-linecap="round"/>
                </svg>
            `;
        }

        formMessage.innerHTML = `
            <div class="msg-icon-wrapper ${type}">
                ${iconHTML}
            </div>
            <div class="msg-content">
                ${messageHTML}
            </div>
        `;

        clearTimeout(notificationTimer);
        notificationTimer = null;

        formMessage.className = `form-message ${type}`;
        formMessage.hidden = false;

        const brandHeader =
            document.getElementById('brandHeader');

        if (brandHeader) {
            brandHeader.style.display = 'none';
        }

        if (type === 'error') {
            notificationTimer = setTimeout(
                hideMessage,
                5000
            );
        }
    }

    function hideMessage() {
        clearTimeout(notificationTimer);
        notificationTimer = null;

        if (
            !navigator.onLine &&
            formMessage.classList.contains('offline')
        ) {
            return;
        }

        formMessage.hidden = true;
        formMessage.innerHTML = '';
        formMessage.className = 'form-message';

        const brandHeader =
            document.getElementById('brandHeader');

        if (brandHeader) {
            brandHeader.style.display = '';
        }

        updateButtonState();
    }

    // ============================================================
    // VALIDASI NAMA LENGKAP
    // ============================================================

    
function validateFullname() {
    const value = fullnameInput.value.trim();

    if (emojiPattern.test(value)) {
        showError(
            fullnameInput,
            'Nama lengkap tidak boleh menggunakan emoji.'
        );
        return false;
    }

    if (!value) {
        showError(
            fullnameInput,
            'Nama lengkap wajib diisi.'
        );
        return false;
    }


    // Nama hanya boleh mengandung huruf, spasi, titik,
    // tanda petik, dan tanda hubung.
    if (!/^[\p{L}\p{M} .'’-]+$/u.test(value)) {
        showError(
            fullnameInput,
            "Nama hanya boleh mengandung huruf, spasi, dan (. ' -)"
        );
        return false;
    }


    if (value.length < 3) {
        showError(
            fullnameInput,
            'Nama lengkap minimal 3 karakter.'
        );
        return false;
    }

    if (value.length > 100) {
        showError(
            fullnameInput,
            'Nama lengkap maksimal 100 karakter.'
        );
        return false;
    }

    clearError(fullnameInput);
    return true;
}

    // ============================================================
    // VALIDASI EMAIL
    // ============================================================

    function validateEmail() {
        const value = emailInput.value;

        if (!value.trim()) {
            showError(
                emailInput,
                'E-mail wajib diisi.'
            );
            return false;
        }

        if (
            /\s/.test(value) ||
            emojiPattern.test(value) ||
            !karakterEmailDiizinkan.test(value)
        ) {
            showError(
                emailInput,
                'Format E-mail tidak sesuai.'
            );
            return false;
        }

        const emailPattern =
            /^[A-Za-z0-9._%+-]+@(?:mail\.uinssc\.ac\.id|uinssc\.ac\.id|[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.(?:com|id|ac\.id|org))$/i;

        if (
            !emailPattern.test(value) ||
            value.includes('..') ||
            value.startsWith('.') ||
            value.split('@')[0].endsWith('.')
        ) {
            showError(
                emailInput,
                'Format E-mail tidak sesuai.'
            );
            return false;
        }

        clearError(emailInput);
        return true;
    }

    // ============================================================
    // VALIDASI PASSWORD
    // ============================================================

    const allowedPasswordPattern =
        /^[A-Za-z0-9!@#$%^&*()_+.,?=-]*$/;

    function validatePassword() {
        const value = passwordInput.value;

        if (!value) {
            showError(
                passwordInput,
                'Password wajib diisi.'
            );
            return false;
        }

        if (
            emojiPattern.test(value) ||
            !allowedPasswordPattern.test(value)
        ) {
            showError(
                passwordInput,
                'Password harus mengandung huruf besar, huruf kecil, angka dan simbol.'
            );
            return false;
        }

        if (value.length < 8) {
            showError(
                passwordInput,
                'Password minimal 8 karakter.'
            );
            return false;
        }

        if (value.length > 128) {
            showError(
                passwordInput,
                'Password maksimal 128 karakter.'
            );
            return false;
        }

        if (
            !/[A-Z]/.test(value) ||
            !/[a-z]/.test(value) ||
            !/[0-9]/.test(value) ||
            !/[!@#$%^&*()_+.,?=-]/.test(value)
        ) {
            showError(
                passwordInput,
                'Password harus mengandung huruf besar, huruf kecil, angka dan simbol.'
            );
            return false;
        }

        clearError(passwordInput);
        return true;
    }

    // ============================================================
    // VALIDASI KONFIRMASI PASSWORD
    // ============================================================

    function validateConfirmPassword() {
        const value = confirmPasswordInput.value;

        if (!value) {
            showError(
                confirmPasswordInput,
                'Konfirmasi password wajib diisi.'
            );
            return false;
        }

        if (emojiPattern.test(value)) {
            showError(
                confirmPasswordInput,
                'Konfirmasi password tidak boleh menggunakan emoji.'
            );
            return false;
        }

        if (value !== passwordInput.value) {
            showError(
                confirmPasswordInput,
                'Konfirmasi password tidak sesuai.'
            );
            return false;
        }

        clearError(confirmPasswordInput);
        return true;
    }

    // ============================================================
    // VALIDASI SAAT BLUR
    // ============================================================

    fullnameInput.addEventListener('blur', () => {
        validateFullname();
        updateButtonState();
    });

    emailInput.addEventListener('blur', () => {
        validateEmail();
        updateButtonState();
    });

    passwordInput.addEventListener('blur', () => {
        validatePassword();
        updateButtonState();
    });

    confirmPasswordInput.addEventListener('blur', () => {
        validateConfirmPassword();
        updateButtonState();
    });

    // ============================================================
    // VALIDASI REAL-TIME
    // ============================================================

    const sudahMulaiValidasi = {
        nama: false,
        email: false,
        password: false,
        konfirmasi: false
    };

    
fullnameInput.addEventListener('input', () => {
    hideMessage();

    const value = fullnameInput.value.trim();


    // Validasi langsung jika terdapat karakter
    // selain huruf, spasi, titik, petik, dan tanda hubung.
    const mengandungKarakterTidakValid =
        value !== '' &&
        !/^[\p{L}\p{M} .'’-]+$/u.test(value);
    if (
        value.length >= 3 ||
        mengandungKarakterTidakValid
    ) {
        sudahMulaiValidasi.nama = true;
    }

    if (sudahMulaiValidasi.nama) {
        validateFullname();
    }

    updateButtonState();
});


    // Email menggunakan debounce satu detik.
    let emailValidationTimeout;

    emailInput.addEventListener('input', () => {
        hideMessage();

        clearTimeout(emailValidationTimeout);

        clearError(emailInput);
        updateButtonState();

        if (!emailInput.value.trim()) return;

        emailValidationTimeout = setTimeout(() => {
            validateEmail();
            updateButtonState();
        }, 1000);
    });

    passwordInput.addEventListener('input', () => {
        hideMessage();

        if (passwordInput.value.length >= 4) {
            sudahMulaiValidasi.password = true;
        }

        if (sudahMulaiValidasi.password) {
            validatePassword();
        }

        if (confirmPasswordInput.value) {
            validateConfirmPassword();
        }

        updateButtonState();
    });

    confirmPasswordInput.addEventListener('input', () => {
        hideMessage();

        if (confirmPasswordInput.value.length >= 4) {
            sudahMulaiValidasi.konfirmasi = true;
        }

        if (sudahMulaiValidasi.konfirmasi) {
            validateConfirmPassword();
        }

        updateButtonState();
    });

    // ============================================================
    // SUBMIT REGISTRASI
    // ============================================================

    registerForm.addEventListener(
        'submit',
        async event => {
            event.preventDefault();
            hideMessage();

            if (!navigator.onLine) {
                tampilkanOffline();
                updateButtonState();
                return;
            }

            // Perlindungan terakhir sebelum request API.
            const inputEmoji = seluruhInput.find(
                input => emojiPattern.test(input.value)
            );

            if (inputEmoji) {
                showError(
                    inputEmoji,
                    'Input tidak boleh mengandung emoji.'
                );

                updateButtonState();
                inputEmoji.focus();
                return;
            }

            if (
                !karakterEmailDiizinkan.test(
                    emailInput.value
                )
            ) {
                showError(
                    emailInput,
                    'Format E-mail tidak sesuai.'
                );

                updateButtonState();
                emailInput.focus();
                return;
            }

            const isFullnameValid = validateFullname();
            const isEmailValid = validateEmail();
            const isPasswordValid = validatePassword();
            const isConfirmPasswordValid =
                validateConfirmPassword();

            updateButtonState();

            if (
                !isFullnameValid ||
                !isEmailValid ||
                !isPasswordValid ||
                !isConfirmPasswordValid
            ) {
                const firstInvalid =
                    registerForm.querySelector(
                        '.input-wrapper.invalid input'
                    );

                firstInvalid?.focus();
                return;
            }

            const originalText = submitBtn.textContent;

            submitBtn.dataset.loading = 'true';
            submitBtn.textContent = 'Loading...';
            updateButtonState();

            try {
                const response = await apiRegister(
                    fullnameInput.value.trim(),
                    emailInput.value,
                    passwordInput.value,
                    confirmPasswordInput.value
                );

                submitBtn.textContent = originalText;
                delete submitBtn.dataset.loading;
                updateButtonState();

                if (
                    response.ok &&
                    response.status === 'success'
                ) {
                    showMessage(`
                        <div class="msg-title">
                            REGISTRASI BERHASIL
                        </div>
                        <div class="msg-desc">
                            Akun berhasil dibuat.
                            Silakan masuk untuk melanjutkan.
                        </div>
                    `, 'success');

                    setTimeout(() => {
                        hideMessage();
                        window.location.replace(
                            'login.html'
                        );
                    }, 2000);

                } else if (!navigator.onLine) {
                    tampilkanOffline();

                } else if (response.httpStatus === 0) {
                    showMessage(`
                        <div class="msg-title">
                            KONEKSI INTERNET TERPUTUS
                        </div>
                        <div class="msg-desc">
                            Tidak dapat terhubung ke server.
                            Periksa koneksi Anda.
                        </div>
                    `, 'offline');

                } else if (
                    response.httpStatus === 409 ||
                    (
                        response.message &&
                        response.message
                            .toLowerCase()
                            .includes('terdaftar')
                    )
                ) {
                    showError(
                        emailInput,
                        'E-mail sudah terdaftar, silakan gunakan E-mail lain untuk mendaftar.'
                    );
                    updateButtonState();

                } else {
                    showMessage(`
                        <div class="msg-title">
                            REGISTRASI GAGAL
                        </div>
                        <div class="msg-desc">
                            Terjadi kesalahan pada sistem.
                            Silakan coba lagi.
                        </div>
                    `, 'error');
                }

            } catch (error) {
                submitBtn.textContent = originalText;
                delete submitBtn.dataset.loading;

                console.error(error);

                updateButtonState();

                showMessage(`
                    <div class="msg-title">
                        REGISTRASI GAGAL
                    </div>
                    <div class="msg-desc">
                        Terjadi kesalahan pada sistem.
                        Silakan coba lagi.
                    </div>
                `, 'error');
            }
        }
    );

    // ============================================================
    // DETEKSI KONEKSI INTERNET
    // ============================================================

    const tampilkanOffline = () => {
        showMessage(`
            <div class="msg-title">
                KONEKSI INTERNET TERPUTUS
            </div>
            <div class="msg-desc">
                Periksa koneksi internet Anda.
                Silakan coba lagi.
            </div>
        `, 'offline');
    };

    window.addEventListener(
        'offline',
        tampilkanOffline
    );

    window.addEventListener(
        'fitk:offline',
        tampilkanOffline
    );

    window.addEventListener('online', () => {
        if (
            formMessage.classList.contains('offline')
        ) {
            hideMessage();
        }
    });

    if (!navigator.onLine) {
        tampilkanOffline();
    }
});
