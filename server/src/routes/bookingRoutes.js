const express = require('express');
const RideModel = require('../models/RideModel');
const BookingModel = require('../models/BookingModel');
const UserModel = require('../models/UserModel');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { isGenderCompatible, evaluateRouteCompatibility } = require('../utils/routeMatcher');
const { calculateSoloFare, calculateSharedFareSplit } = require('../utils/fareCalculator');

const router = express.Router();

function formatBooking(row, currentUserId, currentUserRole) {
  if (!row) return null;
  const isPrimary = row.passenger_id === currentUserId;
  const isPartner = row.matched_passenger_id === currentUserId;

  // Mask co-passenger phone if privacy setting is enabled
  let partnerPhoneDisplay = 'Protected by Privacy Settings';
  if (!row.partner_hide_phone && row.partner_phone) {
    partnerPhoneDisplay = row.partner_phone;
  }

  return {
    id: row.id,
    primaryRideId: row.primary_ride_id,
    matchedRideId: row.matched_ride_id,
    rideMode: row.ride_mode,
    bookingStatus: row.booking_status,
    progressPct: row.progress_pct,
    isSimulatedTracking: true,
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    pickup: { name: row.pickup_name, lat: row.pickup_lat, lng: row.pickup_lng },
    destination: { name: row.destination_name, lat: row.destination_lat, lng: row.destination_lng },
    genderPreference: row.gender_preference,
    estimatedDurationMin: row.estimated_duration_min,
    passenger: {
      id: row.passenger_id,
      name: row.passenger_name,
      gender: row.passenger_gender,
      ratingAvg: Number((row.passenger_rating_avg ?? 5).toFixed(2)),
      verificationStatus: row.passenger_verification,
    },
    partner: row.matched_passenger_id
      ? {
          id: row.matched_passenger_id,
          name: row.partner_name,
          gender: row.partner_gender,
          ratingAvg: Number((row.partner_rating_avg ?? 5).toFixed(2)),
          verificationStatus: row.partner_verification,
          phoneDisplay: currentUserRole === 'admin' ? row.partner_phone : partnerPhoneDisplay,
          pickup: { name: row.partner_pickup_name, lat: row.partner_pickup_lat, lng: row.partner_pickup_lng },
          destination: {
            name: row.partner_destination_name,
            lat: row.partner_destination_lat,
            lng: row.partner_destination_lng,
          },
        }
      : null,
    driver: row.driver_id
      ? {
          id: row.driver_id,
          name: row.driver_name,
          phone: row.driver_phone,
          ratingAvg: Number((row.driver_rating_avg ?? 5).toFixed(2)),
          verificationStatus: row.driver_verification,
          vehicleInfo: row.driver_vehicle,
        }
      : null,
    fareBreakdown: {
      individualDistanceKm: isPartner && !isPrimary ? row.partner_distance_km : row.individual_distance_km,
      partnerDistanceKm: isPartner && !isPrimary ? row.individual_distance_km : row.partner_distance_km,
      totalSharedDistanceKm: row.total_shared_distance_km,
      totalFare: row.total_fare,
      individualFare: isPartner && !isPrimary ? row.partner_fare : row.individual_fare,
      partnerFare: isPartner && !isPrimary ? row.individual_fare : row.partner_fare,
      soloEstimatedFare: row.solo_estimated_fare,
      savingsAmount: row.savings_amount,
      routeCompatibilityScore: row.route_compatibility_score,
      detourKm: row.detour_km,
    },
  };
}

router.post('/calculate-fare', authenticate, (req, res) => {
  const { passengerADistanceKm, passengerBDistanceKm, sharedVehicleDistanceKm, customTotalFare } = req.body;
  if (!passengerADistanceKm || Number(passengerADistanceKm) <= 0) {
    return res.status(400).json({ error: 'Passenger A distance must be greater than 0.' });
  }
  if (!passengerBDistanceKm || Number(passengerBDistanceKm) <= 0) {
    const solo = calculateSoloFare(Number(passengerADistanceKm));
    return res.json({
      mode: 'individual',
      distanceKm: Number(passengerADistanceKm),
      totalRideFare: solo,
      individualFare: solo,
      savings: 0,
      modelNote: 'Demonstration fare model (₹10/km rate).',
    });
  }

  const split = calculateSharedFareSplit({
    passengerADistanceKm: Number(passengerADistanceKm),
    passengerBDistanceKm: Number(passengerBDistanceKm),
    sharedVehicleDistanceKm: sharedVehicleDistanceKm ? Number(sharedVehicleDistanceKm) : null,
    customTotalFare: customTotalFare ? Number(customTotalFare) : null,
  });

  return res.json({ mode: 'shared', ...split });
});

