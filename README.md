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

---

## Task 5: Caching, Event-Driven Background Work & Scaling Analysis

### (b) `GET /api/v1/doctors` Response-Time Evidence (`node-cache`, TTL = 60s)

| Request Run | `X-Cache: MISS` (MongoDB) | `X-Cache: HIT` (`node-cache`) |
| --- | --- | --- |
| Run 1 | 23.24 ms (server: 22.14 ms) | 0.87 ms (server: 0.31 ms) |
| Run 2 | 2.16 ms (server: 1.63 ms) | 0.70 ms (server: 0.21 ms) |
| Run 3 | 1.38 ms (server: 0.95 ms) | 0.66 ms (server: 0.19 ms) |
| **Average** | **8.93 ms** (server: **8.24 ms**) | **0.74 ms** (server: **0.24 ms**) |

Cache `HIT` responses are roughly **12× faster** end-to-end (and ~34× faster inside the Express handler) because serving serialized doctor records directly from in-memory RAM avoids MongoDB query execution, network/socket round-trips, and BSON deserialization.

*(Note: When running Postman against your local machine, you can also replace or confirm these values with your Postman timing screenshots in the PDF report.)*

### (c) Non-Blocking Event-Driven Reminder Verification
`POST /api/v1/appointments` emits `appointment-booked` on the shared `AppointmentEvents` `EventEmitter` instance (`backend/events/appointmentEvents.js`) handled by `backend/listeners/reminderListener.js`:
- `[REMINDER] start` fires immediately without blocking the HTTP response.
- `requestLogger` logs `POST /api/v1/appointments 201 17.13 ms`.
- `[REMINDER] done` is logged ~2 seconds later after the simulated SMS delay completes.

### (d) Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (invalidating `'doctors:all'` on Instance A leaves stale data on Instances B and C), the in-process `EventEmitter` loses pending reminders if an instance restarts or crashes before the 2-second job finishes, and the read-then-write slot-clash check suffers a TOCTOU race condition allowing two simultaneous bookings on different instances to pass `findOne` and double-book the same slot. To preserve **stateless service design**—where any instance can serve any request identically without holding local state—replace `node-cache` with a shared **Redis** cache, replace the in-process `EventEmitter` with a durable message broker/queue (**BullMQ on Redis** or **RabbitMQ/SQS**), and enforce slot uniqueness atomically in MongoDB using a **partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`).
