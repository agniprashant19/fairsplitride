import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Calculator, CheckCircle2, Info } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { formatINR } from '../utils/locations';

export default function FareSplittingPage() {
  const { rideId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const matchedRideId = searchParams.get('matchedRideId');
  const modeParam = searchParams.get('mode');
  const isLiveRideMode = Boolean(rideId);

  // Live ride state
  const [rideInfo, setRideInfo] = useState(null);
  const [matchedInfo, setMatchedInfo] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  // Interactive calculator state (also initialized to exact prompt example: 12 km + 8 km, ₹200)
  const [distA, setDistA] = useState(12);
  const [distB, setDistB] = useState(8);
  const [totalFareInput, setTotalFareInput] = useState(200);

  useEffect(() => {
    if (!rideId) return;
    api
      .get(`/rides/${rideId}/matches`)
      .then((res) => {
        setRideInfo(res.data);
        if (matchedRideId) {
          const found = res.data.matches.find((m) => String(m.ride.id) === String(matchedRideId));
          setMatchedInfo(found || null);
        }
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [rideId, matchedRideId]);

  const handleConfirmBooking = async () => {
    setError('');
    setConfirming(true);
    try {
      const payload =
        matchedInfo && modeParam !== 'individual'
          ? { primaryRideId: Number(rideId), mode: 'shared', matchedRideId: matchedInfo.ride.id }
          : { primaryRideId: Number(rideId), mode: 'individual' };

      const res = await api.post('/bookings', payload);
      navigate(`/booking-confirmation/${res.data.booking.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setConfirming(false);
    }
  };

  // Dynamic formula computation for Simulator mode
  const numA = Math.max(0.5, Number(distA) || 0.5);
  const numB = Math.max(0.5, Number(distB) || 0.5);
  const totalDist = Math.round((numA + numB) * 100) / 100;
  const totalFare = Math.max(10, Number(totalFareInput) || 10);
  const fareA = Math.round(((numA / totalDist) * totalFare) * 100) / 100;
  const fareB = Math.round((totalFare - fareA) * 100) / 100;
  const soloA = numA * 10;
  const soloB = numB * 10;

  if (isLiveRideMode && !rideInfo && !error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-neutral-600">
        Calculating fair fare breakdown...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-2xl font-bold text-neutral-900">
          {isLiveRideMode ? 'Dynamic Fare Splitting & Confirmation' : 'Smart Fare Splitting Calculator'}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Fare is divided proportionally according to each passenger&apos;s individual distance travelled.
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Live Ride Booking Breakdown */}
      {isLiveRideMode && rideInfo && (
        <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-6">
          {matchedInfo && modeParam !== 'individual' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-4">
                <div>
                  <span className="rounded bg-yellow-400 px-2.5 py-0.5 text-xs font-bold uppercase text-neutral-900">
                    Shared Ride Split
                  </span>
                  <h2 className="mt-2 font-display text-lg font-bold text-neutral-900">
                    Sharing with {matchedInfo.ride.passengerName}
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-xs text-neutral-500">Total Shared Ride Fare</p>
                  <p className="font-display text-2xl font-bold text-neutral-900">
                    {formatINR(matchedInfo.fareSplit.totalRideFare)}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border-2 border-neutral-900 bg-neutral-50 p-4">
                  <p className="text-xs font-bold uppercase text-neutral-500">Your Trip (Passenger A)</p>
                  <p className="mt-1 text-sm font-medium text-neutral-800">
                    {rideInfo.primaryRide.pickup.name} → {rideInfo.primaryRide.destination.name}
                  </p>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-xs text-neutral-600">
                      Distance: <strong>{matchedInfo.fareSplit.passengerADistanceKm} km</strong> (
                      {matchedInfo.fareSplit.passengerASharePct}%)
                    </span>
                    <span className="font-display text-2xl font-bold text-neutral-900">
                      {formatINR(matchedInfo.fareSplit.passengerAFare)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-emerald-700">
                    You save {formatINR(matchedInfo.fareSplit.savingsA)} vs Solo ({formatINR(matchedInfo.fareSplit.soloFareA)})
                  </p>
                </div>

                <div className="rounded-lg border border-neutral-200 bg-white p-4">
                  <p className="text-xs font-bold uppercase text-neutral-500">Co-Passenger (Passenger B)</p>
                  <p className="mt-1 text-sm font-medium text-neutral-800">
                    {matchedInfo.ride.pickup.name} → {matchedInfo.ride.destination.name}
                  </p>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-xs text-neutral-600">
                      Distance: <strong>{matchedInfo.fareSplit.passengerBDistanceKm} km</strong> (
                      {matchedInfo.fareSplit.passengerBSharePct}%)
                    </span>
                    <span className="font-display text-xl font-bold text-neutral-800">
                      {formatINR(matchedInfo.fareSplit.passengerBFare)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-neutral-500">
                    Partner saves {formatINR(matchedInfo.fareSplit.savingsB)} vs Solo
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-lg bg-neutral-900 p-4 text-xs text-neutral-200">
                <p className="font-semibold text-yellow-400">Dynamic Calculation Breakdown:</p>
                <p className="mt-1">
                  Total Passenger Distance = {matchedInfo.fareSplit.passengerADistanceKm} +{' '}
                  {matchedInfo.fareSplit.passengerBDistanceKm} = {matchedInfo.fareSplit.totalPassengerDistanceKm} km
                </p>
                <p className="mt-0.5">
                  Your Fare = ({matchedInfo.fareSplit.passengerADistanceKm} ÷{' '}
                  {matchedInfo.fareSplit.totalPassengerDistanceKm}) ×{' '}
                  {formatINR(matchedInfo.fareSplit.totalRideFare)} ={' '}
                  <strong>{formatINR(matchedInfo.fareSplit.passengerAFare)}</strong>
                </p>
              </div>
            </>
          ) : (
            <>
              <span className="rounded bg-neutral-200 px-2.5 py-0.5 text-xs font-bold uppercase text-neutral-800">
                Individual Ride
              </span>
              <h2 className="mt-2 font-display text-lg font-bold text-neutral-900">
                Solo Booking Fare Summary
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                {rideInfo.primaryRide.pickup.name} → {rideInfo.primaryRide.destination.name} (
                {rideInfo.individualOption.distanceKm} km)
              </p>
              <div className="mt-4 flex items-center justify-between rounded-lg bg-neutral-50 p-4">
                <span className="text-sm font-medium text-neutral-700">Full Estimated Fare</span>
                <span className="font-display text-2xl font-bold text-neutral-900">
                  {formatINR(rideInfo.individualOption.totalFare)}
                </span>
              </div>
            </>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={confirming}
              onClick={handleConfirmBooking}
              className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-6 py-3 text-sm font-bold text-neutral-900 hover:bg-yellow-500 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {confirming ? 'Confirming Booking...' : 'Confirm Booking Now'}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/find-partner/${rideId}`)}
              className="rounded-lg border border-neutral-300 px-4 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
            >
              Back to Partner Options
            </button>
          </div>
        </div>
      )}

      {/* Interactive Formula Simulator (always accessible for testing & viva demo) */}
      <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-neutral-900" />
          <h2 className="font-display text-lg font-bold text-neutral-900">
            Interactive Fare Split Simulator
          </h2>
        </div>
        <p className="mt-1 text-xs text-neutral-600">
          Preloaded with the standard 12 km / 8 km / ₹200 example. Adjust any input to verify the dynamic split.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600">
              Passenger A Distance (km)
            </label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={distA}
              onChange={(e) => setDistA(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600">
              Passenger B Distance (km)
            </label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={distB}
              onChange={(e) => setDistB(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600">
              Total Shared Ride Fare (₹)
            </label>
            <input
              type="number"
              min="10"
              step="10"
              value={totalFareInput}
              onChange={(e) => setTotalFareInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold"
            />
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
            <p className="text-xs font-semibold uppercase text-neutral-500">Passenger A Pays</p>
            <p className="mt-1 font-display text-2xl font-bold text-neutral-900">{formatINR(fareA)}</p>
            <p className="mt-1 text-xs text-neutral-600">
              Formula: ({numA} / {totalDist}) × {formatINR(totalFare)}
            </p>
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              Solo est. ({formatINR(soloA)}) → Savings: {formatINR(Math.max(0, soloA - fareA))}
            </p>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
            <p className="text-xs font-semibold uppercase text-neutral-500">Passenger B Pays</p>
            <p className="mt-1 font-display text-2xl font-bold text-neutral-900">{formatINR(fareB)}</p>
            <p className="mt-1 text-xs text-neutral-600">
              Formula: ({numB} / {totalDist}) × {formatINR(totalFare)}
            </p>
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              Solo est. ({formatINR(soloB)}) → Savings: {formatINR(Math.max(0, soloB - fareB))}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-xs text-neutral-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900" />
          <span>
            <strong>Demonstration Fare Model Note:</strong> This model uses a transparent ₹10/km demonstration
            rate and distance-proportional splitting. It can be extended in production with base pickup fares,
            waiting charges, tolls, and dynamic traffic pricing.
          </span>
        </div>
      </div>
    </div>
  );
}
