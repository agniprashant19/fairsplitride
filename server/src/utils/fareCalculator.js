/**
 * Dynamic Fair Fare Splitting Engine
 *
 * Core Formula:
 *   Individual Fare = (Individual Distance / Total Passenger Distance) * Total Ride Fare
 *
 * Demonstration Fare Model:
 *   Uses a configurable per-km demonstration rate (default ₹10/km) so the math is
 *   transparent and directly matches academic examples. Extensible with base fares,
 *   waiting charges, and peak rules.
 */

function getRatePerKm() {
  return Number(process.env.BASE_RATE_PER_KM || 10);
}

function roundInr(value) {
  return Math.round(value * 100) / 100;
}

function calculateSoloFare(distanceKm) {
  const rate = getRatePerKm();
  return roundInr(distanceKm * rate);
}

/**
 * Calculates dynamic fair fare split for 2 passengers sharing one ride.
 * Also supports an optional custom totalFare override (used by the interactive simulator).
 */
function calculateSharedFareSplit({
  passengerADistanceKm,
  passengerBDistanceKm,
  sharedVehicleDistanceKm,
  customTotalFare = null,
}) {
  const ratePerKm = getRatePerKm();
  const distA = Math.max(0.5, Number(passengerADistanceKm));
  const distB = Math.max(0.5, Number(passengerBDistanceKm));
  const totalPassengerDistanceKm = Math.round((distA + distB) * 100) / 100;

  // If sharedVehicleDistanceKm isn't passed, default to totalPassengerDistanceKm
  const vehicleDist = sharedVehicleDistanceKm
    ? Math.max(0.5, Number(sharedVehicleDistanceKm))
    : totalPassengerDistanceKm;

  const totalRideFare =
    customTotalFare !== null && Number(customTotalFare) > 0
      ? roundInr(Number(customTotalFare))
      : roundInr(vehicleDist * ratePerKm);

  const shareRatioA = distA / totalPassengerDistanceKm;
  const shareRatioB = distB / totalPassengerDistanceKm;

  const passengerAFare = roundInr(shareRatioA * totalRideFare);
  const passengerBFare = roundInr(totalRideFare - passengerAFare); // Ensures exact sum to totalRideFare

  const soloFareA = calculateSoloFare(distA);
  const soloFareB = calculateSoloFare(distB);

  const savingsA = roundInr(Math.max(0, soloFareA - passengerAFare));
  const savingsB = roundInr(Math.max(0, soloFareB - passengerBFare));

  return {
    modelNote:
      'Demonstration fare model (₹10/km rate). Extensible with base fare, waiting charges, and traffic multipliers.',
    ratePerKm,
    formula: 'Individual Fare = (Individual Distance / Total Passenger Distance) × Total Fare',
    passengerADistanceKm: distA,
    passengerBDistanceKm: distB,
    totalPassengerDistanceKm,
    sharedVehicleDistanceKm: vehicleDist,
    totalRideFare,
    passengerAFare,
    passengerBFare,
    passengerASharePct: Math.round(shareRatioA * 1000) / 10,
    passengerBSharePct: Math.round(shareRatioB * 1000) / 10,
    soloFareA,
    soloFareB,
    savingsA,
    savingsB,
    savingsAPct: soloFareA > 0 ? Math.round((savingsA / soloFareA) * 100) : 0,
    savingsBPct: soloFareB > 0 ? Math.round((savingsB / soloFareB) * 100) : 0,
  };
}

module.exports = {
  getRatePerKm,
  calculateSoloFare,
  calculateSharedFareSplit,
};
