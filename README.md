# MediSlot — Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set B)

## Tech Stack
- **Frontend:** React (Vite), React Router (`react-router-dom`)
- **Backend:** Express.js, Mongoose (MongoDB), `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

## Setup & Run Instructions

### Frontend (`/frontend`)
```bash
cd frontend
cp .env.example .env   # sets VITE_API_URL=http://localhost:5001
npm install
npm run dev
```

### Backend (`/backend`)
```bash
cd backend
cp .env.example .env   # configure MONGO_URI, JWT_SECRET, PORT
npm install
npm run seed           # seeds 4 doctors (1 unavailable) + sample doctor/patient users
npm start              # or: node server.js
```

### MongoDB Setup
1. Start local MongoDB (`mongod` / Homebrew `brew services start mongodb-community`) or use a MongoDB Atlas connection string in `backend/.env` as `MONGO_URI`.
2. Run `npm --prefix backend run seed` to populate the `doctors` collection (including an unavailable doctor `Dr. Rohan Shah`) and create the doctor (`doctor@medislot.in` / `Doctor@123`) and patient (`patient@medislot.in` / `Patient@123`) accounts.

---

## Task 2: Lazy Loading & Bundle-Size Measurement

`DoctorPanel` is loaded via `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={...}>` inside `frontend/src/App.jsx`.

| Build Variant | Main JS Bundle | DoctorPanel Chunk | Notes |
| --- | --- | --- | --- |
| Before `React.lazy` (eager import) | `dist/assets/index-B0y22OLR.js` (`274.13 kB`, gzip `86.22 kB`) | None (bundled into main chunk) | Single JS chunk (`32 modules`) |
| After `React.lazy` + `Suspense` | `dist/assets/index-CHS-Eb67.js` (`275.39 kB`, gzip `86.80 kB`) | `dist/assets/DoctorPanel-DYm9LTtl.js` (`0.76 kB`, gzip `0.44 kB`) | Separate async chunk (`rendering chunks (2)`) loaded only when `/doctor` is visited; ~1.26 kB increase in main chunk comes from Vite's dynamic module-preload runtime and `Suspense` |

---

## Task 3: Richardson Maturity Model Level

The MediSlot REST API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model.
It models distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) paired with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without embedding HATEOAS hypermedia links (Level 3) in responses.
