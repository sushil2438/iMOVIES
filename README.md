# iMovies – Movie Ticket Booking Made Simple

## 1. Project Introduction
**iMovies** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) Movie Ticket Booking Web Application inspired by BookMyShow, PVR Cinemas, and Netflix. It enables customers to browse movies, inspect showtimes across theaters, select seats in real time with temporary seat locking, pay via Razorpay test mode or a clearly labelled Simulated Payment Mode, and manage bookings and reviews—while giving administrators a dedicated console to manage movies, theaters, screens, shows, bookings, users, and reviews.

---

## 2. Project Features

### User Module
- **Authentication & Security:** Registration, login, logout, password hashing with `bcryptjs`, JWT stored in HTTP-only cookies, and protected user/admin routes.
- **Home & Movie Catalog:** Featured hero carousel, Now Showing, Trending, Upcoming sections, search bar, and multi-criteria filtering (Genre, Language, Rating, Status).
- **Movie Details & Reviews:** Cast, director, duration, trailer link, favorite bookmarking, date-wise theater & showtime selection with live seat counts, and customer star ratings/reviews.
- **Real-Time Seat Selection:** Interactive seat grid with **Regular**, **Premium**, and **Recliner** categories, color legend, Socket.io live updates, and atomic 10-minute seat locking to prevent double booking.
- **Checkout & Payment:** Razorpay Test Mode integration (when credentials are configured) with HMAC-SHA256 signature verification, plus a clearly labelled Simulated Payment Mode fallback.
- **Booking & Profile Management:** Unique Booking ID (`IMV-YYYYMMDD-XXXXXX`), E-Ticket confirmation view, Upcoming vs. History tabs, booking cancellation with seat release, profile updates, password changes, and favorite movies list.

### Admin Module
- **Dashboard Overview:** Total Users, Total Movies, Total Bookings, Total Revenue, and Recent Bookings table.
- **Movie Management:** Add, edit, and delete movies with full metadata and featured/trending flags.
- **Theater & Screen Management:** Manage cinema locations, facilities, and multi-screen row/column layouts.
- **Show Management:** Assign movies to theater screens, set dates, times, formats, and category pricing; edit show schedules/pricing; automatically generates `Seat` documents per show.
- **Booking Management:** Search and filter all bookings and perform administrative cancellations/refunds.
- **User Management:** View registered users, inspect per-user booking history, and activate/suspend accounts.
- **Reviews Moderation:** View all reviews and approve, hide, or delete inappropriate feedback.

---

## 3. Technology Stack
- **Frontend:** React 18, Vite, JavaScript, Bootstrap 5, CSS3, React Router DOM, Axios, React Icons, Socket.io Client
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `helmet`, `express-rate-limit`, `express-validator`, `razorpay`, `socket.io`
- **Database:** MongoDB (Local or MongoDB Atlas)

---

## 4. Project Architecture
The backend follows the **Model–View–Controller (MVC)** pattern:
- **Models (`server/models/`):** Mongoose schemas with validation, references, and compound indexes (`User`, `Movie`, `Theater`, `Show`, `Seat`, `Booking`, `Payment`, `Review`, `Favorite`).
- **Controllers (`server/controllers/`):** Business logic, atomic seat locking (`runWithOptionalTransaction`), Razorpay/simulated payment verification, and rating aggregation.
- **Routes (`server/routes/`):** REST API definitions coupled with `express-validator` input checks and authentication/authorization middleware.
- **Client (`client/src/`):** React SPA using Context API (`AuthContext`), Axios service modules, and Bootstrap 5 + custom dark theme styling.

---

## 5. Folder Structure
```text
iMOVIES/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── index.js
│   └── package.json
├── .gitignore
├── package.json
├── render.yaml
└── README.md
```

---

## 6. Installation Instructions

From the root directory (`iMOVIES/`):
```bash
npm run install:all
```
Or install individually:
```bash
cd server
npm install

cd ../client
npm install
```

---

## 7. Environment Configuration

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and configure values:
```env
PORT=8000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/imovies
JWT_SECRET=your_strong_random_jwt_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional Razorpay Test Credentials (leave blank to use Simulated Payment Mode)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Seed Admin Account
SEED_ADMIN_EMAIL=admin@imovies.com
SEED_ADMIN_PASSWORD=Admin@1234
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=/api
VITE_SOCKET_URL=
```

---

