# Hotel Booking System - Installation & Quick Start

## 🚀 Quick Start (5 minutes)

### Step 1: Backend Setup
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Step 2: Create Sample Data
```bash
python manage.py shell
```
Paste this code:
```python
from hotel.models import Room

rooms = [
    {'room_number': '101', 'room_type': 'single', 'capacity': 1, 'price_per_night': 50, 'description': 'Cozy single room', 'amenities': ['WiFi', 'AC', 'TV']},
    {'room_number': '102', 'room_type': 'double', 'capacity': 2, 'price_per_night': 80, 'description': 'Comfortable double room', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar']},
    {'room_number': '103', 'room_type': 'suite', 'capacity': 4, 'price_per_night': 150, 'description': 'Luxury suite', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar', 'Spa']},
]
for room in rooms:
    Room.objects.create(**room)
print("Rooms created!")
exit()
```

### Step 3: Frontend Setup (New Terminal)
```bash
cd frontend
python -m http.server 3000
```

### Step 4: Access Application
- **Frontend**: http://localhost:3000
- **Admin Panel**: http://localhost:8000/admin
- **API**: http://localhost:8000/api

## 📋 Default Credentials

- **Admin Email**: admin@example.com
- **Admin Username**: admin
- **Admin Password**: (set during createsuperuser)

## ✅ Test the Application

1. **Register** → Go to register.html
2. **Browse Rooms** → View available rooms
3. **Book a Room** → Select dates and book
4. **Check Profile** → View your bookings
5. **Admin Panel** → Manage rooms and bookings

## 🎯 Key Pages

| Page | URL | Description |
|------|-----|-------------|
| Home | / | Welcome page |
| Register | /register.html | User registration |
| Login | /login.html | User login |
| Rooms | /rooms.html | Browse all rooms |
| Room Details | /room.html?id=1 | Room details & booking |
| Booking Confirmation | /booking.html | Booking confirmation |
| Profile | /profile.html | User profile & bookings |
| Admin | http://localhost:8000/admin | Admin panel |

## 🔗 Important Links

**Backend API Documentation**: See README.md for full API endpoints

**Key Endpoints**:
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login user
- `GET /api/rooms/` - Get all rooms
- `POST /api/bookings/` - Create booking
- `GET /api/bookings/my_bookings/` - Get user bookings

## ❓ Troubleshooting

**Backend not starting?**
- Check Python version: `python --version` (needs 3.8+)
- Run: `pip install -r requirements.txt`
- Run: `python manage.py migrate`

**CORS Error?**
- Make sure backend is on http://localhost:8000
- Frontend should be on http://localhost:3000

**Database error?**
- Delete `db.sqlite3` and run: `python manage.py migrate`

---

**Everything is ready! Start building! 🎉**
