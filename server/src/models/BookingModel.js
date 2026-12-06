const { getDb } = require('../config/db');

const BOOKING_SELECT = `
  SELECT b.*,
         r1.pickup_name, r1.pickup_lat, r1.pickup_lng,
         r1.destination_name, r1.destination_lat, r1.destination_lng,
         r1.gender_preference, r1.estimated_duration_min,
         r2.pickup_name AS partner_pickup_name, r2.pickup_lat AS partner_pickup_lat, r2.pickup_lng AS partner_pickup_lng,
         r2.destination_name AS partner_destination_name, r2.destination_lat AS partner_destination_lat, r2.destination_lng AS partner_destination_lng,
         p1.name AS passenger_name, p1.gender AS passenger_gender, p1.rating_avg AS passenger_rating_avg,
         p1.verification_status AS passenger_verification,
         p2.name AS partner_name, p2.gender AS partner_gender, p2.rating_avg AS partner_rating_avg,
         p2.verification_status AS partner_verification, p2.hide_phone_from_copassenger AS partner_hide_phone,
         p2.phone AS partner_phone,
         d.name AS driver_name, d.phone AS driver_phone, d.rating_avg AS driver_rating_avg,
         d.verification_status AS driver_verification, d.vehicle_info AS driver_vehicle
  FROM bookings b
  JOIN rides r1 ON b.primary_ride_id = r1.id
  JOIN users p1 ON b.passenger_id = p1.id
  LEFT JOIN rides r2 ON b.matched_ride_id = r2.id
  LEFT JOIN users p2 ON b.matched_passenger_id = p2.id
  LEFT JOIN users d ON b.driver_id = d.id
`;

const BookingModel = {
  create(data) {
    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO bookings (
          primary_ride_id, passenger_id, driver_id, matched_ride_id, matched_passenger_id,
          ride_mode, individual_distance_km, partner_distance_km, total_shared_distance_km,
          total_fare, individual_fare, partner_fare, solo_estimated_fare, savings_amount,
          route_compatibility_score, detour_km, booking_status, progress_pct, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', 0, 0)
      `)
      .run(
        Number(data.primaryRideId),
        Number(data.passengerId),
        data.driverId ? Number(data.driverId) : null,
        data.matchedRideId ? Number(data.matchedRideId) : null,
        data.matchedPassengerId ? Number(data.matchedPassengerId) : null,
        data.rideMode,
        Number(data.individualDistanceKm),
        Number(data.partnerDistanceKm || 0),
        Number(data.totalSharedDistanceKm),
        Number(data.totalFare),
        Number(data.individualFare),
        Number(data.partnerFare || 0),
        Number(data.soloEstimatedFare),
        Number(data.savingsAmount || 0),
        Number(data.routeCompatibilityScore || 0),
        Number(data.detourKm || 0)
      );
    return this.findById(res.lastInsertRowid);
  },

  findById(id) {
    const db = getDb();
    return db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(Number(id));
  },

  findForPassenger(userId) {
    const db = getDb();
    return db
      .prepare(`${BOOKING_SELECT} WHERE b.passenger_id = ? OR b.matched_passenger_id = ? ORDER BY b.created_at DESC, b.id DESC`)
      .all(Number(userId), Number(userId));
  },

  findForDriver(driverId) {
    const db = getDb();
    return db
      .prepare(`${BOOKING_SELECT} WHERE b.driver_id = ? OR (b.driver_id IS NULL AND b.booking_status = 'confirmed') ORDER BY b.created_at DESC, b.id DESC`)
      .all(Number(driverId));
  },

  listAll() {
    const db = getDb();
    return db.prepare(`${BOOKING_SELECT} ORDER BY b.created_at DESC, b.id DESC`).all();
  },

  updateStatus(bookingId, status, progressPct, driverId = null) {
    const db = getDb();
    if (driverId) {
      db.prepare(`
        UPDATE bookings
        SET booking_status = ?, progress_pct = ?, driver_id = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(status, Number(progressPct), Number(driverId), Number(bookingId));
    } else {
      db.prepare(`
        UPDATE bookings
        SET booking_status = ?, progress_pct = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(status, Number(progressPct), Number(bookingId));
    }
    return this.findById(bookingId);
  },
};

module.exports = BookingModel;
