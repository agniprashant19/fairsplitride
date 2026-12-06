# FairSplit Ride — System Architecture

## 1. High-Level Architecture

FairSplit Ride follows a **3-tier Client–Server–Database** architecture:

```text
[React + Vite + Leaflet UI (Port 5173)]
        │  HTTPS / REST JSON + JWT Bearer Token
        ▼
[Express.js REST API Server (Port 5000)]
   ├── Auth & RBAC Middleware (JWT + Role Checks)
   ├── Route Compatibility Engine (routeMatcher.js)
   ├── Dynamic Fare Splitter (fareCalculator.js)
   └── Data Access Models (User, Ride, Booking, Review, Report)
        │  SQL Queries (node:sqlite)
        ▼
[SQLite Persistent Database (server/data/fairsplit.db)]
```

## 2. Database Schema (5 Normalized Tables)

1. **`users`**: Stores passengers, drivers, and admins with bcrypt-hashed passwords, gender (`female`, `male`, `other`), role (`passenger`, `driver`, `admin`), verification status, average rating, emergency contact, privacy flag (`hide_phone_from_copassenger`), and vehicle info.
2. **`rides`**: Stores pickup/destination coordinates, simulated road distance (km), duration, gender preference (`F-F`, `F-M`, `ANY`, `SOLO`), ride type (`shared` or `individual`), seats, and status.
3. **`bookings`**: Links primary ride, optional matched partner ride, assigned driver, distance breakdown, total/individual/partner fare, solo estimated fare, savings, route compatibility score, booking status, and simulated progress percentage.
4. **`reviews`**: 1–5 star ratings and written feedback tied to a completed `booking_id`, automatically recalculating `users.rating_avg`.
5. **`reports`**: Trust & Safety incident reports submitted during or after rides, reviewable by Admin.

## 3. Route Compatibility & Gender Safety Pipeline

When a passenger searches for partners (`GET /api/rides/:id/matches`):
1. **Seat Check**: Candidate ride must have `available_seats >= 1` and `ride_status = 'searching'`.
2. **Mutual Gender Check**:
   - `F-F` matches **only** female passengers whose preference allows female co-passengers.
   - `F-M` matches female passengers who explicitly opted into sharing with male/female passengers.
   - Female `F-F` selections are **never** automatically downgraded.
3. **Direction Cosine Check**: Computes angle cosine between route vectors $\vec{A}$ and $\vec{B}$. Opposite-direction rides (cosine `< 0.45`) are rejected even if they share the exact same pickup point.
4. **Corridor & Detour Check**: Evaluates pickup gap/corridor distance (`<= 4.5 km`), minimum pickup/drop sequence distance, and ensures extra detour is within limits (`<= 5.5 km` and `<= 35%`).
5. **Proportional Fare Calculation**: Splits the shared vehicle fare by `(Individual Distance / Total Passenger Distance) × Total Fare`.
