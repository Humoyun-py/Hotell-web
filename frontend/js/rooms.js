let allRooms = [];
let filteredRooms = [];


document.addEventListener('DOMContentLoaded', async () => {
    await loadBookedRoomIds();
    await loadRooms();
    setupFilterButtons();
});

async function loadRooms() {
    try {
        const response = await api.get('/rooms/');
        allRooms = response.data.results || response.data;
        filteredRooms = [...allRooms];

        updateRoomsSummary(filteredRooms.length, allRooms.length);
        displayRooms(filteredRooms);
    } catch (error) {
        console.error('Error loading rooms:', error);
        showNotification('Xonalarni yuklashda xatolik yuz berdi.', 'error');
        document.getElementById('rooms-container').innerHTML =
            '<p class="empty-state">Rooms are unavailable right now. Please try again later.</p>';
    }
}

function displayRooms(rooms) {
    const container = document.getElementById('rooms-container');

    if (!rooms.length) {
        container.innerHTML = '<p class="empty-state">Bu filter bo\'yicha mos xona topilmadi.</p>';
        return;
    }

    container.innerHTML = rooms.map((room) => createRoomCard(room)).join('');
}

function setupFilterButtons() {
    const roomTypeFilter = document.getElementById('room-type-filter');
    const capacityFilter = document.getElementById('capacity-filter');
    const filterBtn = document.getElementById('filter-btn');

    if (roomTypeFilter) {
        roomTypeFilter.addEventListener('change', applyFilters);
    }

    if (capacityFilter) {
        capacityFilter.addEventListener('change', applyFilters);
    }

    if (filterBtn) {
        filterBtn.addEventListener('click', applyFilters);
    }
}

function applyFilters() {
    const roomType = document.getElementById('room-type-filter')?.value || '';
    const capacity = document.getElementById('capacity-filter')?.value || '';

    filteredRooms = allRooms.filter((room) => {
        const typeMatch = !roomType || room.room_type === roomType;
        const capacityMatch = !capacity || room.capacity >= parseInt(capacity, 10);
        return typeMatch && capacityMatch;
    });

    updateRoomsSummary(filteredRooms.length, allRooms.length);
    displayRooms(filteredRooms);
}

function updateRoomsSummary(visibleCount, totalCount) {
    const summary = document.getElementById('rooms-summary');
    if (!summary) return;

    summary.textContent = `${visibleCount} ta xona ko'rsatilmoqda${visibleCount !== totalCount ? ` / jami ${totalCount}` : ''}`;
}
