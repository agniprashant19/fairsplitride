const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');

let dbInstance = null;

function getDbPath() {
  if (process.env.VERCEL) {
    return '/tmp/fairsplit.db';
  }
  const configured = process.env.DB_PATH || './data/fairsplit.db';
  return path.resolve(__dirname, '..', '..', configured);
}

function getDb() {
  if (dbInstance) return dbInstance;

  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  dbInstance = new DatabaseSync(dbPath);
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  initializeSchema(dbInstance);
  seedDemoData(dbInstance);
  return dbInstance;
}

function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT NOT NULL,
      gender TEXT NOT NULL CHECK(gender IN ('female', 'male', 'other')),
      role TEXT NOT NULL CHECK(role IN ('passenger', 'driver', 'admin')),
      rating_avg REAL DEFAULT 5.0,
      rating_count INTEGER DEFAULT 0,
      verification_status TEXT DEFAULT 'verified' CHECK(verification_status IN ('verified', 'pending', 'unverified')),
      emergency_contact_name TEXT DEFAULT '',
      emergency_contact_phone TEXT DEFAULT '',
      hide_phone_from_copassenger INTEGER DEFAULT 1,
      vehicle_info TEXT DEFAULT '',
      is_demo INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      passenger_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      pickup_name TEXT NOT NULL,
      pickup_lat REAL NOT NULL,
      pickup_lng REAL NOT NULL,
      destination_name TEXT NOT NULL,
      destination_lat REAL NOT NULL,
      destination_lng REAL NOT NULL,
      distance_km REAL NOT NULL,
      estimated_duration_min INTEGER NOT NULL,
      gender_preference TEXT NOT NULL CHECK(gender_preference IN ('F-F', 'F-M', 'ANY', 'SOLO')),
      ride_type TEXT NOT NULL DEFAULT 'shared' CHECK(ride_type IN ('shared', 'individual')),
      available_seats INTEGER NOT NULL DEFAULT 1,
      ride_status TEXT NOT NULL DEFAULT 'searching' CHECK(ride_status IN ('searching', 'matched', 'confirmed', 'driver_assigned', 'in_progress', 'completed', 'cancelled')),
      is_demo INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      primary_ride_id INTEGER NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
      passenger_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      driver_id INTEGER REFERENCES users(id),
      matched_ride_id INTEGER REFERENCES rides(id),
      matched_passenger_id INTEGER REFERENCES users(id),
      ride_mode TEXT NOT NULL CHECK(ride_mode IN ('shared', 'individual')),
      individual_distance_km REAL NOT NULL,
      partner_distance_km REAL DEFAULT 0,
      total_shared_distance_km REAL NOT NULL,
      total_fare REAL NOT NULL,
      individual_fare REAL NOT NULL,
      partner_fare REAL DEFAULT 0,
      solo_estimated_fare REAL NOT NULL,
      savings_amount REAL NOT NULL DEFAULT 0,
      route_compatibility_score INTEGER DEFAULT 0,
      detour_km REAL DEFAULT 0,
      booking_status TEXT NOT NULL DEFAULT 'confirmed' CHECK(booking_status IN ('confirmed', 'driver_accepted', 'arriving', 'in_progress', 'completed', 'rejected', 'cancelled')),
      progress_pct INTEGER DEFAULT 0,
      is_demo INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      reviewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reviewed_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      feedback TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(booking_id, reviewer_id, reviewed_user_id)
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reported_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      booking_id INTEGER REFERENCES bookings(id),
      reason TEXT NOT NULL,
      details TEXT DEFAULT '',
      status TEXT DEFAULT 'open' CHECK(status IN ('open', 'reviewed', 'resolved')),
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

