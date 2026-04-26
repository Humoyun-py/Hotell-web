if (document.getElementById('register-form')) {
    document.getElementById('register-form').addEventListener('submit', handleRegister);
}

if (document.getElementById('login-form')) {
    document.getElementById('login-form').addEventListener('submit', handleLogin);
}

document.addEventListener('DOMContentLoaded', () => {
    redirectAuthenticatedUsers();
});

function redirectAuthenticatedUsers() {
    const currentPage = window.location.pathname.split('/').pop();
    if (!checkAuth()) return;

    if (currentPage === 'login.html' || currentPage === 'register.html') {
        window.location.href = 'index.html';
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const form = e.target;
    clearFieldErrors(form);

    const formData = {
        email: document.getElementById('email').value.trim(),
        username: document.getElementById('username').value.trim(),
        first_name: document.getElementById('first_name').value.trim(),
        last_name: document.getElementById('last_name').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        password: document.getElementById('password').value,
        password2: document.getElementById('password2').value,
    };

    try {
        const response = await axios.post(`${API_URL}/auth/register/`, formData);
        saveAuthData(response.data);
        setAuthNotice('Ro\'yxatdan o\'tish muvaffaqiyatli bo\'ldi. Endi tizimga kiring.', 'success');
        clearAuthData();
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Registration error:', error);
        const errors = error.response?.data || {};
        displayFormErrors(form, errors);
        showNotification('Register ishlamadi. Ma\'lumotlarni tekshirib qayta urinib ko\'ring.', 'error');
    }
}

async function handleLogin(e) {
    e.preventDefault();

    const form = e.target;
    clearFieldErrors(form);

    const formData = {
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value,
    };

    try {
        const response = await axios.post(`${API_URL}/auth/login/`, formData);
        saveAuthData(response.data);
        setAuthNotice('Xush kelibsiz. Login muvaffaqiyatli bajarildi.', 'success');
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Login error:', error);
        const errors = error.response?.data || {};
        displayFormErrors(form, errors);
        showNotification('Username yoki password noto\'g\'ri.', 'error');
    }
}

function handleLogout() {
    clearAuthData();
    setAuthNotice('Siz tizimdan chiqdingiz.', 'success');
    window.location.href = 'index.html';
}

function protectPage() {
    if (!checkAuth()) {
        setAuthNotice('Davom etish uchun avval login qiling.', 'error');
        window.location.href = 'login.html';
    }
}
