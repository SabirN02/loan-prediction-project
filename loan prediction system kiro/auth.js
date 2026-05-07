// ─── Helpers ────────────────────────────────────────────────────────────────

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    // toggle-password is the last span inside input-field-wrap
    const icon  = input.parentElement.querySelector('.toggle-password');
    if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = '🙈';
    } else {
        input.type = 'password';
        icon.textContent = '👁️';
    }
}

function setError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    if (!input || !error) return;
    input.classList.add('error');
    input.classList.remove('valid');
    error.textContent = message;
}

function setValid(inputId, errorId) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    if (!input || !error) return;
    input.classList.remove('error');
    input.classList.add('valid');
    error.textContent = '';
}

function clearState(inputId, errorId) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    if (!input || !error) return;
    input.classList.remove('error', 'valid');
    error.textContent = '';
}

function showMessage(message, type = 'success') {
    // Remove any existing message first
    document.querySelectorAll('.success-message, .error-message').forEach(el => el.remove());

    const div = document.createElement('div');
    div.className = type === 'success' ? 'success-message' : 'error-message';
    div.textContent = message;

    const form = document.querySelector('.auth-form');
    form.insertBefore(div, form.firstChild);

    setTimeout(() => div.remove(), 5000);
}

// ─── Password strength ───────────────────────────────────────────────────────

function checkPasswordStrength(password) {
    const fill = document.getElementById('strengthFill');
    const text = document.getElementById('strengthText');
    if (!fill || !text) return;

    let strength = 0;
    if (password.length >= 8)  strength += 25;
    if (password.length >= 12) strength += 25;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;
    if (/\d/.test(password))          strength += 12.5;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 12.5;

    fill.style.width = strength + '%';

    if (strength < 25) {
        fill.style.background = '#ef5350';
        text.textContent = 'Weak password';
        text.style.color = '#ef5350';
    } else if (strength < 50) {
        fill.style.background = '#ffc107';
        text.textContent = 'Fair password';
        text.style.color = '#ffc107';
    } else if (strength < 75) {
        fill.style.background = '#17a2b8';
        text.textContent = 'Good password';
        text.style.color = '#17a2b8';
    } else {
        fill.style.background = '#d4af37';
        text.textContent = 'Strong password';
        text.style.color = '#d4af37';
    }
}

// ─── LOGIN VALIDATION ────────────────────────────────────────────────────────

const loginForm = document.getElementById('loginForm');
if (loginForm) {

    const emailInput    = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginBtn      = document.getElementById('loginBtn');

    function validateEmail() {
        const val = emailInput.value.trim();
        if (!val) {
            setError('email', 'emailError', '⚠ Email address is required.');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            setError('email', 'emailError', '⚠ Please enter a valid email address.');
            return false;
        }
        setValid('email', 'emailError');
        return true;
    }

    function validatePassword() {
        const val = passwordInput.value;
        if (!val) {
            setError('password', 'passwordError', '⚠ Password is required.');
            return false;
        }
        if (val.length < 6) {
            setError('password', 'passwordError', '⚠ Password must be at least 6 characters.');
            return false;
        }
        setValid('password', 'passwordError');
        return true;
    }

    function checkLoginReady() {
        const ok = emailInput.value.trim() !== '' && passwordInput.value !== '';
        loginBtn.disabled = !ok;
    }

    // Real-time validation on blur (when user leaves field)
    emailInput.addEventListener('blur',  validateEmail);
    passwordInput.addEventListener('blur', validatePassword);

    // Enable/disable button as user types
    emailInput.addEventListener('input',    checkLoginReady);
    passwordInput.addEventListener('input', checkLoginReady);

    // Re-validate on input to clear errors as user fixes them
    emailInput.addEventListener('input', function () {
        if (emailInput.classList.contains('error')) validateEmail();
    });
    passwordInput.addEventListener('input', function () {
        if (passwordInput.classList.contains('error')) validatePassword();
    });

    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const emailOk    = validateEmail();
        const passwordOk = validatePassword();
        if (!emailOk || !passwordOk) return;

        // Loading state
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<div class="btn-spinner"></div><span>Signing in…</span>';

        try {
            await new Promise(resolve => setTimeout(resolve, 1200));

            localStorage.setItem('userEmail', emailInput.value.trim());
            if (document.getElementById('remember').checked) {
                localStorage.setItem('rememberMe', 'true');
            }

            showMessage('Login successful! Redirecting…', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);

        } catch (err) {
            loginBtn.disabled = false;
            loginBtn.innerHTML = '<span>Sign In</span><span class="btn-arrow">→</span>';
            showMessage('Login failed. Please try again.', 'error');
        }
    });
}

