# FairSplit Ride — Implemented Features

## 15 Complete Frontend Pages
1. **Landing Page (`/`)**: Brand identity (F+R monogram), hero heading *"Your Ride, Your Route, Your Fair Fare."*, live formula card, How It Works, Benefits, Safety Features, and Footer.
2. **Sign Up Page (`/signup`)**: Passenger or Driver registration with gender, emergency contact, and bcrypt password hashing.
3. **Login Page (`/login`)**: JWT authentication + 1-click Demo Accounts for instant evaluation.
4. **Passenger Dashboard (`/passenger/dashboard`)**: Verification status, trust rating, savings summary, recent rides, emergency contact editor, and phone privacy toggle.
5. **Book a Ride Page (`/book`)**: Indore landmark presets + interactive click-to-pin Leaflet OpenStreetMap + live distance/duration/fare preview.
6. **Find Ride Partner Page (`/find-partner/:rideId`)**: Compatible partner cards with compatibility score, route overlay map, accept/reject actions, rejected-candidates transparency log, and *"No compatible ride partner found"* Individual Ride fallback.
7. **Gender Preference Selection (`/gender-preference`)**: Detailed policy & quick launch for `F-F`, `F-M`, `ANY`, and `SOLO`.
8. **Fare Splitting Page (`/fare-split` & `/fare-split/:rideId`)**: Live booking split confirmation + interactive formula simulator preloaded with `12 km / 8 km / ₹200`.
9. **Booking Confirmation Page (`/booking-confirmation/:bookingId`)**: Confirmed receipt with driver details, privacy-masked co-passenger details, and savings.
10. **Ride Tracking Page (`/ride-tracking/:bookingId`)**: Clearly labeled simulated progress stages, simulated vehicle map marker, emergency helplines (`112`, `1091`), personal emergency contact, and Report User form.
11. **Rating & Review Page (`/rate/:bookingId`)**: Post-ride 1–5 star ratings and written feedback for driver, co-passenger, or passenger.
12. **Booking History Page (`/history`)**: Filterable list of all, shared, individual, and completed bookings.
13. **Driver Dashboard (`/driver/dashboard`)**: Demo module for accepting/rejecting ride requests, advancing ride stages, completing rides, and rating passengers.
14. **Admin Dashboard (`/admin/dashboard`)**: System KPIs, shared vs. individual ride counts, total passenger savings, user verification controls, review monitor, and safety report resolution.
15. **About Us Page (`/about`)**: Project mission, mathematical models, safety principles, and architecture overview.
