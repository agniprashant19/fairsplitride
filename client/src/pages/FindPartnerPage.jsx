import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, X, ShieldAlert, ArrowRight, Info } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import RouteMap from '../components/RouteMap';
import { formatINR } from '../utils/locations';

export default function FindPartnerPage() {
  const { rideId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [rejectedIds, setRejectedIds] = useState([]);
  const [selectedPreview, setSelectedPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/rides/${rideId}/matches`)
      .then((res) => {
        setData(res.data);
        if (res.data.matches?.length > 0) {
          setSelectedPreview(res.data.matches[0]);
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [rideId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-neutral-600">
        Running route compatibility and gender preference matching...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || 'Unable to load ride matches.'}
        </div>
      </div>
    );
  }

  const visibleMatches = data.matches.filter((m) => !rejectedIds.includes(m.ride.id));
  const activePartner = visibleMatches.find((m) => m.ride.id === selectedPreview?.ride.id) || visibleMatches[0] || null;

  const handleReject = (id) => {
    setRejectedIds((prev) => [...prev, id]);
    if (selectedPreview?.ride.id === id) {
      setSelectedPreview(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-neutral-900">Find Ride Partner</h1>
            <StatusBadge status={data.primaryRide.genderPreference} />
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            Your route: <strong>{data.primaryRide.pickup.name}</strong> →{' '}
            <strong>{data.primaryRide.destination.name}</strong> ({data.primaryRide.distanceKm} km)
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/fare-split/${rideId}?mode=individual`)}
          className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
        >
          Switch to Individual Ride ({formatINR(data.individualOption.totalFare)})
        </button>
      </div>

      {/* Simulated matching notice */}
      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs text-neutral-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-800" />
        <span>
          <strong>Simulated Route Matching:</strong> Evaluates direction cosine (&ge; {data.matcherConfig.minDirectionCosine}),
          corridor gap (&le; {data.matcherConfig.maxPickupGapKm} km), detour limit (&le; {data.matcherConfig.maxDetourKm} km),
          and strict mutual gender preferences.
        </span>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Matches List or No Match Fallback */}
        <div className="space-y-4 lg:col-span-6">
          {visibleMatches.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-6">
              <div className="flex items-center gap-2 text-neutral-900">
                <ShieldAlert className="h-5 w-5 text-amber-600" />
                <h2 className="font-display text-lg font-bold">No compatible ride partner found.</h2>
              </div>
              <p className="mt-2 text-sm text-neutral-600">
                No pending ride matched both your route direction and your{' '}
                <strong>{data.primaryRide.genderPreference}</strong> preference. You can proceed immediately
                with an Individual Ride.
              </p>

              <div className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">Solo Route Distance</span>
                  <span className="font-semibold text-neutral-900">{data.individualOption.distanceKm} km</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-base">
                  <span className="font-semibold text-neutral-900">Full Estimated Fare</span>
                  <span className="font-display text-xl font-bold text-neutral-900">
                    {formatINR(data.individualOption.totalFare)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/fare-split/${rideId}?mode=individual`)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-yellow-400 px-5 py-3 text-sm font-bold text-neutral-900 hover:bg-yellow-50"
                >
                  Book Individual Ride
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/book"
                  className="rounded-lg border border-neutral-300 px-4 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
                >
                  Change Route
                </Link>
              </div>
            </div>
          ) : (
            visibleMatches.map((m) => {
              const isSelected = activePartner?.ride.id === m.ride.id;
              return (
                <div
                  key={m.ride.id}
                  onClick={() => setSelectedPreview(m)}
                  className={`cursor-pointer rounded-xl border p-5 transition-colors ${
                    isSelected ? 'border-neutral-900 bg-yellow-50/40' : 'border-neutral-200 bg-white hover:border-neutral-400'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-neutral-900">
                          {m.ride.passengerName}
                        </h3>
                        <StatusBadge status={m.ride.passengerVerificationStatus} />
                        <StatusBadge status={m.ride.genderPreference} />
                      </div>
                      <p className="mt-1 text-xs text-neutral-600">
                        Gender: <span className="capitalize">{m.ride.passengerGender}</span> • Rating:{' '}
                        <strong>{m.ride.passengerRatingAvg} ★</strong> • Phone: {m.ride.passengerPhoneDisplay}
                      </p>
                    </div>

                    <span className="rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-bold text-yellow-400">
                      {m.compatibility.score}% Route Match
                    </span>
                  </div>

                  <div className="mt-3 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-700 space-y-1">
                    <p>
                      <strong>Partner Route:</strong> {m.ride.pickup.name} → {m.ride.destination.name} ({m.ride.distanceKm} km)
                    </p>
                    <p>
                      <strong>Direction Alignment:</strong> {m.compatibility.directionSimilarityPct}% •{' '}
                      <strong>Detour:</strong> +{m.compatibility.detourKm} km • <strong>Seats:</strong> {m.ride.availableSeats}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-neutral-200 bg-white p-3 text-center">
                    <div>
                      <p className="text-[11px] text-neutral-500">Your Fair Fare</p>
                      <p className="font-display text-base font-bold text-neutral-900">
                        {formatINR(m.fareSplit.passengerAFare)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-neutral-500">Solo Was</p>
                      <p className="text-sm font-medium text-neutral-500 line-through">
                        {formatINR(m.fareSplit.soloFareA)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-emerald-700">You Save</p>
                      <p className="font-display text-base font-bold text-emerald-700">
                        {formatINR(m.fareSplit.savingsA)} ({m.fareSplit.savingsAPct}%)
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => navigate(`/fare-split/${rideId}?matchedRideId=${m.ride.id}`)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-yellow-400 px-4 py-2 text-sm font-bold text-neutral-900 hover:bg-yellow-500"
                    >
                      <Check className="h-4 w-4" />
                      Accept Match &amp; Split Fare
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(m.ride.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* Transparency: Why other pending rides were rejected */}
          {data.rejectedCandidates?.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-neutral-700">
                Filtered Out Pending Requests ({data.rejectedCandidates.length})
              </h3>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                Demonstrates route direction and gender safety filtering:
              </p>
              <ul className="mt-2.5 space-y-2">
                {data.rejectedCandidates.map((rej) => (
                  <li key={rej.rideId} className="rounded-lg border border-neutral-200 bg-white p-2.5 text-xs">
                    <span className="font-semibold text-neutral-900">{rej.passengerName}</span> ({rej.pickupName} →{' '}
                    {rej.destinationName})
                    <p className="mt-0.5 text-red-700">Excluded: {rej.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Route Comparison Map */}
        <div className="lg:col-span-6">
          <div className="sticky top-20 space-y-3">
            <h2 className="font-display text-base font-bold text-neutral-900">
              Route Overlay Map {activePartner ? `with ${activePartner.ride.passengerName}` : ''}
            </h2>
            <RouteMap
              pickup={data.primaryRide.pickup}
              destination={data.primaryRide.destination}
              partnerPickup={activePartner?.ride.pickup || null}
              partnerDestination={activePartner?.ride.destination || null}
              heightClass="h-[420px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
