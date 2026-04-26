# Hotel Booking System - Complete Application

A full-featured hotel booking web application built with Django REST Framework backend and Vanilla JavaScript frontend.

## 🌟 Features

### User Features
- ✅ User Registration with email, phone, and password
- ✅ Secure JWT Authentication
- ✅ Browse all available rooms with filters
- ✅ View detailed room information
- ✅ Book rooms with date selection
- ✅ View booking history
- ✅ Cancel bookings
- ✅ User profile management
- ✅ Real-time price calculation

### Admin Features
- ✅ Add, edit, delete rooms
- ✅ Manage amenities for rooms
- ✅ View all bookings
- ✅ Approve/cancel bookings
- ✅ Manage user accounts
- ✅ Hotel statistics and analytics

## 🛠 Tech Stack

### Backend
- **Framework**: Django 4.2.11
- **REST API**: Django REST Framework 3.14.0
- **Authentication**: SimpleJWT 5.3.2
- **Database**: SQLite (development), PostgreSQL (production-ready)
- **CORS**: django-cors-headers

### Frontend
- **HTML5**
- **CSS3** (Responsive Design)
- **JavaScript (Vanilla)** - No frameworks
- **Axios CDN** - For API calls
- **Bootstrap-like styling**

### Authentication & Security
- JWT (JSON Web Tokens) with refresh tokens
- CORS enabled
- Custom user model
- Password hashing
- Permission-based access control

## 📁 Project Structure

