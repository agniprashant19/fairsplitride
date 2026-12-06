import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Car, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { formatINR } from '../utils/locations';

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/bookings/${bookingId}`)
      .then((res) => setBooking(res.data.booking))
      .catch((err) => setError(getErrorMessage(err)));
  }, [bookingId]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center text-sm text-neutral-600">
        Loading booking confirmation...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-yellow-400 text-neutral-900">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Booking #{booking.id} Confirmed
            </p>
            <h1 className="font-display text-2xl font-bold text-neutral-900">
              Your FairSplit Ride is Confirmed
            </h1>
          </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-neutral-500">Route</p>
            <p className="mt-1 text-sm font-bold text-neutral-900">
              {booking.pickup.name} → {booking.destination.name}
            </p>
            <p className="mt-1 text-xs text-neutral-600">
              Your Distance: {booking.fareBreakdown.individualDistanceKm} km • Mode:{' '}
              <span className="capitalize font-semibold">{booking.rideMode}</span>
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase text-neutral-500">Your Fair Fare</p>
            <p className="mt-1 font-display text-2xl font-bold text-neutral-900">
              {formatINR(booking.fareBreakdown.individualFare)}
            </p>
            {booking.fareBreakdown.savingsAmount > 0 && (
              <p className="text-xs font-semibold text-emerald-700">
                Saved {formatINR(booking.fareBreakdown.savingsAmount)} compared to solo ride
              </p>
            )}
          </div>
        </div>

        {/* Driver & Vehicle Info */}
        {booking.driver && (
          <div className="mt-5 rounded-xl border border-neutral-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold text-neutral-900">
                <Car className="h-4 w-4" /> Assigned Driver (Demo)
              </h2>
              <StatusBadge status={booking.driver.verificationStatus} />
            </div>
            <p className="mt-2 text-sm font-semibold text-neutral-900">{booking.driver.name}</p>
            <p className="text-xs text-neutral-600">
              {booking.driver.vehicleInfo} • Rating: {booking.driver.ratingAvg} ★ • Contact:{' '}
              {booking.driver.phone}
            </p>
          </div>
        )}

        {/* Co-Passenger Info */}
        {booking.partner && (
          <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold text-neutral-900">
                <ShieldCheck className="h-4 w-4" /> Matched Co-Passenger
              </h2>
              <StatusBadge status={booking.partner.verificationStatus} />
            </div>
            <p className="mt-2 text-sm font-semibold text-neutral-900">
              {booking.partner.name} ({booking.partner.gender})
            </p>
            <p className="text-xs text-neutral-600">
              Route: {booking.partner.pickup.name} → {booking.partner.destination.name} • Rating:{' '}
              {booking.partner.ratingAvg} ★
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Phone: {booking.partner.phoneDisplay}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/ride-tracking/${booking.id}`}
            className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-5 py-2.5 text-sm font-bold text-neutral-900 hover:bg-yellow-500"
          >
            Open Ride Tracking
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/history"
            className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
          >
            View Booking History
          </Link>
        </div>
      </div>
    </div>
  );
}
