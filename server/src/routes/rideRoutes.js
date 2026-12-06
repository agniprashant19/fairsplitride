const express = require('express');
const RideModel = require('../models/RideModel');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const {
  estimateRoadDistanceKm,
  estimateDurationMinutes,
  isGenderCompatible,
  evaluateRouteCompatibility,
  getMatcherConfig,
} = require('../utils/routeMatcher');
const { calculateSoloFare, calculateSharedFareSplit } = require('../utils/fareCalculator');

const router = express.Router();

function formatRideRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    passengerId: row.passenger_id,
    passengerName: row.passenger_name,
    passengerGender: row.passenger_gender,
    passengerRatingAvg: Number((row.passenger_rating_avg ?? 5).toFixed(2)),
    passengerRatingCount: row.passenger_rating_count ?? 0,
    passengerVerificationStatus: row.passenger_verification_status,
    passengerPhoneDisplay: row.passenger_hide_phone ? 'Hidden by privacy controls' : row.passenger_phone,
    pickup: {
      name: row.pickup_name,
      lat: row.pickup_lat,
      lng: row.pickup_lng,
    },
    destination: {
      name: row.destination_name,
      lat: row.destination_lat,
      lng: row.destination_lng,
    },
    distanceKm: row.distance_km,
    estimatedDurationMin: row.estimated_duration_min,
    genderPreference: row.gender_preference,
    rideType: row.ride_type,
    availableSeats: row.available_seats,
    rideStatus: row.ride_status,
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
  };
}

function validatePreferenceForGender(userGender, preference) {
  if (!['F-F', 'F-M', 'ANY', 'SOLO'].includes(preference)) {
    return 'Invalid gender preference. Choose F-F, F-M, ANY, or SOLO.';
  }
  if ((preference === 'F-F' || preference === 'F-M') && userGender !== 'female') {
    return 'Female-to-Female (F-F) and Female-to-Male (F-M) options are exclusively for female passengers.';
  }
  return null;
}

