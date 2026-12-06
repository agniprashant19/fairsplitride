/**
 * Route Compatibility & Simulated Road Distance Utilities
 *
 * Note for academic transparency:
 * Without a paid routing engine (like Google Directions API), this module uses
 * Haversine great-circle distance multiplied by a 1.25 urban road factor to
 * simulate city driving distances, plus vector direction cosine and detour limits.
 */

const EARTH_RADIUS_KM = 6371;
const URBAN_ROAD_FACTOR = 1.25;
const AVERAGE_CITY_SPEED_KMPH = 26;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function haversineKm(pointA, pointB) {
  const dLat = toRad(pointB.lat - pointA.lat);
  const dLng = toRad(pointB.lng - pointA.lng);
  const lat1 = toRad(pointA.lat);
  const lat2 = toRad(pointB.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function roundKm(val) {
  return Math.round(val * 100) / 100;
}

function estimateRoadDistanceKm(pointA, pointB) {
  const raw = haversineKm(pointA, pointB) * URBAN_ROAD_FACTOR;
  return roundKm(Math.max(raw, 0.5));
}

function estimateDurationMinutes(distanceKm) {
  return Math.max(4, Math.round((distanceKm / AVERAGE_CITY_SPEED_KMPH) * 60));
}

/**
 * Cosine similarity between route vectors (A: pickupA->destA, B: pickupB->destB).
 * Accounts for latitude scaling so degrees in lat/lng are comparable in km.
 */
function calculateDirectionCosine(rideA, rideB) {
  const midLatRad = toRad((rideA.pickup.lat + rideB.pickup.lat) / 2);
  const lngScale = Math.cos(midLatRad);

  const ax = (rideA.destination.lng - rideA.pickup.lng) * lngScale;
  const ay = rideA.destination.lat - rideA.pickup.lat;
  const bx = (rideB.destination.lng - rideB.pickup.lng) * lngScale;
  const by = rideB.destination.lat - rideB.pickup.lat;

  const magA = Math.hypot(ax, ay);
  const magB = Math.hypot(bx, by);
  if (magA < 1e-6 || magB < 1e-6) return 0;

  return (ax * bx + ay * by) / (magA * magB);
}

/**
 * Minimum distance (km) from point P to line segment A->B using local planar projection.
 */
function pointToSegmentDistanceKm(point, segStart, segEnd) {
  const refLatRad = toRad((segStart.lat + segEnd.lat) / 2);
  const kmPerLat = 111.32;
  const kmPerLng = 111.32 * Math.cos(refLatRad);

  const px = (point.lng - segStart.lng) * kmPerLng;
  const py = (point.lat - segStart.lat) * kmPerLat;
  const sx = (segEnd.lng - segStart.lng) * kmPerLng;
  const sy = (segEnd.lat - segStart.lat) * kmPerLat;

  const lenSq = sx * sx + sy * sy;
  if (lenSq < 1e-6) return Math.hypot(px, py) * URBAN_ROAD_FACTOR;

  const t = Math.max(0, Math.min(1, (px * sx + py * sy) / lenSq));
  const projX = t * sx;
  const projY = t * sy;
  return roundKm(Math.hypot(px - projX, py - projY) * URBAN_ROAD_FACTOR);
}

/**
 * Gender preference mutual compatibility check.
 * Never overrides or alters a female passenger's F-F preference.
 */
function isGenderCompatible(passengerA, prefA, passengerB, prefB) {
  if (prefA === 'SOLO' || prefB === 'SOLO') {
    return { compatible: false, reason: 'One passenger selected Individual Ride (SOLO)' };
  }

  const allowsGender = (requesterGender, requesterPref, partnerGender) => {
    if (requesterPref === 'F-F') {
      return requesterGender === 'female' && partnerGender === 'female';
    }
    if (requesterPref === 'F-M') {
      // Female passenger explicitly opted to share with male or female passengers
      return partnerGender === 'female' || partnerGender === 'male';
    }
    if (requesterPref === 'ANY') {
      return true;
    }
    return false;
  };

  const aAcceptsB = allowsGender(passengerA.gender, prefA, passengerB.gender);
  const bAcceptsA = allowsGender(passengerB.gender, prefB, passengerA.gender);

  if (!aAcceptsB) {
    return {
      compatible: false,
      reason: `Your preference (${prefA}) does not allow matching with ${passengerB.gender} co-passengers`,
    };
  }
  if (!bAcceptsA) {
    return {
      compatible: false,
      reason: `Candidate passenger's preference (${prefB}) is restricted`,
    };
  }

  return { compatible: true, reason: 'Gender preferences mutually compatible' };
}

function getMatcherConfig() {
  return {
    maxPickupGapKm: Number(process.env.MAX_PICKUP_GAP_KM || 4.5),
    maxDetourKm: Number(process.env.MAX_DETOUR_KM || 5.5),
    maxDetourRatio: Number(process.env.MAX_DETOUR_RATIO || 0.35),
    minDirectionCosine: Number(process.env.MIN_DIRECTION_COSINE || 0.45),
    isSimulatedRouting: true,
  };
}

/**
 * Evaluates route compatibility between primaryRide (rideA) and candidateRide (rideB).
 * Returns { compatible, score, sharedDistanceKm, detourKm, directionSimilarityPct, ordering, rejectionReasons }.
 */
function evaluateRouteCompatibility(rideA, rideB) {
  const cfg = getMatcherConfig();
  const rejectionReasons = [];

  const directA = rideA.distanceKm || estimateRoadDistanceKm(rideA.pickup, rideA.destination);
  const directB = rideB.distanceKm || estimateRoadDistanceKm(rideB.pickup, rideB.destination);

  const directionCosine = calculateDirectionCosine(rideA, rideB);
  const directionSimilarityPct = Math.round(((directionCosine + 1) / 2) * 100);

  if (directionCosine < cfg.minDirectionCosine) {
    rejectionReasons.push(
      `Routes head in different directions (cosine ${directionCosine.toFixed(2)} < ${cfg.minDirectionCosine})`
    );
  }

  const pickupGapKm = estimateRoadDistanceKm(rideA.pickup, rideB.pickup);
  const pickupBOnCorridorA = pointToSegmentDistanceKm(rideB.pickup, rideA.pickup, rideA.destination);
  const pickupAOnCorridorB = pointToSegmentDistanceKm(rideA.pickup, rideB.pickup, rideB.destination);
  const effectivePickupGapKm = Math.min(pickupGapKm, pickupBOnCorridorA, pickupAOnCorridorB);

  if (effectivePickupGapKm > cfg.maxPickupGapKm) {
    rejectionReasons.push(
      `Pickup points or route corridors are too far apart (${effectivePickupGapKm.toFixed(1)} km > ${cfg.maxPickupGapKm} km)`
    );
  }

  // Evaluate all feasible shared vehicle orderings (pickup before respective dropoff)
  const candidateOrderings = [
    {
      label: 'Pickup A → Pickup B → Drop A → Drop B',
      dist:
        estimateRoadDistanceKm(rideA.pickup, rideB.pickup) +
        estimateRoadDistanceKm(rideB.pickup, rideA.destination) +
        estimateRoadDistanceKm(rideA.destination, rideB.destination),
    },
    {
      label: 'Pickup A → Pickup B → Drop B → Drop A',
      dist:
        estimateRoadDistanceKm(rideA.pickup, rideB.pickup) +
        estimateRoadDistanceKm(rideB.pickup, rideB.destination) +
        estimateRoadDistanceKm(rideB.destination, rideA.destination),
    },
    {
      label: 'Pickup B → Pickup A → Drop A → Drop B',
      dist:
        estimateRoadDistanceKm(rideB.pickup, rideA.pickup) +
        estimateRoadDistanceKm(rideA.pickup, rideA.destination) +
        estimateRoadDistanceKm(rideA.destination, rideB.destination),
    },
    {
      label: 'Pickup B → Pickup A → Drop B → Drop A',
      dist:
        estimateRoadDistanceKm(rideB.pickup, rideA.pickup) +
        estimateRoadDistanceKm(rideA.pickup, rideB.destination) +
        estimateRoadDistanceKm(rideB.destination, rideA.destination),
    },
  ];

  candidateOrderings.sort((x, y) => x.dist - y.dist);
  const best = candidateOrderings[0];
  const sharedDistanceKm = roundKm(best.dist);

  // Additional distance beyond the longer of the two individual trips
  const maxDirectKm = Math.max(directA, directB);
  const detourKm = roundKm(Math.max(0, sharedDistanceKm - maxDirectKm));
  const detourRatio = maxDirectKm > 0 ? detourKm / maxDirectKm : 0;

  if (detourKm > cfg.maxDetourKm) {
    rejectionReasons.push(`Additional detour (${detourKm.toFixed(1)} km) exceeds ${cfg.maxDetourKm} km limit`);
  }
  if (detourRatio > cfg.maxDetourRatio) {
    rejectionReasons.push(
      `Detour percentage (${Math.round(detourRatio * 100)}%) exceeds ${Math.round(cfg.maxDetourRatio * 100)}% limit`
    );
  }

  // Must also actually save total vehicle km compared to 2 separate vehicles
  const sumSeparateKm = roundKm(directA + directB);
  if (sharedDistanceKm >= sumSeparateKm) {
    rejectionReasons.push('Shared route does not reduce total travel distance compared to two solo rides');
  }

  const compatible = rejectionReasons.length === 0;

  // Score out of 100 combining direction alignment, low detour, and corridor proximity
  const dirComponent = Math.max(0, directionCosine) * 50;
  const detourPenalty = Math.min(35, (detourKm / Math.max(cfg.maxDetourKm, 1)) * 35);
  const pickupPenalty = Math.min(15, (effectivePickupGapKm / Math.max(cfg.maxPickupGapKm, 1)) * 15);
  const score = Math.max(0, Math.min(99, Math.round(dirComponent + (35 - detourPenalty) + (15 - pickupPenalty))));

  return {
    compatible,
    score,
    sharedDistanceKm,
    detourKm,
    effectivePickupGapKm: roundKm(effectivePickupGapKm),
    directionCosine: Math.round(directionCosine * 100) / 100,
    directionSimilarityPct,
    bestOrdering: best.label,
    rejectionReasons,
    isSimulatedRouting: true,
  };
}

module.exports = {
  estimateRoadDistanceKm,
  estimateDurationMinutes,
  calculateDirectionCosine,
  isGenderCompatible,
  evaluateRouteCompatibility,
  getMatcherConfig,
};
