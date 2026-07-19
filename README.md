# Salon & Spa Booking System

A full-stack **Salon & Spa Booking System** built with Django REST API backend and a luxury dark-themed HTML/CSS/JavaScript frontend.

---

## Quick Start

### 1. Start the Django Backend

```bash
cd Backend
python manage.py runserver 8000
```

Server runs at: **http://127.0.0.1:8000**

### 2. Open the Frontend

Open `Frontend/index.html` in your browser (use Live Server extension in VS Code for best experience).

---

## Project Structure

```
SalonSpaBookingSystem/
│
├── Backend/
│   ├── manage.py
│   ├── db.sqlite3                  ← SQLite database
│   ├── salon_project/
│   │   ├── settings.py
│   │   └── urls.py
│   └── salon_app/
│       ├── models.py               ← 5 database models
│       ├── views.py                ← 20 CRUD API views
│       ├── urls.py                 ← URL routing
│       └── management/commands/
│           └── seed_data.py        ← Sample data seeder
│
└── Frontend/
    ├── index.html                  ← Home page
    ├── login.html                  ← Login page
    ├── register.html               ← Registration page
    ├── services.html               ← Services listing + search/filter
    ├── stylists.html               ← Stylists + availability calendar
    ├── booking.html                ← Multi-step appointment booking
    ├── payment.html                ← Payment page
    ├── customer_dashboard.html     ← Customer dashboard
    ├── admin_dashboard.html        ← Admin dashboard (full CRUD)
    ├── style.css                   ← Global luxury design system
    └── script.js                   ← Fetch API integration + logic
```

---

## API Endpoints (20 Total)

| Module | Method | Endpoint |
|--------|--------|----------|
| **Customer** | POST | `/customers/add/` |
| | GET | `/customers/` |
| | PUT | `/customers/update/<id>/` |
| | DELETE | `/customers/delete/<id>/` |
| | POST | `/customers/login/` *(bonus)* |
| **Service** | POST | `/services/add/` |
| | GET | `/services/` |
| | PUT | `/services/update/<id>/` |
| | DELETE | `/services/delete/<id>/` |
| **Stylist** | POST | `/stylists/add/` |
| | GET | `/stylists/` |
| | PUT | `/stylists/update/<id>/` |
| | DELETE | `/stylists/delete/<id>/` |
| **Appointment** | POST | `/appointments/add/` |
| | GET | `/appointments/` |
| | PUT | `/appointments/update/<id>/` |
| | DELETE | `/appointments/delete/<id>/` |
| **Payment** | POST | `/payments/add/` |
| | GET | `/payments/` |
| | PUT | `/payments/update/<id>/` |
| | DELETE | `/payments/delete/<id>/` |

---

## Postman Testing — Sample Requests

### Register Customer (POST)
```
POST http://127.0.0.1:8000/customers/add/
Content-Type: application/json

{
  "full_name": "Rahul Sharma",
  "email": "rahul@gmail.com",
  "phone": "9876543210",
  "gender": "Male",
  "password": "rahul123"
}
```

### Login (POST)
```
POST http://127.0.0.1:8000/customers/login/
Content-Type: application/json

{
  "email": "rahul@gmail.com",
  "password": "rahul123"
}
```

### Book Appointment (POST)
```
POST http://127.0.0.1:8000/appointments/add/
Content-Type: application/json

{
  "customer_name": "Rahul Sharma",
  "stylist_name": "Priya Sharma",
  "service_name": "Hair Spa",
  "appointment_date": "2026-08-20",
  "appointment_time": "11:30",
  "total_amount": 1200,
  "appointment_status": "Booked"
}
```

### Make Payment (POST)
```
POST http://127.0.0.1:8000/payments/add/
Content-Type: application/json

{
  "customer_name": "Rahul Sharma",
  "appointment_id": 1,
  "amount": 1200,
  "payment_method": "UPI",
  "payment_status": "Paid",
  "payment_date": "2026-08-20"
}
```

---

## Admin Access

Open `Frontend/admin_dashboard.html`  
**Password:** `admin123`

---

## Sample Test Credentials

**Customer Login:**  
Email: `rahul@gmail.com`  
Password: `rahul123`

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, JavaScript ES6 |
| API Integration | Fetch API |
| Backend | Django (Function-Based Views) |
| Database | SQLite |
| CORS | django-cors-headers |
| Design Fonts | Playfair Display + Inter (Google Fonts) |

---

## Bonus Features

- ✅ **Service Search & Category Filter** — Real-time search + 8 category chips
- ✅ **Stylist Availability Calendar** — Interactive monthly calendar on stylists page
- ✅ **Responsive Mobile Design** — Hamburger menu, single-column layouts on mobile
- ✅ **Customer Reviews & Ratings** — Star rating UI in customer dashboard

---

## Database Schema

All 5 models are in `Backend/salon_app/models.py`:
- **Customer** — customer_id, full_name, email, phone, gender, password
- **Service** — service_id, service_name, category, duration, price, description
- **Stylist** — stylist_id, stylist_name, specialization, experience, phone, availability
- **Appointment** — appointment_id, customer_name, stylist_name, service_name, appointment_date, appointment_time, total_amount, appointment_status
- **Payment** — payment_id, customer_name, appointment_id, amount, payment_method, payment_status, payment_date
