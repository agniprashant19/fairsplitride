import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { formatINR } from '../utils/locations';

export default function BookingHistoryPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/bookings/my')
      .then((res) => setBookings(res.data.bookings || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = bookings.filter((b) => {
    if (filter === 'shared') return b.rideMode === 'shared';
    if (filter === 'individual') return b.rideMode === 'individual';
    if (filter === 'completed') return b.bookingStatus === 'completed';
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900">Booking History</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Review past and active shared or individual bookings with fair fare breakdowns.
          </p>
        </div>

        <div className="flex gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 p-1">
          {['all', 'shared', 'individual', 'completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${
                filter === tab ? 'bg-neutral-900 text-yellow-400' : 'text-neutral-700 hover:bg-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="mt-8 text-center text-sm text-neutral-600">Loading booking history...</p>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-600">
          No bookings match this filter.{' '}
          <Link to="/book" className="font-bold text-neutral-900 underline">
            Book a ride
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((b) => (
            <div key={b.id} className="rounded-xl border border-neutral-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-neutral-900">Booking #{b.id}</span>
                  <StatusBadge status={b.rideMode} />
                  <StatusBadge status={b.bookingStatus} />
                  <StatusBadge status={b.genderPreference} />
                </div>
                <div className="text-right">
                  <span className="font-display text-lg font-bold text-neutral-900">
                    {formatINR(b.fareBreakdown.individualFare)}
                  </span>
                  {b.fareBreakdown.savingsAmount > 0 && (
                    <span className="ml-2 text-xs font-semibold text-emerald-700">
                      (Saved {formatINR(b.fareBreakdown.savingsAmount)})
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3 grid gap-2 text-sm text-neutral-700 sm:grid-cols-2">
                <p>
                  <strong>Route:</strong> {b.pickup.name} → {b.destination.name} ({b.fareBreakdown.individualDistanceKm} km)
                </p>
                <p>
                  <strong>Driver:</strong> {b.driver ? `${b.driver.name} (${b.driver.vehicleInfo})` : 'Pending'}
                </p>
              </div>

              {b.partner && (
                <p className="mt-1 text-xs text-neutral-600">
                  <strong>Shared Partner:</strong> {b.partner.name} • Route Compatibility:{' '}
                  {b.fareBreakdown.routeCompatibilityScore}%
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to={`/booking-confirmation/${b.id}`}
                  className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
                >
                  Receipt
                </Link>
                <Link
                  to={`/ride-tracking/${b.id}`}
                  className="rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-yellow-400"
                >
                  Track Ride
                </Link>
                {b.bookingStatus === 'completed' && (
                  <Link
                    to={`/rate/${b.id}`}
                    className="rounded-md bg-yellow-400 px-3 py-1.5 text-xs font-bold text-neutral-900"
                  >
                    Rate &amp; Review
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