## 8. Database Configuration
- **Local MongoDB:** Ensure `mongod` is running on `mongodb://127.0.0.1:27017`.
- **MongoDB Atlas:** Replace `MONGO_URI` in `server/.env` with your Atlas connection string (`mongodb+srv://<user>:<password>@cluster.mongodb.net/imovies`). Atlas replica sets automatically enable multi-document transactions via `runWithOptionalTransaction`; standalone local MongoDB automatically falls back to atomic conditional updates.

Seed sample movies, theaters, shows, seats, and initial user/admin accounts:
```bash
npm run seed
```

---

## 9. Frontend Execution
```bash
cd client
npm run dev
```
The frontend runs at `http://localhost:5173`.

---

## 10. Backend Execution
```bash
cd server
npm run dev
```
The backend API server runs at `http://localhost:8000`.
Or run both together from the root directory:
```bash
npm run dev
```

---

## 11. API Documentation

### Authentication
- `POST /api/auth/register` – Register a new user
- `POST /api/auth/login` – Login and set HTTP-only JWT cookie
- `POST /api/auth/logout` – Clear auth cookie
- `GET /api/auth/me` – Get active authenticated user

### Movies
- `GET /api/movies` – List movies (supports `search`, `genre`, `language`, `minRating`, `status`)
- `GET /api/movies/:id` – Get movie details
- `POST /api/movies` – Create movie *(Admin)*
- `PUT /api/movies/:id` – Update movie *(Admin)*
- `DELETE /api/movies/:id` – Delete movie *(Admin)*

### Theaters
- `GET /api/theaters` – List theaters
- `GET /api/theaters/:id` – Get theater details
- `POST /api/theaters` – Create theater *(Admin)*
- `PUT /api/theaters/:id` – Update theater *(Admin)*
- `DELETE /api/theaters/:id` – Delete theater *(Admin)*

### Shows
- `GET /api/shows` – List shows with live available seat counts
- `GET /api/shows/:id` – Get show details & seat layout
- `POST /api/shows` – Create show & generate seats *(Admin)*
- `PUT /api/shows/:id` – Update show *(Admin)*
- `DELETE /api/shows/:id` – Delete show *(Admin)*

### Bookings & Payments
- `POST /api/bookings` – Lock seats (10 min) & create pending booking *(Auth)*
- `GET /api/bookings/my-bookings` – Get logged-in user's bookings *(Auth)*
- `GET /api/bookings/:id` – Get single booking details *(Auth)*
- `PUT /api/bookings/:id/cancel` – Cancel booking & release seats *(Auth)*
- `POST /api/payments/create-order` – Create Razorpay or Simulated order *(Auth)*
- `POST /api/payments/verify` – Verify payment signature/outcome & confirm seats *(Auth)*

### Users & Reviews
- `GET /api/users/profile` / `PUT /api/users/profile` – View/update profile *(Auth)*
- `PUT /api/users/change-password` – Change password *(Auth)*
- `GET /api/users/favorites` / `POST /api/users/favorites/:movieId` – Manage favorites *(Auth)*
- `GET /api/reviews/:movieId` – Get approved reviews for a movie
- `POST /api/reviews` – Submit or update review *(Auth)*
- `DELETE /api/reviews/:id` – Delete review *(Owner/Admin)*

### Admin
- `GET /api/admin/dashboard` – Overview counts, revenue, recent bookings *(Admin)*
- `GET /api/admin/bookings` – View/filter all bookings *(Admin)*
- `GET /api/admin/users` – View users & stats *(Admin)*
- `PUT /api/admin/users/:id/toggle-status` – Suspend/activate user *(Admin)*
- `GET /api/admin/users/:id/bookings` – View specific user's bookings *(Admin)*
- `GET /api/admin/reviews` – List all reviews *(Admin)*
- `PUT /api/admin/reviews/:id/moderate` – Toggle review visibility *(Admin)*

---

## 12. Admin Account Setup
Running `npm run seed` creates the initial Admin account using `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` from `server/.env`:
- **Default Admin Email:** `admin@imovies.com`
- **Default Admin Password:** `Admin@1234`
- **Demo Customer Email:** `demo@imovies.com` / **Password:** `User@1234`

Change these credentials before deploying to production.

---

## 13. Deployment Instructions
1. **MongoDB Atlas:** Provision a cluster, allow Render access in Network Access, and copy the connection string into `MONGO_URI`.
2. **Backend (Render Web Service — `render.yaml` included):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/api/health`
   - Environment Variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed Vercel URL), and optional `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
3. **Frontend (Vercel — `client/vercel.json` included):**
   - Root Directory: `client`
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variables: `VITE_API_URL=https://your-render-service.onrender.com/api` and `VITE_SOCKET_URL=https://your-render-service.onrender.com`.