```
Hotel Booking System/
├── backend/
│   ├── config/           # Django configuration
│   │   ├── settings.py   # Project settings
│   │   ├── urls.py       # URL routing
│   │   ├── wsgi.py       # WSGI configuration
│   │   └── asgi.py       # ASGI configuration
│   ├── hotel/            # Main app
│   │   ├── models.py     # Database models
│   │   ├── serializers.py # DRF serializers
│   │   ├── views.py      # API views
│   │   ├── urls.py       # App URLs
│   │   ├── permissions.py # Custom permissions
│   │   ├── admin.py      # Admin configuration
│   │   └── apps.py       # App configuration
│   ├── manage.py         # Django management script
│   ├── requirements.txt  # Python dependencies
│   └── db.sqlite3        # SQLite database
├── frontend/
│   ├── index.html        # Home page
│   ├── register.html     # User registration
│   ├── login.html        # User login
│   ├── rooms.html        # Browse rooms
│   ├── room.html         # Room details & booking
│   ├── booking.html      # Booking confirmation
│   ├── profile.html      # User profile & history
│   ├── css/
│   │   └── style.css     # Main stylesheet
│   └── js/
│       ├── app.js        # Global app configuration
│       ├── auth.js       # Authentication logic
│       ├── rooms.js      # Rooms page logic
│       └── booking.js    # Booking page logic
└── README.md             # This file
```

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.8+
- pip (Python package manager)
- Modern web browser
- Terminal/Command prompt

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment** (optional but recommended)
   ```bash
   # On Windows
   python -m venv venv
   venv\Scripts\activate
   
   # On macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create superuser (admin)**
   ```bash
   python manage.py createsuperuser
   ```
   Follow the prompts to create an admin account.

6. **Create sample rooms (optional)**
   ```bash
   python manage.py shell
   ```
   Then paste the following code:
   ```python
   from hotel.models import Room
   
   rooms_data = [
       {'room_number': '101', 'room_type': 'single', 'capacity': 1, 'price_per_night': 50, 'description': 'Cozy single room', 'amenities': ['WiFi', 'AC', 'TV']},
       {'room_number': '102', 'room_type': 'double', 'capacity': 2, 'price_per_night': 80, 'description': 'Comfortable double room', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar']},
       {'room_number': '103', 'room_type': 'suite', 'capacity': 4, 'price_per_night': 150, 'description': 'Luxury suite with living area', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar', 'Spa']},
       {'room_number': '104', 'room_type': 'deluxe', 'capacity': 2, 'price_per_night': 120, 'description': 'Premium deluxe room', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony']},
   ]
   
   for room_data in rooms_data:
       Room.objects.create(**room_data)
   
   print("Sample rooms created successfully!")
   exit()
   ```

7. **Run development server**
   ```bash
   python manage.py runserver
   ```
   Server runs at: `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Start a local web server** (choose one):
   
   **Option 1: Using Python (Python 3.x)**
   ```bash
   python -m http.server 3000
   ```
   
   **Option 2: Using Python 2.x**
   ```bash
   python -m SimpleHTTPServer 3000
   ```
   
   **Option 3: Using Node.js (if installed)**
   ```bash
   npx http-server -p 3000
   ```
   
   **Option 4: Using Live Server in VS Code**
   - Install "Live Server" extension
   - Right-click `index.html` and select "Open with Live Server"

3. **Access the application**
   Open your browser and go to: `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register/
{
    "email": "user@example.com",
    "username": "john_doe",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "1234567890",
    "password": "securepass123",
    "password2": "securepass123"
}
```

#### Login
```
POST /api/auth/login/
{
    "username": "john_doe",
    "password": "securepass123"
}
```

#### Logout
```
POST /api/auth/logout/
Authorization: Bearer <access_token>
```

#### Refresh Token
```
POST /api/auth/token/refresh/
{
    "refresh": "<refresh_token>"
}
```

### Room Endpoints

#### Get All Rooms
```
GET /api/rooms/
Response: List of rooms with pagination
```

#### Get Room Details
```
GET /api/rooms/<id>/
Response: Single room object
```

#### Get Available Rooms (by dates)
```
GET /api/rooms/available_rooms/?check_in=2024-12-20&check_out=2024-12-25
```

#### Create Room (Admin only)
```
POST /api/rooms/
Authorization: Bearer <access_token>
{
    "room_number": "105",
    "room_type": "single",
    "capacity": 1,
    "price_per_night": 50,
    "description": "Room description",
    "amenities": ["WiFi", "AC"]
}
```

#### Update Room (Admin only)
```
PUT /api/rooms/<id>/
Authorization: Bearer <access_token>
```

#### Delete Room (Admin only)
```
DELETE /api/rooms/<id>/
Authorization: Bearer <access_token>
```

### Booking Endpoints

#### Create Booking
```
POST /api/bookings/
Authorization: Bearer <access_token>
{
    "room": 1,
    "check_in": "2024-12-20",
    "check_out": "2024-12-25",
    "number_of_guests": 2,
    "special_requests": "Late checkout requested"
}
```

#### Get User's Bookings
```
GET /api/bookings/my_bookings/
Authorization: Bearer <access_token>
```

#### Get All Bookings (Admin only)
```
GET /api/bookings/
Authorization: Bearer <access_token>
```

#### Cancel Booking
```
POST /api/bookings/<id>/cancel/
Authorization: Bearer <access_token>
```

#### Approve Booking (Admin only)
```
POST /api/bookings/<id>/approve/
Authorization: Bearer <access_token>
```

#### Get User Profile
```
GET /api/profile/
Authorization: Bearer <access_token>
```

#### Update User Profile
```
PUT /api/profile/
Authorization: Bearer <access_token>
{
    "first_name": "John",
    "last_name": "Doe",
    "phone": "1234567890"
}
```

## 🗄 Database Models

### CustomUser
- Custom user model with additional fields
- Fields: email, username, first_name, last_name, phone, is_admin

### Room
- Represents a hotel room
- Fields: room_number, room_type, capacity, price_per_night, description, amenities, image, is_available

### Booking
- Represents a room booking/reservation
- Fields: user, room, check_in, check_out, status, total_price, number_of_guests, special_requests
- Prevents double booking with database constraints

## 🔐 Authentication Flow

1. User registers or logs in
2. System returns JWT access and refresh tokens
3. Access token stored in localStorage
4. Token sent with each API request in Authorization header
5. On token expiration, refresh token used to get new access token
6. Automatic logout and redirect to login if refresh fails

## 🎨 Frontend Features

### Responsive Design
- Works on desktop, tablet, and mobile
- Flexible grid layouts
- Mobile-first approach

### Form Validation
- Client-side validation
- Real-time error messages
- Server-side validation

### User Experience
- Loading states
- Confirmation messages
- Error handling
- Toast notifications
- Smooth transitions

## 🔧 Configuration

### Environment Variables (Backend)
Create a `.env` file in the backend folder:
```
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
```

### CORS Configuration
The API is configured to accept requests from:
- `http://localhost:3000`
- `http://127.0.0.1:3000`
- `http://localhost:8000`
- `http://127.0.0.1:8000`

Edit `CORS_ALLOWED_ORIGINS` in `backend/config/settings.py` for production.

## 📝 Usage Examples

### Register a New User
1. Navigate to http://localhost:3000/register.html
2. Fill in the form with email, username, name, phone, and password
3. Click "Register"
4. You'll be automatically logged in and redirected to your profile

### Browse and Book a Room
1. Go to "Rooms" page
2. Apply filters (room type, capacity)
3. Click on a room to view details
4. Select check-in and check-out dates
5. Enter number of guests and special requests
6. Click "Book Now"
7. Booking confirmation will be displayed

### Manage Bookings
1. Go to your profile
2. View all your bookings
3. Filter by status (pending, confirmed, cancelled)
4. Cancel pending bookings
5. View booking details

### Admin Panel
1. Go to http://localhost:8000/admin/
2. Login with superuser credentials
3. Manage rooms, users, and bookings
4. Approve or cancel pending bookings

## 🐛 Troubleshooting

### CORS Error
- Make sure backend server is running on `http://localhost:8000`
- Check `CORS_ALLOWED_ORIGINS` in settings.py

### Database Error
- Run migrations: `python manage.py migrate`
- Check database file exists

### Page Not Found (Frontend)
- Make sure frontend server is running on `http://localhost:3000`
- Check that HTML files are in the correct location

### Login Not Working
- Verify backend server is running
- Check credentials are correct
- Clear localStorage and refresh page

### API Returns 401 Unauthorized
- Token may have expired
- Try logging out and logging back in
- Clear localStorage: `localStorage.clear()`

## 📦 Production Deployment

### Backend (Django)
1. Set `DEBUG=False` in settings.py
2. Update `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`
3. Use PostgreSQL instead of SQLite
4. Deploy using gunicorn/uWSGI + nginx
5. Use environment variables for secrets

### Frontend
1. Serve from web server (nginx, Apache)
2. Update API_URL to production backend
3. Enable HTTPS
4. Add CSP headers

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Author

Built as a complete hotel booking system demonstration.

## 📞 Support

For issues or questions, refer to the API documentation or review the code comments.

---

**Happy Booking! 🏨**
# Hotell-web
# Hotell-web