router.post('/', authenticate, authorizeRoles('passenger', 'admin'), (req, res) => {
  try {
    const { pickup, destination, genderPreference, availableSeats = 1 } = req.body;

    if (
      !pickup?.name ||
      typeof pickup.lat !== 'number' ||
      typeof pickup.lng !== 'number' ||
      !destination?.name ||
      typeof destination.lat !== 'number' ||
      typeof destination.lng !== 'number'
    ) {
      return res.status(400).json({ error: 'Valid pickup and destination locations with coordinates are required.' });
    }

    if (
      Math.abs(pickup.lat - destination.lat) < 0.001 &&
      Math.abs(pickup.lng - destination.lng) < 0.001
    ) {
      return res.status(400).json({ error: 'Pickup and destination cannot be the same location.' });
    }

    const defaultPref = req.user.gender === 'female' ? 'F-F' : 'ANY';
    const chosenPref = genderPreference || defaultPref;
    const prefError = validatePreferenceForGender(req.user.gender, chosenPref);
    if (prefError) {
      return res.status(400).json({ error: prefError });
    }

    const distanceKm = estimateRoadDistanceKm(pickup, destination);
    const estimatedDurationMin = estimateDurationMinutes(distanceKm);
    const rideType = chosenPref === 'SOLO' ? 'individual' : 'shared';

    const ride = RideModel.create({
      passengerId: req.user.id,
      pickupName: pickup.name,
      pickupLat: pickup.lat,
      pickupLng: pickup.lng,
      destinationName: destination.name,
      destinationLat: destination.lat,
      destinationLng: destination.lng,
      distanceKm,
      estimatedDurationMin,
      genderPreference: chosenPref,
      rideType,
      availableSeats: rideType === 'individual' ? 0 : Math.min(3, Math.max(1, Number(availableSeats) || 1)),
    });

    return res.status(201).json({
      message: 'Ride request created.',
      ride: formatRideRow(ride),
      soloEstimate: {
        distanceKm,
        estimatedFare: calculateSoloFare(distanceKm),
      },
      isSimulatedRouting: true,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create ride request.' });
  }
});

router.get('/my', authenticate, (req, res) => {
  const rides = RideModel.findByPassenger(req.user.id);
  return res.json({ rides });
});

router.get('/:id', authenticate, (req, res) => {
  const ride = RideModel.findById(req.params.id);
  if (!ride) {
    return res.status(404).json({ error: 'Ride not found.' });
  }
  if (ride.passenger_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You do not have permission to view this ride.' });
  }
  return res.json({
    ride: formatRideRow(ride),
    soloEstimate: {
      distanceKm: ride.distance_km,
      estimatedFare: calculateSoloFare(ride.distance_km),
    },
  });
});

router.patch('/:id/preference', authenticate, (req, res) => {
  const ride = RideModel.findById(req.params.id);
  if (!ride) return res.status(404).json({ error: 'Ride not found.' });
  if (ride.passenger_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized to update this ride.' });
  }

  const { genderPreference } = req.body;
  const prefError = validatePreferenceForGender(req.user.gender, genderPreference);
  if (prefError) return res.status(400).json({ error: prefError });

  const updated = RideModel.updateGenderPreference(ride.id, genderPreference);
  return res.json({
    message: 'Gender preference updated.',
    ride: formatRideRow(updated),
  });
});

router.get('/:id/matches', authenticate, (req, res) => {
  const rideRow = RideModel.findById(req.params.id);
  if (!rideRow) return res.status(404).json({ error: 'Ride request not found.' });
  if (rideRow.passenger_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized to search matches for this ride.' });
  }

  const primaryRide = formatRideRow(rideRow);
  const soloFare = calculateSoloFare(primaryRide.distanceKm);

  if (primaryRide.genderPreference === 'SOLO') {
    return res.json({
      primaryRide,
      matches: [],
      rejectedCandidates: [],
      message: 'Individual Ride selected. Ready for solo booking confirmation.',
      individualOption: {
        distanceKm: primaryRide.distanceKm,
        totalFare: soloFare,
      },
      matcherConfig: getMatcherConfig(),
    });
  }

  const candidates = RideModel.findPendingCandidates(primaryRide.id, primaryRide.passengerId);
  const matches = [];
  const rejectedCandidates = [];

  for (const candRow of candidates) {
    const candidate = formatRideRow(candRow);

    const genderCheck = isGenderCompatible(
      { gender: primaryRide.passengerGender },
      primaryRide.genderPreference,
      { gender: candidate.passengerGender },
      candidate.genderPreference
    );

    if (!genderCheck.compatible) {
      rejectedCandidates.push({
        rideId: candidate.id,
        passengerName: candidate.passengerName,
        pickupName: candidate.pickup.name,
        destinationName: candidate.destination.name,
        reason: genderCheck.reason,
      });
      continue;
    }

    const routeEval = evaluateRouteCompatibility(primaryRide, candidate);
    if (!routeEval.compatible) {
      rejectedCandidates.push({
        rideId: candidate.id,
        passengerName: candidate.passengerName,
        pickupName: candidate.pickup.name,
        destinationName: candidate.destination.name,
        reason: routeEval.rejectionReasons.join('; '),
      });
      continue;
    }

    const fareSplit = calculateSharedFareSplit({
      passengerADistanceKm: primaryRide.distanceKm,
      passengerBDistanceKm: candidate.distanceKm,
      sharedVehicleDistanceKm: routeEval.sharedDistanceKm,
    });

    matches.push({
      ride: candidate,
      compatibility: routeEval,
      fareSplit,
      genderNote: genderCheck.reason,
    });
  }

  // Prioritize same-gender F-F matches first for female passengers, then by route score
  matches.sort((a, b) => {
    if (primaryRide.passengerGender === 'female') {
      const aIsFemale = a.ride.passengerGender === 'female' ? 1 : 0;
      const bIsFemale = b.ride.passengerGender === 'female' ? 1 : 0;
      if (aIsFemale !== bIsFemale) return bIsFemale - aIsFemale;
    }
    return b.compatibility.score - a.compatibility.score;
  });

  return res.json({
    primaryRide,
    matches,
    rejectedCandidates,
    message:
      matches.length > 0
        ? `Found ${matches.length} compatible ride partner(s).`
        : 'No compatible ride partner found.',
    individualOption: {
      distanceKm: primaryRide.distanceKm,
      totalFare: soloFare,
    },
    matcherConfig: getMatcherConfig(),
  });
});

module.exports = router;
