# FairSplit Ride — Smart Ride Sharing & Dynamic Fare Splitting System

> **"Your Ride, Your Route, Your Fair Fare."**  
> **Founder:** Prashant Agnihotri • **Phone:** 7489445294 • **Email:** prashantagnihotri1904@gmail.com

FairSplit Ride is a full-stack smart ride-sharing web application built for commuters who travel along similar corridors and want to share a single vehicle while paying a fare strictly proportional to their individual travel distance. It includes explicit **Female-to-Female (F-F)** and **Female-to-Male (F-M)** consent-based gender matching, an **Individual Ride** fallback, an interactive **Leaflet + OpenStreetMap** map interface, a **Driver Demo Module**, and an **Admin Monitoring Console**.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide Icons, Leaflet + OpenStreetMap
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database:** Built-in SQLite (`node:sqlite` in Node.js v26) stored at `server/data/fairsplit.db`
  - *Environment Note:* Local MongoDB (`mongod`) is not installed on this machine, so SQLite (`node:sqlite`) was chosen as a zero-setup, real persistent relational database so the app works immediately out of the box.

---

## Folder Structure

```text
prashant/
├── client/                  # React + Vite + Tailwind frontend (15 pages)
├── server/                  # Express.js REST API + SQLite models & algorithms
│   ├── data/fairsplit.db    # Auto-initialized & seeded SQLite database
│   └── src/
│       ├── config/db.js
│       ├── middleware/auth.js
│       ├── models/
│       ├── routes/
│       └── utils/
│           ├── routeMatcher.js
│           └── fareCalculator.js
└── docs/                    # College submission documentation
    ├── ARCHITECTURE.md
    ├── FEATURES.md
    ├── API_DOCUMENTATION.md
    ├── SCREENSHOTS_CHECKLIST.md
    └── VIVA_QA.md
```

---

## Installation & Running Locally

### 1. Install Dependencies
```powershell
cd server
npm install
cd ../client
npm install
```

### 2. Configure Environment (`server/.env`)
`server/.env` is already configured for local development (copied from `server/.env.example`):
```env
PORT=5000
JWT_SECRET=fairsplit_dev_local_secret_change_in_production_2026
CLIENT_URL=http://localhost:5173
DB_PATH=./data/fairsplit.db
BASE_RATE_PER_KM=10
```

### 3. Run Backend & Frontend (2 terminals)
Terminal 1 (Backend API on `http://localhost:5000`):
```powershell
cd server
npm run dev
```

Terminal 2 (Frontend UI on `http://localhost:5173`):
```powershell
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Demo Accounts (Seeded Automatically)

On the **Login** page, click any **Demo Account** button to sign in immediately without typing credentials:
- **Ananya Sharma (Demo)** — Female Passenger (`ananya@fairsplit.demo`)
- **Priya Verma (Demo)** — Female Passenger with pending `F-F` ride (`priya@fairsplit.demo`)
- **Riya Patel (Demo)** — Female Passenger with pending `F-M` ride (`riya@fairsplit.demo`)
- **Aarav Mehta (Demo)** — Male Passenger with pending `ANY` ride (`aarav@fairsplit.demo`)
- **Vikram Rathore (Demo Driver)** — Driver (`driver@fairsplit.demo`)
- **FairSplit Admin (Demo)** — Admin (`admin@fairsplit.demo`)

---

## Core Fare Splitting Formula

$$\text{Individual Fare} = \left(\frac{\text{Individual Distance}}{\text{Total Passenger Distance}}\right) \times \text{Total Ride Fare}$$

*Example:* Passenger A travels **12 km**, Passenger B travels **8 km** (Total Passenger Distance = **20 km**), Total Ride Fare = **₹200**:
- Passenger A = `(12 / 20) × 200 = ₹120`
- Passenger B = `(8 / 20) × 200 = ₹80`

> **Academic Transparency Notes:**
> - Route matching uses Haversine road-factor estimation (`1.25x`), vector direction cosine, and detour thresholds (labeled **Simulated Route Matching**).
> - Ride tracking uses staged progress simulation (labeled **Simulated Ride Progress**, not fake GPS).
> - Fare pricing uses a `₹10/km` demonstration model, extensible with base fares, waiting charges, and surge rules.
