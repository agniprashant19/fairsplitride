import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, PhoneCall, Lock, ArrowRight, History, MapPin } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import { formatINR } from '../utils/locations';

export default function PassengerDashboard() {
  const { user, refreshProfile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    emergencyContactName: user?.emergencyContactName || '',
    emergencyContactPhone: user?.emergencyContactPhone || '',
    hidePhoneFromCopassenger: user?.hidePhoneFromCopassenger ?? true,
  });
  const [saveMsg, setSaveMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/bookings/my'), api.get('/auth/profile')])
      .then(([bRes, pRes]) => {
        setBookings(bRes.data.bookings || []);
        setReviews(pRes.data.reviews || []);
        const u = pRes.data.user;
        setProfileForm({
          name: u.name,
          phone: u.phone,
          emergencyContactName: u.emergencyContactName || '',
          emergencyContactPhone: u.emergencyContactPhone || '',
          hidePhoneFromCopassenger: u.hidePhoneFromCopassenger,
        });
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveMsg('');
    setError('');
    try {
      await api.put('/auth/profile', profileForm);
      await refreshProfile();
      setSaveMsg('Profile and privacy settings saved.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const activeBookings = bookings.filter((b) => !['completed', 'cancelled', 'rejected'].includes(b.bookingStatus));
  const totalSavings = bookings.reduce((sum, b) => sum + Number(b.fareBreakdown?.savingsAmount || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-neutral-900">
              Welcome, {user?.name}
            </h1>
            <StatusBadge status={user?.verificationStatus} />
            {user?.isDemo && (
              <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs font-semibold text-neutral-700">
                Demo Account
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            Gender: <span className="capitalize font-medium">{user?.gender}</span> • Trust Rating:{' '}
            <span className="font-semibold text-neutral-900">{user?.ratingAvg} / 5</span> ({user?.ratingCount} reviews)
          </p>
          <p className="mt-0.5 text-xs text-neutral-500">
            Note: Ratings serve as community trust indicators alongside verification and privacy controls.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/gender-preference"
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
          >
            Gender Preferences
          </Link>
          <Link
            to="/book"
            className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-5 py-2.5 text-sm font-bold text-neutral-900 hover:bg-yellow-500"
          >
            Book a Ride
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Total Bookings</p>
          <p className="mt-1 font-display text-2xl font-bold text-neutral-900">{bookings.length}</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Active Rides</p>
          <p className="mt-1 font-display text-2xl font-bold text-neutral-900">{activeBookings.length}</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-neutral-900 p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Estimated Ride Savings</p>
          <p className="mt-1 font-display text-2xl font-bold text-yellow-400">{formatINR(totalSavings)}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Recent Rides */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-neutral-900">Your Recent Rides</h2>
            <Link to="/history" className="inline-flex items-center gap-1 text-sm font-semibold text-neutral-800 hover:underline">
              <History className="h-4 w-4" />
              View All
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center">
              <MapPin className="mx-auto h-7 w-7 text-neutral-400" />
              <p className="mt-2 text-sm font-medium text-neutral-700">You have not booked any rides yet.</p>
              <Link
                to="/book"
                className="mt-4 inline-block rounded-lg bg-yellow-400 px-4 py-2 text-sm font-bold text-neutral-900"
              >
                Book Your First FairSplit Ride
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <div key={b.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-neutral-900">Booking #{b.id}</span>
                      <StatusBadge status={b.rideMode} />
                      <StatusBadge status={b.bookingStatus} />
                    </div>
                    <span className="font-display text-base font-bold text-neutral-900">
                      {formatINR(b.fareBreakdown.individualFare)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-neutral-700">
                    {b.pickup.name} → {b.destination.name} ({b.fareBreakdown.individualDistanceKm} km)
                  </p>
                  {b.partner && (
                    <p className="mt-1 text-xs text-neutral-500">
                      Co-passenger: {b.partner.name} • Savings: {formatINR(b.fareBreakdown.savingsAmount)}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={`/ride-tracking/${b.id}`}
                      className="rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-yellow-400"
                    >
                      Track Ride
                    </Link>
                    {b.bookingStatus === 'completed' && (
                      <Link
                        to={`/rate/${b.id}`}
                        className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
                      >
                        Rate Driver &amp; Co-Passenger
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Reviews Received */}
          {reviews.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-neutral-900">Recent Feedback About You</h3>
              <div className="mt-3 space-y-2.5">
                {reviews.slice(0, 3).map((rv) => (
                  <div key={rv.id} className="rounded-lg bg-neutral-50 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-neutral-900">{rv.reviewer_name}</span>
                      <StarRating value={rv.rating} size="sm" />
                    </div>
                    {rv.feedback && <p className="mt-1 text-xs text-neutral-600">{rv.feedback}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile, Emergency Contact & Privacy Controls */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-neutral-900" />
              <h2 className="font-display text-lg font-bold text-neutral-900">
                Profile &amp; Privacy Controls
              </h2>
            </div>

            {saveMsg && (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {saveMsg}
              </div>
            )}
            {error && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600">Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600">Phone</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="border-t border-neutral-100 pt-3">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-neutral-700">
                  <PhoneCall className="h-3.5 w-3.5" /> Emergency Contact
                </p>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Contact Name"
                    value={profileForm.emergencyContactName}
                    onChange={(e) => setProfileForm((p) => ({ ...p, emergencyContactName: e.target.value }))}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Emergency Phone"
                    value={profileForm.emergencyContactPhone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, emergencyContactPhone: e.target.value }))}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
                <input
                  type="checkbox"
                  checked={profileForm.hidePhoneFromCopassenger}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, hidePhoneFromCopassenger: e.target.checked }))
                  }
                  className="mt-0.5 h-4 w-4 accent-neutral-900"
                />
                <span className="text-xs leading-relaxed text-neutral-700">
                  <strong className="flex items-center gap-1 text-neutral-900">
                    <Lock className="h-3 w-3" /> Hide my phone number from co-passengers
                  </strong>
                  When enabled, matched passengers only see your name, verification status, and rating.
                </span>
              </label>

              <button
                type="submit"
                className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-bold text-yellow-400 hover:bg-neutral-800"
              >
                Save Profile &amp; Safety Settings
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
