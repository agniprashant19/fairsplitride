import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';

export default function RatingReviewPage() {
  const { bookingId } = useParams();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [existingReviews, setExistingReviews] = useState([]);
  const [ratings, setRatings] = useState({});
  const [feedbacks, setFeedbacks] = useState({});
  const [savedIds, setSavedIds] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get(`/bookings/${bookingId}`), api.get(`/reviews/booking/${bookingId}`)])
      .then(([bRes, rRes]) => {
        setBooking(bRes.data.booking);
        setExistingReviews(rRes.data.reviews || []);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [bookingId]);

  const handleSubmit = async (targetUserId) => {
    setError('');
    try {
      const res = await api.post('/reviews', {
        bookingId: Number(bookingId),
        reviewedUserId: targetUserId,
        rating: ratings[targetUserId] || 5,
        feedback: feedbacks[targetUserId] || '',
      });
      setExistingReviews(res.data.reviews || []);
      setSavedIds((prev) => ({ ...prev, [targetUserId]: true }));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (error && !booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center text-sm text-neutral-600">
        Loading review options...
      </div>
    );
  }

  const targets = [
    booking.driver && booking.driver.id !== user?.id
      ? { id: booking.driver.id, name: booking.driver.name, roleLabel: 'Driver' }
      : null,
    booking.partner && booking.partner.id !== user?.id
      ? { id: booking.partner.id, name: booking.partner.name, roleLabel: 'Co-Passenger' }
      : null,
    booking.passenger && booking.passenger.id !== user?.id
      ? { id: booking.passenger.id, name: booking.passenger.name, roleLabel: 'Primary Passenger' }
      : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-2xl font-bold text-neutral-900">
          Rate Your Ride — Booking #{booking.id}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {booking.pickup.name} → {booking.destination.name}
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Ratings act as community trust indicators and update user profile averages; they do not replace verification or safety controls.
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {booking.bookingStatus !== 'completed' ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          This ride is currently <strong>{booking.bookingStatus}</strong>. Ratings unlock once the ride is completed.
          <div className="mt-3">
            <Link
              to={`/ride-tracking/${booking.id}`}
              className="inline-block rounded-lg bg-neutral-900 px-4 py-2 text-xs font-bold text-yellow-400"
            >
              Go to Ride Tracking
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {targets.map((target) => {
            const existing = existingReviews.find(
              (r) => r.reviewer_id === user?.id && r.reviewed_user_id === target.id
            );
            return (
              <div key={target.id} className="rounded-xl border border-neutral-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="rounded bg-yellow-200 px-2 py-0.5 text-[11px] font-bold uppercase text-neutral-900">
                      {target.roleLabel}
                    </span>
                    <h2 className="mt-1.5 font-display text-lg font-bold text-neutral-900">{target.name}</h2>
                  </div>
                  {(savedIds[target.id] || existing) && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Saved
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1.5">
                    Star Rating (1 to 5)
                  </label>
                  <StarRating
                    value={ratings[target.id] ?? existing?.rating ?? 5}
                    onChange={(val) => setRatings((prev) => ({ ...prev, [target.id]: val }))}
                  />
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold uppercase text-neutral-600">
                    Written Feedback (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder={`Share your experience with ${target.name}...`}
                    value={feedbacks[target.id] ?? existing?.feedback ?? ''}
                    onChange={(e) => setFeedbacks((prev) => ({ ...prev, [target.id]: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleSubmit(target.id)}
                  className="mt-4 rounded-lg bg-yellow-400 px-5 py-2 text-sm font-bold text-neutral-900 hover:bg-yellow-500"
                >
                  {existing ? 'Update Rating' : 'Submit Rating'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
