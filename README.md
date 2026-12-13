# EventPass — Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)**, a clean layered backend architecture (`routes → controllers → services → repositories`), JWT authentication, and role-based access control.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM, SQLite (file-based persistent database), JWT, bcryptjs, Zod
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Axios, React Router, Lucide Icons
- **Testing:** Vitest, Supertest, `@vitest/coverage-v8`

## Core Features & Business Rules

- **Authentication & RBAC:** User registration, login, hashed passwords, and JWT-protected routes separating `USER` and `ADMIN` permissions.
- **Unique Event Codes:** Enforces unique `eventCode` across both event creation and updates (rejects duplicates with `409 Conflict`).
- **Event Discovery & Search:** Lists upcoming events and supports multi-criteria filtering by event name, venue, category, date range, and price range.
- **Transactional Ticket Booking:** Validates whole-number ticket quantities ($\ge 1$ and $\le$ available seats), blocks bookings for past events, decrements `seatsAvailable` atomically, leaves seat counts unchanged on invalid requests, and locks `totalPrice` at booking time even if the ticket price changes later.
- **Owner-Only Cancellation:** Only the booking owner can cancel, and only before the event starts. Cancelling marks the booking `CANCELLED`, restores seats, and rejects duplicate cancellation attempts (`400 Bad Request`).
- **Admin Management Panel:** Create, edit, and delete events, plus increment seat availability (`POST /api/events/:id/add-seats`).

## API Endpoints

| Method   | Endpoint                    | Access            | Description                                            |
| :------- | :-------------------------- | :---------------- | :----------------------------------------------------- |
| `POST`   | `/api/auth/register`        | Public            | Register a new user (`USER` role by default)           |
| `POST`   | `/api/auth/login`           | Public            | Authenticate user and return JWT                       |
| `GET`    | `/api/events`               | Protected         | List all upcoming events                               |
| `GET`    | `/api/events/search`        | Protected         | Filter events by name, venue, category, date, or price |
| `POST`   | `/api/events`               | Admin             | Create a new event                                     |
| `PUT`    | `/api/events/:id`           | Admin             | Update event details                                   |
| `DELETE` | `/api/events/:id`           | Admin             | Delete an event                                        |
| `POST`   | `/api/events/:id/add-seats` | Admin             | Add seats to an existing event                         |
| `POST`   | `/api/events/:id/book`      | Protected         | Book tickets for an upcoming event                     |
| `GET`    | `/api/bookings/me`          | Protected         | View the logged-in user's bookings with event details  |
| `POST`   | `/api/bookings/:id/cancel`  | Protected (Owner) | Cancel a confirmed booking before the event starts     |

## Local Setup & Run Instructions

### Prerequisites

- Node.js v20+ and npm

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
```

Create `backend/.env.test` (used by the Vitest test suite):

```env
DATABASE_URL="file:./test.db"
JWT_SECRET="test-secret-key"
```

Run database migrations, seed sample data, and start the server:

```bash
npx prisma migrate dev
npx tsx prisma/seed.ts
npm run dev
```

- Backend API runs at `http://localhost:5000`
- **Seeded Admin Account:** `admin@eventpass.com` / `Admin@123`
- **Seeded User Account:** `user@eventpass.com` / `User@123`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the development server:

```bash
npm run dev
```

- Frontend runs at `http://localhost:5173`

## Test Report

Run the backend test suite and coverage report from `backend/`:

```bash
npm test
npm run test:coverage
```

### Summary (`vitest run --coverage`)

- **Test Files:** 3 passed (3 total)
  - `tests/auth.test.ts` — **9 passed** (registration, password hashing, login, JWT & admin guards)
  - `tests/events.test.ts` — **17 passed** (admin CRUD, unique `eventCode`, search filters, adding seats, role restrictions)
  - `tests/bookings.test.ts` — **13 passed** (booking validation, atomic seat updates, price lock, user isolation, pre-event single cancellation)
- **Total Tests:** **39 passed (39)**

| Metric     | Coverage   |
| :--------- | :--------- |
| Statements | **95.91%** |
| Branches   | **86.51%** |
| Functions  | **98.21%** |
| Lines      | **95.91%** |

## Screenshots

### Login & Registration

![Login Page](screenshots/01-login.png)

### Upcoming Events & Search Filters

![Events Dashboard](screenshots/02-events-dashboard.png)

### Ticket Booking Modal

![Booking Modal](screenshots/03-booking-modal.png)

### My Bookings & Cancellation

![My Bookings](screenshots/04-my-bookings.png)

### Admin Management Panel

![Admin Panel](screenshots/05-admin-panel.png)

## My AI Usage

### AI Tools Used

- **Gemini**

### How I Used AI

- **Architecture & TDD Planning:** Used Gemini to structure the Node.js/TypeScript + Express + Prisma (SQLite) + Vitest stack, design the layered backend folder structure, and break down requirements into Red-Green-Refactor milestones.
- **Test & Backend Debugging:** Used AI to draft initial Supertest/Vitest test cases and debug test infrastructure issues, including a `beforeAll` database setup hook timeout and route alignment across booking endpoints.
- **Frontend Scaffolding & Polish:** Used AI to build the React + TypeScript + Tailwind CSS pages (`LoginPage`, `RegisterPage`, `EventsPage`, `BookingModal`, `MyBookingsPage`, and `AdminPage`), resolve TypeScript `erasableSyntaxOnly` and JSX configuration errors, update Tailwind v4 gradient syntax (`bg-linear-to-r`), and replace gradient card headers with event cover images.

### Reflection

Using AI significantly sped up boilerplate setup, test scaffolding, and UI styling, letting me stay focused on business rules and end-to-end verification under a tight deadline. However, AI-generated code still required hands-on verification—for instance, during browser testing I caught a `404` error on booking cancellation in Chrome DevTools because the frontend was calling `/api/bookings/:id` instead of the tested backend endpoint `POST /api/bookings/:id/cancel`. Running the full 39-test Vitest suite, checking TypeScript builds, and testing both `USER` and `ADMIN` flows manually ensured every requirement worked reliably before submission.
