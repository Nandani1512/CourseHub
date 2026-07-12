# CourseHub — Online Course Platform

A full-stack online learning platform built with React, Express, MongoDB, JWT Authentication, and Razorpay integration.

## Tech Stack

- **Frontend:** React (Vite), React Router v6, Axios, React Icons, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB (Mongoose)
- **Auth:** JWT (JSON Web Tokens), bcryptjs
- **Payments:** Razorpay (Test Mode)
- **Email:** Nodemailer (SMTP)

## Features

- ✅ User Registration & Login with JWT
- ✅ Email Verification & Password Reset
- ✅ Browse, Search & Filter Courses
- ✅ Razorpay Payment Integration (Test Mode)
- ✅ User Dashboard with Enrolled Courses
- ✅ Video-based Learning System
- ✅ Progress Tracking (Mark Lessons Complete)
- ✅ Admin Panel — CRUD Courses, Modules, Lessons
- ✅ Admin Dashboard — Stats & User Management
- ✅ Email Notifications (Registration & Enrollment)
- ✅ Responsive, Premium Dark UI with Glassmorphism

## Setup

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)
- Razorpay Test Account

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env` with your credentials:

```env
MONGODB_URI=mongodb://localhost:27017/online_course_platform
JWT_SECRET=your_secret_key
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
ADMIN_SECRET=your_admin_secret_key
```

### 3. Run

```bash
# Terminal 1: Start Backend
cd server
npm run dev

# Terminal 2: Start Frontend
cd client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

### 4. Create Admin Account

Register at `/register`, select "Admin / Instructor" role, and enter the `ADMIN_SECRET` from your `.env` file.

## Project Structure

```
Online_Course_Platform/
├── server/           # Express Backend
│   ├── src/
│   │   ├── config/       # DB & Razorpay config
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/    # Auth & Admin guards
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API routes
│   │   ├── utils/        # Email helper
│   │   └── server.js     # Entry point
│   └── .env
│
├── client/           # React Frontend
│   ├── src/
│   │   ├── api/          # Axios instance
│   │   ├── components/   # Reusable UI components
│   │   ├── context/      # Auth context
│   │   ├── pages/        # Page components
│   │   │   └── admin/    # Admin pages
│   │   └── App.jsx       # Router & layout
│   └── index.html
│
└── README.md
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user
- `GET /api/auth/verify/:token` — Verify email
- `POST /api/auth/forgot-password` — Send reset email
- `PUT /api/auth/reset-password/:token` — Reset password

### Courses
- `GET /api/courses` — List courses (public, with search/filter)
- `GET /api/courses/:id` — Course details
- `POST /api/courses` — Create course (admin)
- `PUT /api/courses/:id` — Update course (admin)
- `DELETE /api/courses/:id` — Delete course (admin)

### Enrollment
- `POST /api/enroll/create-order` — Create Razorpay order
- `POST /api/enroll/verify-payment` — Verify & enroll
- `GET /api/enroll/my-enrollments` — User's enrollments
- `GET /api/enroll/check/:courseId` — Check enrollment

### Progress
- `GET /api/progress/:courseId` — Get course progress
- `POST /api/progress/complete` — Mark lesson complete
- `POST /api/progress/incomplete` — Mark lesson incomplete

### Admin
- `GET /api/admin/stats` — Dashboard stats
- `GET /api/admin/users` — All users
- `GET /api/admin/enrollments` — All enrollments
