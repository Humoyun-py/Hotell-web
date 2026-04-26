const API_URL = 'http://localhost:8000/api';
const AUTH_REDIRECT_KEY = 'auth_notice';
let bookedRoomIds = new Set();

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config || {};

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (refreshToken) {
                    const response = await axios.post(`${API_URL}/auth/token/refresh/`, {
                        refresh: refreshToken,
                    });

                    localStorage.setItem('access_token', response.data.access);
                    originalRequest.headers = originalRequest.headers || {};
                    originalRequest.headers.Authorization = `Bearer ${response.data.access}`;

                    return api(originalRequest);
                }
            } catch (refreshError) {
                clearAuthData();
                window.location.href = 'login.html';
            }
        }

        return Promise.reject(error);
    }
);

function checkAuth() {
    return !!localStorage.getItem('access_token');
}

function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function saveAuthData(data) {
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    localStorage.setItem('user', JSON.stringify(data.user));
}

function clearAuthData() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
}

function setAuthNotice(message, type = 'success') {
    sessionStorage.setItem(AUTH_REDIRECT_KEY, JSON.stringify({ message, type }));
}

function showStoredNotice() {
    const rawNotice = sessionStorage.getItem(AUTH_REDIRECT_KEY);
    if (!rawNotice) return;

    sessionStorage.removeItem(AUTH_REDIRECT_KEY);

    try {
        const notice = JSON.parse(rawNotice);
        showNotification(notice.message, notice.type || 'success');
    } catch (error) {
        console.error('Could not parse auth notice', error);
    }
}

function clearFieldErrors(form) {
    if (!form) return;
    form.querySelectorAll('.error').forEach((errorEl) => {
        errorEl.textContent = '';
    });
}

function displayFormErrors(form, errors) {
    if (!form || !errors) return;

    Object.entries(errors).forEach(([key, value]) => {
        const input = form.querySelector(`[name="${key}"]`);
        const errorText = Array.isArray(value) ? value[0] : value;

        if (input) {
            const errorElement = input.parentElement.querySelector('.error');
            if (errorElement) {
                errorElement.textContent = errorText;
            }
        }
    });
}

function showNotification(message, type = 'success', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    requestAnimationFrame(() => {
        notification.classList.add('visible');
    });

    setTimeout(() => {
        notification.classList.remove('visible');
        setTimeout(() => notification.remove(), 250);
    }, duration);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

function calculateNights(checkIn, checkOut) {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const diffTime = Math.abs(checkOutDate - checkInDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function setMinimumDates() {
    const today = new Date().toISOString().split('T')[0];
    const checkInInput = document.getElementById('check-in');
    const checkOutInput = document.getElementById('check-out');

    if (checkInInput) {
        checkInInput.min = today;
    }
    if (checkOutInput) {
        checkOutInput.min = today;
    }
}

function updateNavBar() {
    const navAuth = document.getElementById('nav-auth');
    if (!navAuth) return;

    if (checkAuth()) {
        const user = getCurrentUser();
        const userName = user?.first_name || user?.username || 'Profile';
        navAuth.innerHTML = `
            <a href="profile.html" class="nav-profile-link">${userName}</a>
        `;
    } else {
        navAuth.innerHTML = `
            <a href="login.html">Login</a>
            <a href="register.html">Register</a>
        `;
    }
}

async function loadBookedRoomIds() {
    bookedRoomIds = new Set();

    if (!checkAuth()) {
        return bookedRoomIds;
    }

    try {
        const response = await api.get('/bookings/my_bookings/');
        const bookings = response.data || [];

        bookings
            .filter((booking) => booking.status !== 'cancelled')
            .forEach((booking) => {
                if (booking.room_details?.id) {
                    bookedRoomIds.add(booking.room_details.id);
                } else if (booking.room) {
                    bookedRoomIds.add(booking.room);
                }
            });
    } catch (error) {
        console.error('Error loading booked rooms:', error);
    }

    return bookedRoomIds;
}

function isRoomBookedByCurrentUser(roomId) {
    return bookedRoomIds.has(roomId);
}

async function loadPopularRooms() {
    try {
        const container = document.getElementById('popular-rooms-container');
        if (!container) return;

        const response = await api.get('/rooms/');
        const rooms = response.data.results || response.data;
        const popularRooms = Array.isArray(rooms) ? rooms.slice(0, 4) : [];

        if (popularRooms.length === 0) {
            container.innerHTML = '<p class="empty-state">No rooms available right now.</p>';
            return;
        }

        container.innerHTML = popularRooms.map((room) => createRoomCard(room)).join('');
    } catch (error) {
        console.error('Error loading popular rooms:', error);
    }
}

function createRoomCard(room) {
    const bookedBadge = isRoomBookedByCurrentUser(room.id)
        ? '<span class="room-status-badge booked">Booked</span>'
        : '<span class="room-status-badge available">Available</span>';

    return `
        <article class="room-card" onclick="goToRoomDetails(${room.id})">
            <div class="room-card-image-wrap">
                ${bookedBadge}
                <div class="room-card-image ${room.image ? '' : 'room-card-image--placeholder'}">
                    ${room.image ? `<img src="${room.image}" alt="Room ${room.room_number}">` : '<span>Suite View</span>'}
                </div>
            </div>
            <div class="room-card-body">
                <div class="room-card-topline">
                    <p class="eyebrow">Room ${room.room_number}</p>
                    <span class="room-type-badge">${room.room_type}</span>
                </div>
                <h3>${room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1)} Comfort</h3>
                <p>${room.description || 'Designed for restful nights, calm mornings, and effortless stays.'}</p>
                <div class="room-card-meta">
                    <span>${room.capacity} guest${room.capacity > 1 ? 's' : ''}</span>
                    <span>${formatCurrency(room.price_per_night)}/night</span>
                </div>
                <button class="btn btn-primary room-details-btn" type="button">View Details</button>
            </div>
        </article>
    `;
}

function goToRoomDetails(roomId) {
    window.location.href = `room.html?id=${roomId}`;
}

function getQueryParameter(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

document.addEventListener('DOMContentLoaded', async () => {
    updateNavBar();
    setMinimumDates();
    showStoredNotice();
    await loadBookedRoomIds();

    if (document.getElementById('popular-rooms-container')) {
        await loadPopularRooms();
    }
});
