import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, Shield, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  INDORE_LOCATIONS,
  estimateDistanceKm,
  estimateDurationMin,
  formatINR,
} from '../utils/locations';
import RouteMap from '../components/RouteMap';

export default function BookRidePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialPref =
    searchParams.get('pref') || (user?.gender === 'female' ? 'F-F' : 'ANY');

  const [pickup, setPickup] = useState(INDORE_LOCATIONS[1]); // Bhawarkua Square
  const [destination, setDestination] = useState(INDORE_LOCATIONS[3]); // Vijay Nagar Square
  const [genderPreference, setGenderPreference] = useState(initialPref);
  const [availableSeats, setAvailableSeats] = useState(1);
  const [mapClickTarget, setMapClickTarget] = useState('pickup');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const estDistKm = estimateDistanceKm(pickup, destination);
  const estDurationMin = estimateDurationMin(estDistKm);
  const estSoloFare = estDistKm * 10;

  const handleSelectPreset = (type, locationId) => {
    const found = INDORE_LOCATIONS.find((l) => l.id === locationId);
    if (!found) return;
    if (type === 'pickup') setPickup(found);
    else setDestination(found);
  };

  const handleMapSelect = (mode, customPoint) => {
    if (mode === 'pickup') setPickup(customPoint);
    else setDestination(customPoint);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/rides', {
        pickup: { name: pickup.name, lat: pickup.lat, lng: pickup.lng },
        destination: { name: destination.name, lat: destination.lat, lng: destination.lng },
        genderPreference,
        availableSeats,
      });
      const createdRide = res.data.ride;
      if (genderPreference === 'SOLO') {
        navigate(`/fare-split/${createdRide.id}?mode=individual`);
      } else {
        navigate(`/find-partner/${createdRide.id}`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const isFemale = user?.gender === 'female';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900">Book a FairSplit Ride</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Select Indore pickup and destination points, choose your gender sharing preference, and find compatible co-passengers.
          </p>
        </div>
        <Link
          to="/gender-preference"
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
        >
          <Shield className="h-4 w-4" />
          Gender Matching Policy
        </Link>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-neutral-900 flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Route Locations
            </h2>

            <div>
              <label className="block text-xs font-semibold uppercase text-neutral-600">
                Pickup Location
              </label>
              <select
                value={INDORE_LOCATIONS.find((l) => l.name === pickup.name)?.id || ''}
                onChange={(e) => handleSelectPreset('pickup', e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  Custom Map Pin: {pickup.name}
                </option>
                {INDORE_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.area})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-neutral-600">
                Destination Location
              </label>
              <select
                value={INDORE_LOCATIONS.find((l) => l.name === destination.name)?.id || ''}
                onChange={(e) => handleSelectPreset('destination', e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  Custom Map Pin: {destination.name}
                </option>
                {INDORE_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.area})
                  </option>
                ))}
              </select>
            </div>

            {/* Map click selector */}
            <div className="rounded-lg bg-neutral-50 p-3">
              <p className="text-xs font-semibold text-neutral-700">Or click directly on the map to set:</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMapClickTarget('pickup')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold border ${
                    mapClickTarget === 'pickup'
                      ? 'border-neutral-900 bg-neutral-900 text-yellow-400'
                      : 'border-neutral-300 bg-white text-neutral-700'
                  }`}
                >
                  Place Pickup Pin
                </button>
                <button
                  type="button"
                  onClick={() => setMapClickTarget('destination')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold border ${
                    mapClickTarget === 'destination'
                      ? 'border-neutral-900 bg-yellow-400 text-neutral-900'
                      : 'border-neutral-300 bg-white text-neutral-700'
                  }`}
                >
                  Place Drop Pin
                </button>
              </div>
            </div>
          </div>

          {/* Gender Preference Selection */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-neutral-900">
              Ride Sharing &amp; Gender Preference
            </h2>

            <div className="space-y-2">
              {isFemale && (
                <>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50">
                    <input
                      type="radio"
                      name="genderPref"
                      value="F-F"
                      checked={genderPreference === 'F-F'}
                      onChange={(e) => setGenderPreference(e.target.value)}
                      className="mt-0.5 accent-neutral-900"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-neutral-900">
                        Female-to-Female Matching (F-F) — Recommended Default
                      </span>
                      <p className="mt-0.5 text-neutral-600">
                        Matches strictly with verified female co-passengers only. Never altered automatically.
                      </p>
                    </div>
                  </label>

                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50">
                    <input
                      type="radio"
                      name="genderPref"
                      value="F-M"
                      checked={genderPreference === 'F-M'}
                      onChange={(e) => setGenderPreference(e.target.value)}
                      className="mt-0.5 accent-neutral-900"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-neutral-900">
                        Female-to-Male Opt-In (F-M)
                      </span>
                      <p className="mt-0.5 text-neutral-600">
                        Explicitly allow sharing with both female and male co-passengers on compatible routes.
                      </p>
                    </div>
                  </label>
                </>
              )}

              {!isFemale && (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50">
                  <input
                    type="radio"
                    name="genderPref"
                    value="ANY"
                    checked={genderPreference === 'ANY'}
                    onChange={(e) => setGenderPreference(e.target.value)}
                    className="mt-0.5 accent-neutral-900"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-neutral-900">
                      Share Ride with Compatible Co-Passenger (ANY)
                    </span>
                    <p className="mt-0.5 text-neutral-600">
                      Matches with passengers travelling in the same direction whose preferences allow sharing.
                    </p>
                  </div>
                </label>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50">
                <input
                  type="radio"
                  name="genderPref"
                  value="SOLO"
                  checked={genderPreference === 'SOLO'}
                  onChange={(e) => setGenderPreference(e.target.value)}
                  className="mt-0.5 accent-neutral-900"
                />
                <div className="text-xs">
                  <span className="font-bold text-neutral-900">Individual Ride (Solo Booking)</span>
                  <p className="mt-0.5 text-neutral-600">
                    Book the vehicle alone immediately without waiting for a sharing partner.
                  </p>
                </div>
              </label>
            </div>

            {genderPreference !== 'SOLO' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600">
                  Seats Needed
                </label>
                <select
                  value={availableSeats}
                  onChange={(e) => setAvailableSeats(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
                >
                  <option value={1}>1 Seat</option>
                  <option value={2}>2 Seats</option>
                </select>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-yellow-400 px-5 py-3 text-sm font-bold text-neutral-900 hover:bg-yellow-500 disabled:opacity-60"
          >
            {submitting
              ? 'Processing Route...'
              : genderPreference === 'SOLO'
              ? 'Continue to Individual Ride Fare'
              : 'Find Compatible Ride Partner'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Map & Estimate Column */}
        <div className="space-y-4 lg:col-span-7">
          <RouteMap
            pickup={pickup}
            destination={destination}
            heightClass="h-[380px]"
            interactiveMode={mapClickTarget}
            onMapSelect={handleMapSelect}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-neutral-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-neutral-500">Estimated Distance</p>
              <p className="mt-1 font-display text-xl font-bold text-neutral-900">{estDistKm} km</p>
              <p className="text-[11px] text-neutral-500">Simulated urban route</p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-neutral-500">Estimated Time</p>
              <p className="mt-1 font-display text-xl font-bold text-neutral-900">{estDurationMin} min</p>
              <p className="text-[11px] text-neutral-500">Avg. Indore city speed</p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-900 p-4 text-white">
              <p className="text-xs font-semibold uppercase text-neutral-400">Est. Solo Fare</p>
              <p className="mt-1 font-display text-xl font-bold text-yellow-400">{formatINR(estSoloFare)}</p>
              <p className="text-[11px] text-neutral-400">Lower when shared fairly</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
