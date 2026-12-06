import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import { formatINR } from '../utils/locations';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('bookings');
  const [error, setError] = useState('');

  const loadOverview = () => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleToggleVerify = async (user) => {
    const next = user.verificationStatus === 'verified' ? 'pending' : 'verified';
    await api.patch(`/admin/users/${user.id}/verify`, { verificationStatus: next });
    loadOverview();
  };

  const handleReportStatus = async (reportId, status) => {
    await api.patch(`/admin/reports/${reportId}/status`, { status });
    loadOverview();
  };

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-neutral-600">
        Loading Admin Console...
      </div>
    );
  }

  const { stats, users, drivers, bookings, reviews, reports } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-2xl font-bold text-neutral-900">Admin Monitoring Console</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Live database overview of registered users, drivers, shared vs. individual rides, ratings, and safety reports.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Users', value: stats.totalUsers },
          { label: 'Registered Drivers', value: stats.totalDrivers },
          { label: 'Shared Rides', value: stats.sharedRidesCount },
          { label: 'Individual Rides', value: stats.individualRidesCount },
          { label: 'Passenger Savings', value: formatINR(stats.totalPassengerSavings), accent: true },
        ].map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border p-4 ${
              card.accent ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200 bg-white'
            }`}
          >
            <p className={`text-xs font-semibold uppercase ${card.accent ? 'text-neutral-400' : 'text-neutral-500'}`}>
              {card.label}
            </p>
            <p className={`mt-1 font-display text-2xl font-bold ${card.accent ? 'text-yellow-400' : 'text-neutral-900'}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-3">
        {[
          { id: 'bookings', label: `All Bookings (${bookings.length})` },
          { id: 'users', label: `Users (${users.length})` },
          { id: 'drivers', label: `Drivers (${drivers.length})` },
          { id: 'reviews', label: `Ratings & Feedback (${reviews.length})` },
          { id: 'reports', label: `Safety Reports (${reports.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-xs font-bold ${
              tab === t.id
                ? 'bg-neutral-900 text-yellow-400'
                : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'bookings' && (
          <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
            <table className="min-w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-600">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Passenger</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Total / Split</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-bold">#{b.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-neutral-900">{b.passenger.name}</p>
                      {b.partner && <p className="text-neutral-500">Partner: {b.partner.name}</p>}
                    </td>
                    <td className="px-4 py-3">
                      {b.pickup.name} → {b.destination.name}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.rideMode} />
                    </td>
                    <td className="px-4 py-3">
                      <strong>{formatINR(b.fareBreakdown.totalFare)}</strong>
                      {b.rideMode === 'shared' && (
                        <p className="text-neutral-500">
                          A: {formatINR(b.fareBreakdown.individualFare)} / B: {formatINR(b.fareBreakdown.partnerFare)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.bookingStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(tab === 'users' || tab === 'drivers') && (
          <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
            <table className="min-w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email &amp; Role</th>
                  <th className="px-4 py-3">Gender</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {(tab === 'drivers' ? drivers : users).map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-neutral-900">{u.name}</p>
                      {u.vehicleInfo && <p className="text-neutral-500">{u.vehicleInfo}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <p>{u.email}</p>
                      <span className="uppercase font-bold text-neutral-500">{u.role}</span>
                    </td>
                    <td className="px-4 py-3 capitalize">{u.gender}</td>
                    <td className="px-4 py-3">{u.ratingAvg} ★ ({u.ratingCount})</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.verificationStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleVerify(u)}
                        className="rounded border border-neutral-300 px-2.5 py-1 text-[11px] font-semibold hover:bg-neutral-100"
                      >
                        {u.verificationStatus === 'verified' ? 'Set Pending' : 'Verify User'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reviews' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {reviews.map((rv) => (
              <div key={rv.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-neutral-900">
                    {rv.reviewer_name} → {rv.reviewed_user_name}
                  </p>
                  <StarRating value={rv.rating} size="sm" />
                </div>
                <p className="mt-1 text-xs text-neutral-500">Booking #{rv.booking_id}</p>
                {rv.feedback && <p className="mt-2 text-xs text-neutral-700">{rv.feedback}</p>}
              </div>
            ))}
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-3">
            {reports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-600">
                No safety reports submitted yet.
              </div>
            ) : (
              reports.map((rp) => (
                <div key={rp.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-neutral-900">Report #{rp.id}</span>
                      <StatusBadge status={rp.status} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleReportStatus(rp.id, 'reviewed')}
                        className="rounded border border-neutral-300 px-2.5 py-1 text-xs font-semibold hover:bg-neutral-50"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReportStatus(rp.id, 'resolved')}
                        className="rounded bg-neutral-900 px-2.5 py-1 text-xs font-semibold text-yellow-400"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-neutral-700">
                    <strong>Reporter:</strong> {rp.reporter_name} • <strong>Reported:</strong>{' '}
                    {rp.reported_user_name} ({rp.reported_user_role}) • <strong>Reason:</strong> {rp.reason}
                  </p>
                  {rp.details && <p className="mt-1 text-xs text-neutral-600">{rp.details}</p>}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