router.post('/', authenticate, authorizeRoles('passenger', 'admin'), (req, res) => {
  try {
    const { primaryRideId, mode, matchedRideId = null } = req.body;

    if (!primaryRideId || !['shared', 'individual'].includes(mode)) {
      return res.status(400).json({ error: 'primaryRideId and valid mode (shared or individual) are required.' });
    }

    const primaryRide = RideModel.findById(primaryRideId);
    if (!primaryRide) {
      return res.status(404).json({ error: 'Primary ride request not found.' });
    }
    if (primaryRide.passenger_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to book this ride.' });
    }
    if (primaryRide.ride_status !== 'searching') {
      return res.status(400).json({ error: 'This ride request has already been booked or cancelled.' });
    }

    const driver = UserModel.findAvailableDriver();

    if (mode === 'individual') {
      const soloFare = calculateSoloFare(primaryRide.distance_km);
      RideModel.updateStatus(primaryRide.id, 'confirmed', 'individual');

      const booking = BookingModel.create({
        primaryRideId: primaryRide.id,
        passengerId: primaryRide.passenger_id,
        driverId: driver ? driver.id : null,
        rideMode: 'individual',
        individualDistanceKm: primaryRide.distance_km,
        partnerDistanceKm: 0,
        totalSharedDistanceKm: primaryRide.distance_km,
        totalFare: soloFare,
        individualFare: soloFare,
        partnerFare: 0,
        soloEstimatedFare: soloFare,
        savingsAmount: 0,
        routeCompatibilityScore: 0,
        detourKm: 0,
      });

      return res.status(201).json({
        message: 'Individual ride confirmed.',
        booking: formatBooking(booking, req.user.id, req.user.role),
      });
    }

    // Shared ride validation
    if (!matchedRideId) {
      return res.status(400).json({ error: 'matchedRideId is required for shared ride booking.' });
    }
    if (primaryRide.gender_preference === 'SOLO') {
      return res.status(400).json({ error: 'Cannot book shared ride when preference is set to SOLO.' });
    }

    const partnerRide = RideModel.findById(matchedRideId);
    if (!partnerRide || partnerRide.ride_status !== 'searching' || partnerRide.available_seats < 1) {
      return res.status(400).json({ error: 'Selected partner ride is no longer available.' });
    }

    const genderCheck = isGenderCompatible(
      { gender: primaryRide.passenger_gender },
      primaryRide.gender_preference,
      { gender: partnerRide.passenger_gender },
      partnerRide.gender_preference
    );
    if (!genderCheck.compatible) {
      return res.status(400).json({ error: genderCheck.reason });
    }

    const routeEval = evaluateRouteCompatibility(
      {
        pickup: { lat: primaryRide.pickup_lat, lng: primaryRide.pickup_lng },
        destination: { lat: primaryRide.destination_lat, lng: primaryRide.destination_lng },
        distanceKm: primaryRide.distance_km,
      },
      {
        pickup: { lat: partnerRide.pickup_lat, lng: partnerRide.pickup_lng },
        destination: { lat: partnerRide.destination_lat, lng: partnerRide.destination_lng },
        distanceKm: partnerRide.distance_km,
      }
    );

    if (!routeEval.compatible) {
      return res.status(400).json({ error: 'Selected routes are not compatible for sharing.' });
    }

    const fareSplit = calculateSharedFareSplit({
      passengerADistanceKm: primaryRide.distance_km,
      passengerBDistanceKm: partnerRide.distance_km,
      sharedVehicleDistanceKm: routeEval.sharedDistanceKm,
    });

    RideModel.updateStatus(primaryRide.id, 'confirmed', 'shared');
    RideModel.updateStatus(partnerRide.id, 'matched', 'shared');

    const booking = BookingModel.create({
      primaryRideId: primaryRide.id,
      passengerId: primaryRide.passenger_id,
      driverId: driver ? driver.id : null,
      matchedRideId: partnerRide.id,
      matchedPassengerId: partnerRide.passenger_id,
      rideMode: 'shared',
      individualDistanceKm: primaryRide.distance_km,
      partnerDistanceKm: partnerRide.distance_km,
      totalSharedDistanceKm: routeEval.sharedDistanceKm,
      totalFare: fareSplit.totalRideFare,
      individualFare: fareSplit.passengerAFare,
      partnerFare: fareSplit.passengerBFare,
      soloEstimatedFare: fareSplit.soloFareA,
      savingsAmount: fareSplit.savingsA,
      routeCompatibilityScore: routeEval.score,
      detourKm: routeEval.detourKm,
    });

    return res.status(201).json({
      message: 'Shared ride booking confirmed with fair fare split.',
      booking: formatBooking(booking, req.user.id, req.user.role),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to confirm booking.' });
  }
});

router.get('/my', authenticate, (req, res) => {
  const rows = BookingModel.findForPassenger(req.user.id);
  return res.json({
    bookings: rows.map((row) => formatBooking(row, req.user.id, req.user.role)),
  });
});

router.get('/:id', authenticate, (req, res) => {
  const row = BookingModel.findById(req.params.id);
  if (!row) return res.status(404).json({ error: 'Booking not found.' });

  const isParticipant =
    row.passenger_id === req.user.id ||
    row.matched_passenger_id === req.user.id ||
    row.driver_id === req.user.id ||
    req.user.role === 'admin';

  if (!isParticipant) {
    return res.status(403).json({ error: 'You are not authorized to view this booking.' });
  }

  return res.json({ booking: formatBooking(row, req.user.id, req.user.role) });
});

router.patch('/:id/simulate-progress', authenticate, (req, res) => {
  const row = BookingModel.findById(req.params.id);
  if (!row) return res.status(404).json({ error: 'Booking not found.' });

  const isAllowed =
    row.passenger_id === req.user.id ||
    row.matched_passenger_id === req.user.id ||
    row.driver_id === req.user.id ||
    req.user.role === 'admin';

  if (!isAllowed) {
    return res.status(403).json({ error: 'Not authorized to update ride progress.' });
  }

  if (row.booking_status === 'cancelled' || row.booking_status === 'rejected') {
    return res.status(400).json({ error: 'Cannot advance a cancelled or rejected booking.' });
  }

  const stages = [
    { status: 'driver_accepted', pct: 20 },
    { status: 'arriving', pct: 40 },
    { status: 'in_progress', pct: 70 },
    { status: 'completed', pct: 100 },
  ];

  const currentIdx = stages.findIndex((s) => s.status === row.booking_status);
  const nextStage = currentIdx === -1 ? stages[0] : stages[Math.min(currentIdx + 1, stages.length - 1)];

  const updated = BookingModel.updateStatus(row.id, nextStage.status, nextStage.pct);
  if (nextStage.status === 'completed') {
    RideModel.updateStatus(row.primary_ride_id, 'completed');
    if (row.matched_ride_id) RideModel.updateStatus(row.matched_ride_id, 'completed');
  } else {
    RideModel.updateStatus(row.primary_ride_id, nextStage.status === 'in_progress' ? 'in_progress' : 'driver_assigned');
  }

  return res.json({
    message: `Simulated ride status updated to ${nextStage.status}.`,
    booking: formatBooking(updated, req.user.id, req.user.role),
  });
});

router.patch('/:id/cancel', authenticate, (req, res) => {
  const row = BookingModel.findById(req.params.id);
  if (!row) return res.status(404).json({ error: 'Booking not found.' });
  if (row.passenger_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the primary passenger or admin can cancel this booking.' });
  }
  if (row.booking_status === 'completed') {
    return res.status(400).json({ error: 'Completed bookings cannot be cancelled.' });
  }

  const updated = BookingModel.updateStatus(row.id, 'cancelled', row.progress_pct);
  RideModel.updateStatus(row.primary_ride_id, 'cancelled');
  if (row.matched_ride_id) {
    RideModel.updateStatus(row.matched_ride_id, 'searching');
  }

  return res.json({
    message: 'Booking cancelled.',
    booking: formatBooking(updated, req.user.id, req.user.role),
  });
});

module.exports = router;
module.exports.formatBooking = formatBooking;
