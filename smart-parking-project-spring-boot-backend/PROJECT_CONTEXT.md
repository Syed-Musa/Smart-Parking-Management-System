# Smart Parking System - Project Context

## Project Overview

Final Year Project — Smart Parking System.

Backend: Spring Boot, Spring Security, JWT, Role-Based Authorization, MySQL, REST APIs.
Frontend: React + Vite, production-quality, modern smart city dashboard.

---

# User Roles

## ADMIN
- Create/manage parking slots
- Create bookings manually
- Validate exits (manual cash payment confirmation)
- View analytics dashboard
- Monitor occupied/free slots
- Generate QR tickets without payment gate

## USER
- Register / Login
- Save vehicles
- Initiate parking → pay online → receive QR ticket
- View my tickets (with QR codes)
- View parking history

---

# Authentication Flow

Backend uses JWT.

POST /auth/login
Request:  { "email": "user@gmail.com", "password": "123456" }
Response: { "token": "JWT_TOKEN", "message": "Login successful" }

Frontend:
- Save token in localStorage
- Attach via Axios interceptor: Authorization: Bearer <token>
- Protected routes
- Role-based navigation (ADMIN → /admin/*, USER → /user/*)

---

# Backend APIs

## AUTH
POST /auth/register
POST /auth/login

## VEHICLE
POST /vehicle/saveVehicle           → USER or ADMIN
GET  /vehicle/myVehicles            → USER or ADMIN

## PARKING SLOT
POST /parkingslot/register          → ADMIN only
GET  /parkingslot/all               → ADMIN only

## BOOKING
POST /booking/book                  → ADMIN only
PUT  /booking/exit                  → ADMIN only

## TICKET — USER FLOW (payment required)
POST /api/tickets/initiate-payment  → USER only
     Request:  { "vehicleNumber": "UP70EX7808" }
     Response: { "orderId", "amount", "currency", "keyId", "ticketId" }

POST /api/tickets/verify-payment    → USER only
     Request:  { "ticketId", "razorpayOrderId", "razorpayPaymentId", "razorpaySignature" }
     Response: ParkingTicketDTO with QR code (Base64 PNG)

## TICKET — ADMIN FLOW (no payment gate)
POST /api/tickets/entry             → ADMIN only
     Request:  { "vehicleNumber": "MH12AB1234" }
     Response: ParkingTicketDTO with QR code immediately

POST /api/tickets/exit/{ticketId}   → ADMIN only
POST /api/tickets/{ticketId}/confirm-payment → ADMIN only (cash collected)
GET  /api/tickets                   → ADMIN only

## DASHBOARD
GET /api/admin/dashboard            → ADMIN only
    Response: { occupiedSlots, freeSlots, totalBookings, revenue, weeklyTraffic[] }

---

# Payment Flow (USER only)

Razorpay integration. Test mode during development.

Step 1 — User clicks "Book & Pay"
  → POST /api/tickets/initiate-payment
  → Backend creates Razorpay order, saves ticket with status=PENDING
  → Returns { orderId, amount, keyId, ticketId }

Step 2 — Frontend opens Razorpay popup
  → new window.Razorpay({ key, order_id, amount, handler })
  → User pays via UPI / card / netbanking

Step 3 — Razorpay returns payment proof to handler
  → { razorpay_payment_id, razorpay_order_id, razorpay_signature }

Step 4 — Frontend sends proof to backend
  → POST /api/tickets/verify-payment
  → Backend verifies HMAC-SHA256 signature

Step 5 — On success
  → Backend marks ticket PAID, generates QR (ZXing, Base64 PNG)
  → Returns ParkingTicketDTO
  → Frontend displays QR on screen

Step 6 — On failure
  → Backend returns 400
  → Frontend shows toast: "Payment verification failed"

Load in index.html:
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>

---

# Frontend Tech Stack

- React + Vite
- Tailwind CSS
- shadcn/ui
- React Router v6
- Axios
- Context API
- react-qr-code (display QR on user side)
- html5-qrcode (scanner on admin Ticket Scanner page)
- recharts (analytics charts)
- react-hot-toast (notifications)
- razorpay checkout.js (loaded via CDN in index.html)

---

# UI Requirements

- Responsive (mobile + desktop)
- Dark mode default, light mode toggle
- Dashboard stat cards
- Recharts line/bar charts
- Sidebar navigation (role-aware)
- Loading skeletons
- Toast notifications (success / error / info)
- Glassmorphism cards
- QR code display (user tickets)
- QR scanner (admin ticket scanner)
- Payment status badge (PENDING / PAID / FAILED)
- Razorpay popup trigger button

---

# Pages Required

## Public
- Landing Page         /
- Login Page           /login
- Register Page        /register

## Admin Pages         /admin/*
- Dashboard            /admin/dashboard
- Parking Slots        /admin/slots
- Booking Management   /admin/bookings
- Ticket Scanner       /admin/scanner
- Analytics            /admin/analytics

## User Pages          /user/*
- My Vehicles          /user/vehicles
- My Tickets           /user/tickets   ← shows QR + payment status
- Parking History      /user/history
- Book & Pay           /user/book      ← Razorpay flow lives here

---

# Ticket Status States (USER tickets)

PENDING  → payment initiated, no QR yet   → yellow badge
PAID     → payment verified, QR issued    → green badge + show QR
FAILED   → payment failed                 → red badge + retry button

---

# Design Requirements

Feel: Enterprise dashboard / Smart city SaaS / Premium product

Use:
- Stat cards with icons
- Color-coded status badges
- Recharts for occupancy and revenue trends
- Sidebar with active state highlighting
- Smooth page transitions
- Skeleton loaders while API loads
- Empty states with helpful messages

Avoid:
- Plain Bootstrap tables
- Hardcoded colors
- Inline styles
- Inconsistent spacing

---

# Coding Rules

- Reusable components (Button, Card, Badge, Modal, Spinner)
- Clean folder structure (see below)
- Axios instance with JWT interceptor in src/api/axiosInstance.js
- Environment variables via .env (VITE_API_BASE_URL, VITE_RAZORPAY_KEY_ID)
- Protected routes with role check (ProtectedRoute.jsx)
- Role-based rendering (AdminLayout, UserLayout)
- Loading + error states on every API call
- Form validation (react-hook-form or manual)
- Never hardcode API URLs or Razorpay keys

---

# Folder Structure

src/
├── api/
│   ├── axiosInstance.js        ← Axios + JWT interceptor
│   ├── authAPI.js
│   ├── ticketAPI.js            ← initiate-payment, verify-payment
│   ├── vehicleAPI.js
│   ├── bookingAPI.js
│   ├── slotAPI.js
│   └── dashboardAPI.js
├── components/
│   ├── ui/                     ← Button, Card, Badge, Spinner, Modal
│   ├── PaymentButton.jsx       ← Razorpay trigger component
│   ├── QRDisplay.jsx           ← shows Base64 QR image
│   ├── QRScanner.jsx           ← admin scanner (html5-qrcode)
│   └── TicketCard.jsx          ← ticket with status badge + QR
├── context/
│   └── AuthContext.jsx         ← user, token, role, login(), logout()
├── layouts/
│   ├── AdminLayout.jsx
│   └── UserLayout.jsx
├── pages/
│   ├── public/
│   │   ├── Landing.jsx
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── admin/
│   │   ├── Dashboard.jsx
│   │   ├── Slots.jsx
│   │   ├── Bookings.jsx
│   │   ├── Scanner.jsx
│   │   └── Analytics.jsx
│   └── user/
│       ├── Vehicles.jsx
│       ├── Tickets.jsx
│       └── History.jsx
├── routes/
│   ├── AppRouter.jsx
│   └── ProtectedRoute.jsx
├── hooks/
│   ├── useAuth.js
│   └── useRazorpay.js          ← handles popup open + handler logic
├── utils/
│   └── formatCurrency.js       ← paise → ₹ display
└── services/
    └── paymentService.js       ← orchestrates initiate → verify flow

---

# Environment Variables (.env)

VITE_API_BASE_URL=http://localhost:8080
VITE_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXXXX

---

# Expected Quality

Final year engineering project — portfolio-worthy, production-ready.
Every page must be fully functional, connected to real backend APIs,
with proper loading states, error handling, and role-based access.