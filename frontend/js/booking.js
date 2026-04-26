let currentRoom = null;


document.addEventListener('DOMContentLoaded', async () => {
    const roomId = getQueryParameter('id');

    if (!roomId) {
        window.location.href = 'rooms.html';
        return;
    }

    await loadBookedRoomIds();
    await loadRoomDetails(roomId);
    setupBookingForm();
    syncDateInputs();
});

async function loadRoomDetails(roomId) {
    try {
        const response = await api.get(`/rooms/${roomId}/`);
        currentRoom = response.data;
        displayRoomDetails(currentRoom);
    } catch (error) {
        console.error('Error loading room:', error);
        showNotification('Room details yuklanmadi.', 'error');
        setTimeout(() => {
            window.location.href = 'rooms.html';
        }, 1500);
    }
}

function displayRoomDetails(room) {
    document.getElementById('room-number').textContent = `Room ${room.room_number}`;
    document.getElementById('room-type').textContent = `${room.room_type.toUpperCase()} ROOM`;
    document.getElementById('room-price').textContent = `${formatCurrency(room.price_per_night)}/night`;
    document.getElementById('room-description').textContent = room.description || 'A calm and comfortable room prepared for a restful stay.';
    document.getElementById('room-capacity').textContent = `Maximum capacity: ${room.capacity} guest${room.capacity > 1 ? 's' : ''}`;

    const roomStatus = document.getElementById('room-status');
    if (roomStatus) {
        const isBooked = isRoomBookedByCurrentUser(room.id);
        roomStatus.textContent = isBooked ? 'BOOKED BY YOU' : 'READY TO BOOK';
        roomStatus.className = `room-status-badge ${isBooked ? 'booked' : 'available'}`;
    }

    const amenitiesList = document.getElementById('room-amenities');
    if (room.amenities && room.amenities.length > 0) {
        amenitiesList.innerHTML = room.amenities.map((amenity) => `<li>${amenity}</li>`).join('');
    } else {
        amenitiesList.innerHTML = '<li>Fast Wi-Fi</li><li>Fresh linen</li><li>Daily support</li>';
    }

    const roomImage = document.getElementById('room-image');
    if (room.image) {
        roomImage.src = room.image;
        roomImage.alt = `Room ${room.room_number}`;
    } else {
        roomImage.removeAttribute('src');
        roomImage.alt = 'Room placeholder';
        roomImage.parentElement.classList.add('room-image-placeholder');
        roomImage.parentElement.innerHTML = '<div class="detail-placeholder">Oceanfront calm</div>';
    }
}

function setupBookingForm() {
    const bookingForm = document.getElementById('booking-form');
    const checkInInput = document.getElementById('check-in');
    const checkOutInput = document.getElementById('check-out');
    const guestsInput = document.getElementById('guests');

    if (!bookingForm) return;

    if (guestsInput && currentRoom) {
        guestsInput.max = currentRoom.capacity;
        guestsInput.value = Math.min(parseInt(guestsInput.value || '1', 10), currentRoom.capacity);
    }

    [checkInInput, checkOutInput, guestsInput].forEach((input) => {
        if (input) {
            input.addEventListener('change', updatePriceCalculation);
        }
    });

    bookingForm.addEventListener('submit', handleBooking);
}

function updatePriceCalculation() {
    const checkIn = document.getElementById('check-in').value;
    const checkOut = document.getElementById('check-out').value;

    if (!checkIn || !checkOut || !currentRoom) return;

    const nights = calculateNights(checkIn, checkOut);
    const totalPrice = nights * Number(currentRoom.price_per_night);

    document.getElementById('num-nights').textContent = nights;
    document.getElementById('total-price').textContent = formatCurrency(totalPrice);
}

