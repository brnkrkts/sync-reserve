# SyncReserve — Real-Time Appointment Booking System

SyncReserve is a full-stack appointment scheduling application built with **Nuxt 3**, **TypeScript**, and **MongoDB**, focused on real-time data integrity and concurrency control.

---

## Features

- **Race Condition Prevention:** Uses MongoDB atomic operations (`findOneAndUpdate` with `$setOnInsert`) to enforce a strict first-come, first-served rule at the database level, making double-bookings impossible under concurrent traffic.
- **Real-Time Slot Management:** Powered by Socket.io — slots transition instantly between Available, Under Review, and Booked states across all connected clients.
- **Auto-Cleanup on Disconnect:** If a user closes their tab or loses connection while previewing a slot, the Socket.io `disconnect` handler automatically releases the temporary lock.
- **Payload Validation:** Zod enforces strict schema validation at all API boundaries, including async MX record checks to verify email domains during registration.
- **Authentication:** Session-based auth via Nuxt Auth Utils with Bcrypt password hashing.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Nuxt 3 (Vue 3 + Nitro) |
| Language | TypeScript |
| Database | MongoDB + Mongoose |
| Real-Time | Socket.io |
| Validation | Zod |
| Auth | Nuxt Auth Utils + Bcrypt |
| Styling | Tailwind CSS |

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local instance or Atlas cluster)

### Installation
```bash
# Clone the repository
git clone https://github.com/brnkrkts/sync-reserve.git
cd sync-reserve

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
```

Open `.env` and fill in your values:
```env
PORT=5173
NUXT_MONGO_URI=mongodb://localhost:27017/sync-reserve
NUXT_SESSION_PASSWORD=your_32_character_secret_here
```

### Running the App
```bash
npm run dev
```

Navigate to `http://localhost:5173`.

---

## Notes

- The Nitro engine serves both frontend and backend from a single process, eliminating the need to manage separate repositories or dev servers.
- All API boundaries are strictly typed end-to-end, reducing runtime errors and improving maintainability.