function seedDemoData(db) {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existing.count > 0) return;

  const demoPasswordHash = bcrypt.hashSync('Password@123', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (
      name, email, password_hash, phone, gender, role,
      rating_avg, rating_count, verification_status,
      emergency_contact_name, emergency_contact_phone,
      hide_phone_from_copassenger, vehicle_info, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const uAnanya = insertUser.run(
    'Ananya Sharma (Demo)', 'ananya@fairsplit.demo', demoPasswordHash, '+91 98260 11001',
    'female', 'passenger', 4.9, 12, 'verified', 'Sunita Sharma', '+91 98260 99001', 1, ''
  ).lastInsertRowid;

  const uPriya = insertUser.run(
    'Priya Verma (Demo)', 'priya@fairsplit.demo', demoPasswordHash, '+91 98260 11002',
    'female', 'passenger', 4.8, 9, 'verified', 'Rajesh Verma', '+91 98260 99002', 1, ''
  ).lastInsertRowid;

  const uRiya = insertUser.run(
    'Riya Patel (Demo)', 'riya@fairsplit.demo', demoPasswordHash, '+91 98260 11003',
    'female', 'passenger', 4.7, 7, 'verified', 'Meena Patel', '+91 98260 99003', 1, ''
  ).lastInsertRowid;

  const uAarav = insertUser.run(
    'Aarav Mehta (Demo)', 'aarav@fairsplit.demo', demoPasswordHash, '+91 98260 11004',
    'male', 'passenger', 4.6, 8, 'verified', 'Sanjay Mehta', '+91 98260 99004', 1, ''
  ).lastInsertRowid;

  const uKabir = insertUser.run(
    'Kabir Joshi (Demo)', 'kabir@fairsplit.demo', demoPasswordHash, '+91 98260 11005',
    'male', 'passenger', 4.5, 5, 'pending', 'Nitin Joshi', '+91 98260 99005', 1, ''
  ).lastInsertRowid;

  const uDriverVikram = insertUser.run(
    'Vikram Rathore (Demo Driver)', 'driver@fairsplit.demo', demoPasswordHash, '+91 98260 22001',
    'male', 'driver', 4.8, 24, 'verified', 'Helpdesk Indore', '+91 98260 00100', 0,
    'MP 09 TA 4182 • Maruti Suzuki Dzire (White)'
  ).lastInsertRowid;

  const uDriverNeha = insertUser.run(
    'Neha Kulkarni (Demo Driver)', 'neha.driver@fairsplit.demo', demoPasswordHash, '+91 98260 22002',
    'female', 'driver', 4.9, 18, 'verified', 'Helpdesk Indore', '+91 98260 00100', 0,
    'MP 09 CB 7721 • Hyundai Aura (Yellow/Black)'
  ).lastInsertRowid;

  insertUser.run(
    'FairSplit Admin (Demo)', 'admin@fairsplit.demo', demoPasswordHash, '+91 98260 00001',
    'other', 'admin', 5.0, 1, 'verified', 'Operations Desk', '+91 98260 00000', 1, ''
  );

  // Seed pending 'searching' rides in Indore so Find Partner has rich realistic matches immediately
  const insertRide = db.prepare(`
    INSERT INTO rides (
      passenger_id, pickup_name, pickup_lat, pickup_lng,
      destination_name, destination_lat, destination_lng,
      distance_km, estimated_duration_min, gender_preference,
      ride_type, available_seats, ride_status, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  // 1. Priya: Indore Railway Station -> Vijay Nagar (F-F)
  insertRide.run(
    uPriya,
    'Indore Railway Station', 22.7177, 75.8693,
    'Vijay Nagar Square', 22.7533, 75.8937,
    5.85, 14, 'F-F', 'shared', 2, 'searching'
  );

  // 2. Riya: Bhawarkua Square -> Vijay Nagar Square (F-M)
  insertRide.run(
    uRiya,
    'Bhawarkua Square', 22.6926, 75.8676,
    'Vijay Nagar Square', 22.7533, 75.8937,
    9.08, 21, 'F-M', 'shared', 2, 'searching'
  );

  // 3. Aarav: Palasia Square -> Vijay Nagar Square (ANY)
  insertRide.run(
    uAarav,
    'Palasia Square', 22.7244, 75.8839,
    'Vijay Nagar Square', 22.7533, 75.8937,
    4.20, 10, 'ANY', 'shared', 2, 'searching'
  );

  // 4. Kabir: Vijay Nagar Square -> Rajwada (OPPOSITE direction - tests direction rejection!)
  insertRide.run(
    uKabir,
    'Vijay Nagar Square', 22.7533, 75.8937,
    'Rajwada Palace', 22.7185, 75.8548,
    6.95, 16, 'ANY', 'shared', 1, 'searching'
  );

  // Historical completed shared ride for History, Ratings, and Admin Stats
  const rHistA = insertRide.run(
    uAnanya,
    'Bhawarkua Square', 22.6926, 75.8676,
    'Vijay Nagar Square', 22.7533, 75.8937,
    12.0, 28, 'F-F', 'shared', 1, 'completed'
  ).lastInsertRowid;

  const rHistB = insertRide.run(
    uPriya,
    'Palasia Square', 22.7244, 75.8839,
    'Vijay Nagar Square', 22.7533, 75.8937,
    8.0, 18, 'F-F', 'shared', 1, 'completed'
  ).lastInsertRowid;

  // Pending confirmed ride for Driver Dashboard demonstration
  const rActiveSolo = insertRide.run(
    uAarav,
    'Rajwada Palace', 22.7185, 75.8548,
    'LIG Square', 22.7351, 75.8895,
    4.95, 12, 'SOLO', 'individual', 0, 'confirmed'
  ).lastInsertRowid;

  const insertBooking = db.prepare(`
    INSERT INTO bookings (
      primary_ride_id, passenger_id, driver_id, matched_ride_id, matched_passenger_id,
      ride_mode, individual_distance_km, partner_distance_km, total_shared_distance_km,
      total_fare, individual_fare, partner_fare, solo_estimated_fare, savings_amount,
      route_compatibility_score, detour_km, booking_status, progress_pct, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const completedBookingId = insertBooking.run(
    rHistA, uAnanya, uDriverNeha, rHistB, uPriya,
    'shared', 12.0, 8.0, 13.5,
    135, 81, 54, 120, 39,
    94, 1.5, 'completed', 100
  ).lastInsertRowid;

  insertBooking.run(
    rActiveSolo, uAarav, uDriverVikram, null, null,
    'individual', 4.95, 0, 4.95,
    49.5, 49.5, 0, 49.5, 0,
    0, 0, 'confirmed', 0
  );

  // Seed initial reviews on the completed booking
  const insertReview = db.prepare(`
    INSERT INTO reviews (booking_id, reviewer_id, reviewed_user_id, rating, feedback)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertReview.run(completedBookingId, uAnanya, uDriverNeha, 5, 'Very polite driver, safe route via AB Road.');
  insertReview.run(completedBookingId, uAnanya, uPriya, 5, 'Punctual co-passenger, smooth shared ride!');
  insertReview.run(completedBookingId, uDriverNeha, uAnanya, 5, 'Respectful passenger, ready at pickup.');
}

module.exports = { getDb };