async function handleBooking(e) {
    e.preventDefault();

    if (!checkAuth()) {
        setAuthNotice('Bron qilish uchun avval login qiling.', 'error');
        window.location.href = 'login.html';
        return;
    }

    const checkIn = document.getElementById('check-in').value;
    const checkOut = document.getElementById('check-out').value;
    const guests = document.getElementById('guests').value;
    const specialRequests = document.getElementById('special-requests').value;

    if (!checkIn || !checkOut) {
        showNotification('Check-in va check-out sanasini tanlang.', 'error');
        return;
    }

    if (new Date(checkOut) <= new Date(checkIn)) {
        showNotification('Check-out sanasi check-in sanasidan keyin bo\'lishi kerak.', 'error');
        return;
    }

    if (Number(guests) > currentRoom.capacity) {
        showNotification(`Bu xonaga eng ko\'pi bilan ${currentRoom.capacity} mehmon sig\'adi.`, 'error');
        return;
    }

    try {
        const bookingData = {
            room: currentRoom.id,
            check_in: checkIn,
            check_out: checkOut,
            number_of_guests: parseInt(guests, 10),
            special_requests: specialRequests,
        };

        const response = await api.post('/bookings/', bookingData);
        sessionStorage.setItem('lastBooking', JSON.stringify(response.data));
        showNotification('Bron muvaffaqiyatli yaratildi.', 'success');

        setTimeout(() => {
            window.location.href = 'booking.html';
        }, 900);
    } catch (error) {
        const errorData = error.response?.data;
        console.error('Booking error data:', errorData || error);
        showNotification(getBookingErrorMessage(errorData), 'error', 4500);
    }
}

function getBookingErrorMessage(errorData) {
    if (!errorData) {
        return 'Bron qilishda xatolik bo\'ldi.';
    }

    if (typeof errorData === 'string') {
        return errorData;
    }

    if (Array.isArray(errorData)) {
        return errorData[0] || 'Bron qilishda xatolik bo\'ldi.';
    }

    const preferredKeys = ['room', 'check_out', 'check_in', 'number_of_guests', 'non_field_errors', 'detail'];
    for (const key of preferredKeys) {
        if (errorData[key]) {
            const rawMessage = Array.isArray(errorData[key]) ? errorData[key][0] : errorData[key];
            return translateBookingError(rawMessage, key);
        }
    }

    const firstValue = Object.values(errorData)[0];
    if (Array.isArray(firstValue)) {
        return translateBookingError(firstValue[0]);
    }

    if (typeof firstValue === 'string') {
        return translateBookingError(firstValue);
    }

    return 'Bron qilishda xatolik bo\'ldi.';
}

function translateBookingError(message, fieldName = '') {
    if (!message) {
        return 'Bron qilishda xatolik bo\'ldi.';
    }

    if (fieldName === 'room' && message === 'Room is not available for these dates') {
        return 'Bu xona tanlangan sanalarda band. Iltimos, boshqa sanani yoki boshqa xonani tanlang.';
    }

    if (fieldName === 'room' && message === 'This room is currently unavailable for booking') {
        return 'Bu xona hozircha bron uchun yopilgan.';
    }

    if (fieldName === 'check_out' && message === 'Check-out date must be after check-in date') {
        return 'Check-out sanasi check-in sanasidan keyin bo\'lishi kerak.';
    }

    if (fieldName === 'number_of_guests' && message.startsWith('Number of guests exceeds room capacity')) {
        return `Mehmonlar soni xona sig'imidan oshib ketdi. ${message.replace('Number of guests exceeds room capacity', 'Maksimal sig\'im')}`;
    }

    return message;
}

function syncDateInputs() {
    const checkInInput = document.getElementById('check-in');
    const checkOutInput = document.getElementById('check-out');
    const today = new Date().toISOString().split('T')[0];

    if (checkInInput) {
        checkInInput.min = today;
        checkInInput.addEventListener('change', () => {
            checkOutInput.min = checkInInput.value || today;
        });
    }

    if (checkOutInput) {
        checkOutInput.min = today;
    }
}
