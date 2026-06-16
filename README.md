# SpendWise - Premium Expense Tracker

SpendWise is a full-stack, mobile-first Expense Tracker web application built using the MERN stack. It features a custom dark purple design system, monthly budget tracking, server-side paginated transaction logs, and interactive category-wise SVG donut reports.

---

## Tech Stack
* **Frontend**: React (Vite) + Tailwind CSS + React Router
* **Backend**: Node.js + Express
* **Database**: MongoDB (Mongoose)
* **Auth**: JSON Web Tokens (JWT) signed for 7 days + Phone Number identifier

---

## Folder Structure
```text
spendwise/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js            # Mongoose DB connection handler
│   │   ├── middleware/
│   │   │   ├── auth.js          # JWT Bearer Token validation middleware
│   │   │   └── rateLimiter.js   # API auth endpoint rate limiting
│   │   ├── models/
│   │   │   ├── User.js          # User schema (name, phone, passwordHash, budget)
│   │   │   └── Expense.js       # Expense schema (category, amount, note, date)
│   │   ├── routes/
│   │   │   ├── auth.js          # Auth router (/register, /login, /me)
│   │   │   ├── users.js         # Profile management (/me, /change-password)
│   │   │   └── expenses.js      # Expense CRUD & aggregated summary
│   │   └── server.js            # Main backend entry point
│   ├── .env                     # Configuration file for backend
│   └── package.json             # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BottomNav.jsx    # Glassmorphic bottom navigation menu
│   │   │   ├── ProtectedRoute.jsx# Navigation routing authorization guard
│   │   │   └── Toast.jsx        # Validation and status toast alert
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # React context for auth state coordination
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Dashboard showing recent items & budget progress
│   │   │   ├── AddExpense.jsx   # Interactive expense creation grid
│   │   │   ├── History.jsx      # Scroll-paginated list with edit/delete modals
│   │   │   ├── Reports.jsx      # Month-filtered custom SVG donut analytics
│   │   │   └── Profile.jsx      # Settings, details, password update, logout
│   │   ├── App.jsx              # Routing definitions
│   │   ├── index.css            # Tailwind directives, fonts, global styles
│   │   └── main.jsx             # React DOM renderer
│   ├── index.html               # Main index (loads Syne, DM Sans, Font Awesome)
│   ├── vite.config.js           # Vite dev server configuration (includes proxy)
│   ├── tailwind.config.js       # Custom design system tokens
│   └── package.json             # Frontend dependencies
└── README.md                    # Project setup guidelines
```

---

## Installation & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v16+ recommended)
* [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on port `27017`

### Step 1: Configure Backend Environment
Navigate to the `backend/` directory:
```bash
cd backend
```
Create a `.env` file (one has already been pre-configured for you) with the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/spendwise
JWT_SECRET=spendwise_jwt_secret_token_secure_key
FRONTEND_URL=http://localhost:5173
```

### Step 2: Install Backend Dependencies & Start Server
Inside the `backend/` directory:
```bash
npm install
npm start
```
The console will output:
```text
MongoDB Connected: 127.0.0.1
SpendWise server running on port 5000
CORS restricted to origin: http://localhost:5173
```

### Step 3: Install Frontend Dependencies & Start Dev Server
Navigate to the `frontend/` directory (open a new terminal/command prompt tab):
```bash
cd frontend
npm install
npm run dev
```
Vite will launch the hot-reloading development server on:
```text
  Local:   http://localhost:5173/
```

---

## Key Configurations & Features

### 1. Locked CORS Origin
The backend server implements strict CORS blocking. Only requests originating from the matching `FRONTEND_URL` specified in `.env` are permitted.

### 2. Authentication Rate Limiting
A rate limiter throttles API traffic on `/api/auth/login` and `/api/auth/register` to a maximum of 20 requests per 15 minutes per IP address.

### 3. Password Hashing & Token Lifetime
* User passwords are hashed using bcrypt with exactly **10 salt rounds**.
* Login and registration tokens are signed using JWT and expire exactly in **7 days** (`7d`).

### 4. Paginated Logs
The history log list is fed by a paginated API query (`GET /api/expenses?page=X&limit=20`) to prevent heavy full-table downloads.
