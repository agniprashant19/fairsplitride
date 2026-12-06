import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Check, X, Navigation, Star } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatINR } from '../utils/locations';

export default function DriverDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRequests = () => {
    api
      .get('/driver/requests')
      .then((res) => setRequests(res.data.bookings || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (bookingId, status) => {
    setError('');
    try {
      await api.patch(`/driver/bookings/${bookingId}/status`, { status });
      fetchRequests();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-neutral-900">Driver Dashboard (Demo Module)</h1>
            <StatusBadge status={user?.verificationStatus} />
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            {user?.name} • {user?.vehicleInfo || 'No vehicle info'} • Rating: {user?.ratingAvg} ★
          </p>
        </div>
        <span className="rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-yellow-400">
          {requests.length} Ride Assignment(s)
        </span>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-center text-sm text-neutral-600">Loading assigned ride requests...</p>
      ) : requests.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-600">
          <Car className="mx-auto h-7 w-7 text-neutral-400" />
          <p className="mt-2">No assigned ride requests right now.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((req) => (
            <div key={req.id} className="rounded-xl border border-neutral-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-neutral-900">Booking #{req.id}</span>
                  <StatusBadge status={req.rideMode} />
                  <StatusBadge status={req.bookingStatus} />
                </div>
                <span className="font-display text-lg font-bold text-neutral-900">
                  Total Fare: {formatINR(req.fareBreakdown.totalFare)}
                </span>
              </div>

              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-neutral-50 p-3">
                  <p className="text-xs font-bold uppercase text-neutral-500">Primary Passenger</p>
                  <p className="mt-0.5 font-semibold text-neutral-900">{req.passenger.name}</p>
                  <p className="text-xs text-neutral-600">
                    {req.pickup.name} → {req.destination.name} ({req.fareBreakdown.individualDistanceKm} km)
                  </p>
                </div>

                {req.partner && (
                  <div className="rounded-lg bg-neutral-50 p-3">
                    <p className="text-xs font-bold uppercase text-neutral-500">Shared Co-Passenger</p>
                    <p className="mt-0.5 font-semibold text-neutral-900">{req.partner.name}</p>
                    <p className="text-xs text-neutral-600">
                      {req.partner.pickup.name} → {req.partner.destination.name} (
                      {req.fareBreakdown.partnerDistanceKm} km)
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {req.bookingStatus === 'confirmed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateStatus(req.id, 'driver_accepted')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-yellow-400 px-4 py-2 text-xs font-bold text-neutral-900 hover:bg-yellow-50"
                    >
                      <Check className="h-4 w-4" /> Accept Request
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(req.id, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </>
                )}

                {req.bookingStatus === 'driver_accepted' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(req.id, 'arriving')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-bold text-yellow-400"
                  >
                    <Navigation className="h-4 w-4" /> Mark Arriving at Pickup
                  </button>
                )}

                {req.bookingStatus === 'arriving' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(req.id, 'in_progress')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-bold text-yellow-400"
                  >
                    Start Ride
                  </button>
                )}

                {req.bookingStatus === 'in_progress' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(req.id, 'completed')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Complete Ride
                  </button>
                )}

                {req.bookingStatus === 'completed' && (
                  <Link
                    to={`/rate/${req.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-yellow-400 px-4 py-2 text-xs font-bold text-neutral-900"
                  >
                    <Star className="h-4 w-4" /> Rate Passenger(s)
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
