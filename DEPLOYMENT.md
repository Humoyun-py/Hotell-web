# Hotel Booking System - Deployment Guide

## 🚀 Production Deployment

### Backend Deployment (Django)

#### Prerequisites
- Python 3.8+
- PostgreSQL (recommended for production)
- Nginx or Apache
- Gunicorn/uWSGI
- SSL certificate

#### Step 1: Prepare for Production
```bash
# Update settings.py
DEBUG = False
ALLOWED_HOSTS = ['yourdomain.com', 'www.yourdomain.com']

# Update CORS settings
CORS_ALLOWED_ORIGINS = [
    'https://yourdomain.com',
    'https://www.yourdomain.com',
]

# Use PostgreSQL
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'hotel_booking',
        'USER': 'your_db_user',
        'PASSWORD': 'your_db_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}

# Static files
STATIC_ROOT = '/path/to/static/'
MEDIA_ROOT = '/path/to/media/'

# Security settings
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_SECURITY_POLICY = {
    "default-src": ("'self'",),
}
```

#### Step 2: Setup Gunicorn
```bash
# Install gunicorn
pip install gunicorn

# Create systemd service file
sudo nano /etc/systemd/system/hotel-booking.service
```

```ini
[Unit]
Description=Hotel Booking System
After=network.target

[Service]
Type=notify
User=www-data
WorkingDirectory=/path/to/backend
ExecStart=/path/to/backend/venv/bin/gunicorn --workers 4 --bind 127.0.0.1:8000 config.wsgi
Restart=always

[Install]
WantedBy=multi-user.target
```

#### Step 3: Nginx Configuration
```nginx
upstream hotel_backend {
    server 127.0.0.1:8000;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL certificates
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    
    # Static and media files
    location /static/ {
        alias /path/to/static/;
    }
    
    location /media/ {
        alias /path/to/media/;
    }
    
    # API requests
    location / {
        proxy_pass http://hotel_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### Step 4: Database Migration (Production)
```bash
# Run migrations on production
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Collect static files
python manage.py collectstatic --noinput

# Create sample rooms
python manage.py shell
```

### Frontend Deployment

#### Option 1: Static Hosting (AWS S3, Netlify, Vercel)
```bash
# Upload files to S3 bucket
aws s3 sync . s3://your-bucket-name

# Update API URL in app.js
const API_URL = 'https://your-api-domain.com/api';
```

#### Option 2: Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    root /path/to/frontend;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

#### Option 3: Cloud Platforms

**Heroku:**
```bash
# Create Procfile
web: gunicorn config.wsgi
```

**DigitalOcean App Platform:**
```yaml
name: hotel-booking
services:
- name: backend
  github:
    repo: yourusername/hotel-booking
  http_port: 8000
  build_command: pip install -r requirements.txt && python manage.py migrate
  run_command: gunicorn config.wsgi
```

## 🔒 Security Checklist

- [ ] DEBUG = False in production
- [ ] SECRET_KEY is strong and unique
- [ ] ALLOWED_HOSTS configured correctly
- [ ] CORS origins restricted to frontend domain
- [ ] HTTPS enabled with SSL certificate
- [ ] Security headers configured (CSP, X-Frame-Options, etc.)
- [ ] Database password is strong
- [ ] Regular backups enabled
- [ ] Firewalls configured
- [ ] DDoS protection enabled (Cloudflare)
- [ ] Rate limiting configured
- [ ] SQL injection prevention (Django ORM handles this)
- [ ] XSS protection enabled
- [ ] CSRF tokens enabled

## 📊 Performance Optimization

### Backend
```python
# Database query optimization
from django.db.models import Prefetch, F

# Use select_related for foreign keys
Booking.objects.select_related('user', 'room')

# Use prefetch_related for reverse relations
User.objects.prefetch_related('bookings__room')

# Database indexing
class Booking(models.Model):
    class Meta:
        indexes = [
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['status', 'created_at']),
        ]
```

### Caching
```python
# Redis caching
CACHES = {
    'default': {
        'BACKEND': 'django_redis.cache.RedisCache',
        'LOCATION': 'redis://127.0.0.1:6379/1',
    }
}

# Cache room listings
from django.views.decorators.cache import cache_page

@cache_page(60 * 5)  # 5 minutes
def list_rooms(request):
    ...
```

### Frontend
```javascript
// Lazy load images
<img loading="lazy" src="room.jpg" alt="Room">

// Cache API responses
const cache = new Map();

async function getCachedRooms() {
    if (!cache.has('rooms')) {
        const response = await api.get('/rooms/');
        cache.set('rooms', response.data);
    }
    return cache.get('rooms');
}
```

## 📈 Monitoring & Logging

### Backend Logging
```python
# settings.py
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'file': {
            'level': 'INFO',
            'class': 'logging.FileHandler',
            'filename': '/var/log/django/hotel_booking.log',
        },
    },
    'root': {
        'handlers': ['file'],
        'level': 'INFO',
    },
}
```

### Monitoring Tools
- **APM**: New Relic, DataDog, Sentry
- **Logging**: ELK Stack, Splunk
- **Monitoring**: Prometheus, Grafana
- **Uptime**: StatusPage, UptimeRobot

## 🔄 Continuous Integration/Deployment

### GitHub Actions
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: |
          cd backend
          python manage.py test
  
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to server
        run: ./deploy.sh
```

## 🐛 Troubleshooting Production Issues

### Database Connection Issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Connection pooling
pip install psycopg2-pool
```

### Gunicorn Issues
```bash
# Check logs
journalctl -u hotel-booking.service -n 50

# Restart service
sudo systemctl restart hotel-booking
```

### Nginx Issues
```bash
# Test configuration
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx
```

### SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in certificate.crt -text -noout

# Renew with Let's Encrypt
sudo certbot renew
```

## 📋 Backup & Recovery

### Database Backup
```bash
# PostgreSQL backup
pg_dump hotel_booking > backup.sql

# Restore
psql hotel_booking < backup.sql

# Automated backup with cron
0 2 * * * pg_dump hotel_booking > /backups/hotel_$(date +\%Y\%m\%d).sql
```

### Full Server Backup
```bash
# Backup everything
tar -czf hotel_backup_$(date +%Y%m%d).tar.gz /path/to/app /var/lib/postgresql

# Upload to cloud storage
aws s3 cp hotel_backup_*.tar.gz s3://backup-bucket/
```

## 📞 Support & Resources

- Django Documentation: https://docs.djangoproject.com/
- Django REST Framework: https://www.django-rest-framework.org/
- Gunicorn: https://gunicorn.org/
- Nginx: https://nginx.org/
- PostgreSQL: https://www.postgresql.org/docs/

---

**Your application is ready for production! 🚀**
