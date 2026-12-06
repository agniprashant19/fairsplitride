# FairSplit Ride — REST API Documentation

Base URL: `http://localhost:5000/api`  
Protected endpoints require header: `Authorization: Bearer <JWT_TOKEN>`

## Health
- `GET /health` — Server and database health status.

## Authentication & Profile
- `POST /auth/register` — Register a `passenger` or `driver` (`name`, `email`, `password`, `phone`, `gender`, `role`, `vehicleInfo`).
- `POST /auth/login` — Authenticate with `email` and `password`, returns JWT + user.
- `GET /auth/demo-accounts` — List non-sensitive demo accounts for evaluation.
- `POST /auth/demo-login` — Sign in to a seeded `is_demo = 1` account by `email`.
- `GET /auth/profile` *(Auth)* — Get current user profile and received reviews.
- `PUT /auth/profile` *(Auth)* — Update name, phone, emergency contact, and `hidePhoneFromCopassenger`.

## Rides & Smart Matching
- `POST /rides` *(Passenger/Admin)* — Create ride request with pickup/destination coordinates, `genderPreference`, and `availableSeats`.
- `GET /rides/my` *(Auth)* — List current user's ride requests.
- `GET /rides/:id` *(Auth)* — Get single ride details and solo fare estimate.
- `PATCH /rides/:id/preference` *(Auth)* — Explicitly update gender preference (`F-F`, `F-M`, `ANY`, `SOLO`).
- `GET /rides/:id/matches` *(Auth)* — Run route compatibility + gender preference matching and return compatible matches, rejected reasons, and Individual Ride fallback.

## Bookings & Fare Calculation
- `POST /bookings/calculate-fare` *(Auth)* — Dynamically compute proportional fare split.
- `POST /bookings` *(Passenger/Admin)* — Confirm `shared` (with `matchedRideId`) or `individual` booking; re-validates compatibility server-side.
- `GET /bookings/my` *(Auth)* — Booking history for current user.
- `GET /bookings/:id` *(Auth)* — Detailed booking receipt (with privacy-masked partner phone).
- `PATCH /bookings/:id/simulate-progress` *(Auth)* — Advance simulated ride progress (`driver_accepted` → `arriving` → `in_progress` → `completed`).
- `PATCH /bookings/:id/cancel` *(Auth)* — Cancel a non-completed booking.

## Driver Module
- `GET /driver/requests` *(Driver/Admin)* — List assigned/open ride bookings.
- `PATCH /driver/bookings/:id/status` *(Driver/Admin)* — Update booking to `driver_accepted`, `arriving`, `in_progress`, `completed`, or `rejected`.

## Reviews & Safety
- `POST /reviews` *(Auth)* — Submit 1–5 star rating and feedback for a completed booking participant.
- `GET /reviews/booking/:bookingId` *(Auth)* — Get reviews for a booking.
- `GET /reviews/user/:userId` *(Auth)* — Get reviews received by a user.
- `POST /safety/report` *(Auth)* — Submit a safety/conduct report to Admin.
- `GET /safety/emergency-info` *(Auth)* — Get national helplines and personal emergency contact.

## Admin Console
- `GET /admin/overview` *(Admin)* — Platform stats, users, drivers, bookings, reviews, and safety reports.
- `PATCH /admin/users/:id/verify` *(Admin)* — Update user/driver `verificationStatus`.
- `PATCH /admin/reports/:id/status` *(Admin)* — Update report to `open`, `reviewed`, or `resolved`.