// ─── REGISTER VALIDATION ─────────────────────────────────────────────────────

const registerForm = document.getElementById('registerForm');
if (registerForm) {

    const fullnameInput   = document.getElementById('fullname');
    const regEmailInput   = document.getElementById('reg-email');
    const phoneInput      = document.getElementById('phone');
    const regPassInput    = document.getElementById('reg-password');
    const confirmPassInput= document.getElementById('confirm-password');
    const termsInput      = document.getElementById('terms');
    const registerBtn     = document.getElementById('registerBtn');

    // Password strength live
    regPassInput.addEventListener('input', function () {
        checkPasswordStrength(this.value);
        if (regPassInput.classList.contains('error')) validateRegPassword();
        if (confirmPassInput.value) validateConfirmPassword();
        checkRegisterReady();
    });

    function validateFullname() {
        const val = fullnameInput.value.trim();
        if (!val) {
            setError('fullname', 'fullnameError', '⚠ Full name is required.');
            return false;
        }
        if (val.length < 2) {
            setError('fullname', 'fullnameError', '⚠ Name must be at least 2 characters.');
            return false;
        }
        if (!/^[a-zA-Z\s'-]+$/.test(val)) {
            setError('fullname', 'fullnameError', '⚠ Name can only contain letters, spaces, hyphens.');
            return false;
        }
        setValid('fullname', 'fullnameError');
        return true;
    }

    function validateRegEmail() {
        const val = regEmailInput.value.trim();
        if (!val) {
            setError('reg-email', 'regEmailError', '⚠ Email address is required.');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            setError('reg-email', 'regEmailError', '⚠ Please enter a valid email address.');
            return false;
        }
        setValid('reg-email', 'regEmailError');
        return true;
    }

    function validatePhone() {
        const val = phoneInput.value.trim();
        if (!val) {
            setError('phone', 'phoneError', '⚠ Phone number is required.');
            return false;
        }
        if (!/^\+?[\d\s\-()]{7,15}$/.test(val)) {
            setError('phone', 'phoneError', '⚠ Enter a valid phone number (7–15 digits).');
            return false;
        }
        setValid('phone', 'phoneError');
        return true;
    }

    function validateRegPassword() {
        const val = regPassInput.value;
        if (!val) {
            setError('reg-password', 'regPasswordError', '⚠ Password is required.');
            return false;
        }
        if (val.length < 8) {
            setError('reg-password', 'regPasswordError', '⚠ Password must be at least 8 characters.');
            return false;
        }
        if (!/[A-Z]/.test(val)) {
            setError('reg-password', 'regPasswordError', '⚠ Include at least one uppercase letter.');
            return false;
        }
        if (!/\d/.test(val)) {
            setError('reg-password', 'regPasswordError', '⚠ Include at least one number.');
            return false;
        }
        setValid('reg-password', 'regPasswordError');
        return true;
    }

    function validateConfirmPassword() {
        const val     = confirmPassInput.value;
        const passVal = regPassInput.value;
        if (!val) {
            setError('confirm-password', 'confirmPasswordError', '⚠ Please confirm your password.');
            return false;
        }
        if (val !== passVal) {
            setError('confirm-password', 'confirmPasswordError', '⚠ Passwords do not match.');
            return false;
        }
        setValid('confirm-password', 'confirmPasswordError');
        return true;
    }

    function validateTerms() {
        const err = document.getElementById('termsError');
        if (!termsInput.checked) {
            if (err) err.textContent = '⚠ You must accept the Terms & Conditions.';
            return false;
        }
        if (err) err.textContent = '';
        return true;
    }

    function checkRegisterReady() {
        const allFilled =
            fullnameInput.value.trim() !== '' &&
            regEmailInput.value.trim() !== '' &&
            phoneInput.value.trim()    !== '' &&
            regPassInput.value         !== '' &&
            confirmPassInput.value     !== '' &&
            termsInput.checked;
        registerBtn.disabled = !allFilled;
    }

    // Blur validation (show error when leaving field)
    fullnameInput.addEventListener('blur',    validateFullname);
    regEmailInput.addEventListener('blur',    validateRegEmail);
    phoneInput.addEventListener('blur',       validatePhone);
    regPassInput.addEventListener('blur',     validateRegPassword);
    confirmPassInput.addEventListener('blur', validateConfirmPassword);
    termsInput.addEventListener('change',     validateTerms);

    // Re-validate on input to clear errors as user fixes them
    fullnameInput.addEventListener('input', function () {
        if (fullnameInput.classList.contains('error')) validateFullname();
        checkRegisterReady();
    });
    regEmailInput.addEventListener('input', function () {
        if (regEmailInput.classList.contains('error')) validateRegEmail();
        checkRegisterReady();
    });
    phoneInput.addEventListener('input', function () {
        if (phoneInput.classList.contains('error')) validatePhone();
        checkRegisterReady();
    });
    confirmPassInput.addEventListener('input', function () {
        if (confirmPassInput.classList.contains('error')) validateConfirmPassword();
        checkRegisterReady();
    });
    termsInput.addEventListener('change', checkRegisterReady);

    registerForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Run all validations
        const v1 = validateFullname();
        const v2 = validateRegEmail();
        const v3 = validatePhone();
        const v4 = validateRegPassword();
        const v5 = validateConfirmPassword();
        const v6 = validateTerms();

        if (!v1 || !v2 || !v3 || !v4 || !v5 || !v6) {
            // Scroll to first error
            const firstError = registerForm.querySelector('.error');
            if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // Loading state
        registerBtn.disabled = true;
        registerBtn.innerHTML = '<div class="btn-spinner"></div><span>Creating account…</span>';

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));

            localStorage.setItem('userEmail', regEmailInput.value.trim());
            localStorage.setItem('userName',  fullnameInput.value.trim());
            // Flag so dashboard shows "Welcome" toast on first login
            sessionStorage.setItem('newUser', 'true');

            showMessage('Account created! Redirecting to login…', 'success');
            setTimeout(() => { window.location.href = 'login.html'; }, 2000);

        } catch (err) {
            registerBtn.disabled = false;
            registerBtn.innerHTML = '<span>Create Account</span><span class="btn-arrow">→</span>';
            showMessage('Registration failed. Please try again.', 'error');
        }
    });
}

// ─── Social buttons ──────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function () {
    const googleBtn   = document.querySelector('.btn-google');
    const facebookBtn = document.querySelector('.btn-facebook');
    if (googleBtn)   googleBtn.addEventListener('click',   () => showMessage('Google login coming soon!', 'success'));
    if (facebookBtn) facebookBtn.addEventListener('click', () => showMessage('Facebook login coming soon!', 'success'));

    // Auto-redirect if already logged in with remember me
    const userEmail  = localStorage.getItem('userEmail');
    const rememberMe = localStorage.getItem('rememberMe');
    const page       = window.location.pathname;
    if (userEmail && rememberMe === 'true' &&
        (page.includes('login.html') || page.includes('register.html'))) {
        window.location.href = 'index.html';
    }
});
