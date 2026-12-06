const { getDb } = require('../config/db');

const RideModel = {
  create({
    passengerId,
    pickupName,
    pickupLat,
    pickupLng,
    destinationName,
    destinationLat,
    destinationLng,
    distanceKm,
    estimatedDurationMin,
    genderPreference,
    rideType = 'shared',
    availableSeats = 1,
  }) {
    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO rides (
          passenger_id, pickup_name, pickup_lat, pickup_lng,
          destination_name, destination_lat, destination_lng,
          distance_km, estimated_duration_min, gender_preference,
          ride_type, available_seats, ride_status, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'searching', 0)
      `)
      .run(
        Number(passengerId),
        pickupName.trim(),
        Number(pickupLat),
        Number(pickupLng),
        destinationName.trim(),
        Number(destinationLat),
        Number(destinationLng),
        Number(distanceKm),
        Number(estimatedDurationMin),
        genderPreference,
        rideType,
        Number(availableSeats)
      );
    return this.findById(res.lastInsertRowid);
  },

  findById(id) {
    const db = getDb();
    return db
      .prepare(`
        SELECT r.*, u.name AS passenger_name, u.gender AS passenger_gender,
               u.rating_avg AS passenger_rating_avg, u.rating_count AS passenger_rating_count,
               u.verification_status AS passenger_verification_status,
               u.hide_phone_from_copassenger AS passenger_hide_phone,
               u.phone AS passenger_phone, u.is_demo AS passenger_is_demo
        FROM rides r
        JOIN users u ON r.passenger_id = u.id
        WHERE r.id = ?
      `)
      .get(Number(id));
  },

  findPendingCandidates(excludeRideId, excludePassengerId) {
    const db = getDb();
    return db
      .prepare(`
        SELECT r.*, u.name AS passenger_name, u.gender AS passenger_gender,
               u.rating_avg AS passenger_rating_avg, u.rating_count AS passenger_rating_count,
               u.verification_status AS passenger_verification_status,
               u.hide_phone_from_copassenger AS passenger_hide_phone,
               u.phone AS passenger_phone, u.is_demo AS passenger_is_demo
        FROM rides r
        JOIN users u ON r.passenger_id = u.id
        WHERE r.id != ?
          AND r.passenger_id != ?
          AND r.ride_status = 'searching'
          AND r.ride_type = 'shared'
          AND r.available_seats >= 1
        ORDER BY r.created_at DESC
      `)
      .all(Number(excludeRideId), Number(excludePassengerId));
  },

  updateGenderPreference(rideId, genderPreference) {
    const db = getDb();
    const rideType = genderPreference === 'SOLO' ? 'individual' : 'shared';
    db.prepare('UPDATE rides SET gender_preference = ?, ride_type = ? WHERE id = ?').run(
      genderPreference,
      rideType,
      Number(rideId)
    );
    return this.findById(rideId);
  },

  updateStatus(rideId, rideStatus, rideType = null) {
    const db = getDb();
    if (rideType) {
      db.prepare('UPDATE rides SET ride_status = ?, ride_type = ? WHERE id = ?').run(
        rideStatus,
        rideType,
        Number(rideId)
      );
    } else {
      db.prepare('UPDATE rides SET ride_status = ? WHERE id = ?').run(rideStatus, Number(rideId));
    }
    return this.findById(rideId);
  },

  findByPassenger(passengerId) {
    const db = getDb();
    return db
      .prepare('SELECT * FROM rides WHERE passenger_id = ? ORDER BY created_at DESC, id DESC')
      .all(Number(passengerId));
  },
};

module.exports = RideModel;
