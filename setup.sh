#!/bin/bash

# Hotel Booking System - Setup Script
# This script sets up the entire project

echo "🏨 Hotel Booking System - Setup"
echo "================================"

# Backend Setup
echo ""
echo "📦 Setting up Backend..."
cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
else
    echo "Using existing virtual environment..."
    source venv/bin/activate
fi

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Run migrations
echo "Running migrations..."
python manage.py makemigrations
python manage.py migrate

# Create superuser
echo ""
echo "Create your admin account:"
python manage.py createsuperuser

# Create sample rooms
echo ""
echo "Creating sample rooms..."
python manage.py shell << EOF
from hotel.models import Room

rooms_data = [
    {'room_number': '101', 'room_type': 'single', 'capacity': 1, 'price_per_night': 50, 'description': 'Cozy single room', 'amenities': ['WiFi', 'AC', 'TV']},
    {'room_number': '102', 'room_type': 'double', 'capacity': 2, 'price_per_night': 80, 'description': 'Comfortable double room', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar']},
    {'room_number': '103', 'room_type': 'suite', 'capacity': 4, 'price_per_night': 150, 'description': 'Luxury suite with living area', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar', 'Spa']},
    {'room_number': '104', 'room_type': 'deluxe', 'capacity': 2, 'price_per_night': 120, 'description': 'Premium deluxe room', 'amenities': ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony']},
]

for room_data in rooms_data:
    Room.objects.create(**room_data)

print("✅ Sample rooms created!")
exit()
EOF

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Start Backend Server:"
echo "   python manage.py runserver"
echo ""
echo "2. Start Frontend Server (in another terminal):"
echo "   cd frontend"
echo "   python -m http.server 3000"
echo ""
echo "3. Open your browser:"
echo "   - Frontend: http://localhost:3000"
echo "   - Admin: http://localhost:8000/admin"
echo ""
echo "🎉 Ready to go!"
