import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldAlert, PhoneCall, Flag, Star, Play, Info } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RouteMap from '../components/RouteMap';
import StatusBadge from '../components/StatusBadge';
import { formatINR } from '../utils/locations';

const STAGES = [
  { key: 'confirmed', label: 'Booking Confirmed' },
  { key: 'driver_accepted', label: 'Driver Accepted' },
  { key: 'arriving', label: 'Cab Arriving' },
  { key: 'in_progress', label: 'Ride In Progress' },
  { key: 'completed', label: 'Ride Completed' },
];

export default function RideTrackingPage() {
  const { bookingId } = useParams();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [emergency, setEmergency] = useState(null);
  const [error, setError] = useState('');
  const [advancing, setAdvancing] = useState(false);

  // Report user modal state
  const [reportTargetId, setReportTargetId] = useState('');
  const [reportReason, setReportReason] = useState('Safety Concern');
  const [reportDetails, setReportDetails] = useState('');
  const [reportMsg, setReportMsg] = useState('');

  const loadData = () => {
    Promise.all([api.get(`/bookings/${bookingId}`), api.get('/safety/emergency-info')])
      .then(([bRes, eRes]) => {
        const b = bRes.data.booking;
        setBooking(b);
        setEmergency(eRes.data);
        if (!reportTargetId) {
          if (b.driver?.id && b.driver.id !== user?.id) setReportTargetId(String(b.driver.id));
          else if (b.partner?.id && b.partner.id !== user?.id) setReportTargetId(String(b.partner.id));
        }
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  useEffect(() => {
    loadData();
  }, [bookingId]);

  const handleAdvanceSimulation = async () => {
    setAdvancing(true);
    setError('');
    try {
      const res = await api.patch(`/bookings/${bookingId}/simulate-progress`);
      setBooking(res.data.booking);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAdvancing(false);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setReportMsg('');
    try {
      const res = await api.post('/safety/report', {
        reportedUserId: Number(reportTargetId),
        bookingId: booking.id,
        reason: reportReason,
        details: reportDetails,
      });
      setReportMsg(res.data.message);
      setReportDetails('');
    } catch (err) {
      setReportMsg(getErrorMessage(err));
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
        Loading ride tracking...
      </div>
    );
  }

  const currentStageIndex = STAGES.findIndex((s) => s.key === booking.bookingStatus);
  const reportableUsers = [
    booking.driver && booking.driver.id !== user?.id
      ? { id: booking.driver.id, label: `Driver: ${booking.driver.name}` }
      : null,
    booking.partner && booking.partner.id !== user?.id
      ? { id: booking.partner.id, label: `Co-Passenger: ${booking.partner.name}` }
      : null,
    booking.passenger && booking.passenger.id !== user?.id
      ? { id: booking.passenger.id, label: `Passenger: ${booking.passenger.name}` }
      : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-neutral-900">
              Ride Tracking — Booking #{booking.id}
            </h1>
            <StatusBadge status={booking.bookingStatus} />
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            {booking.pickup.name} → {booking.destination.name} • Fare:{' '}
            <strong>{formatINR(booking.fareBreakdown.individualFare)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {booking.bookingStatus !== 'completed' && booking.bookingStatus !== 'cancelled' && (
            <button
              type="button"
              disabled={advancing}
              onClick={handleAdvanceSimulation}
              className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-bold text-neutral-900 hover:bg-yellow-500 disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              {advancing ? 'Updating...' : 'Advance Simulated Ride Progress'}
            </button>
          )}
          {booking.bookingStatus === 'completed' && (
            <Link
              to={`/rate/${booking.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-bold text-yellow-400"
            >
              <Star className="h-4 w-4" />
              Rate Ride &amp; Co-Passenger
            </Link>
          )}
        </div>
      </div>

      {/* Clear Simulated Tracking Notice */}
      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Simulated Ride Progress (Demo Mode):</strong> Real-time GPS hardware tracking is not connected.
          Progress steps and vehicle marker position ({booking.progressPct}%) are simulated cleanly for demonstration.
        </span>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <RouteMap
            pickup={booking.pickup}
            destination={booking.destination}
            partnerPickup={booking.partner?.pickup || null}
            partnerDestination={booking.partner?.destination || null}
            progressPct={booking.progressPct}
            heightClass="h-[380px]"
          />

          {/* Stepper */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-neutral-900">Simulated Trip Stages</h2>
              <span className="text-xs font-bold text-neutral-700">{booking.progressPct}% Complete</span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-5">
              {STAGES.map((stage, idx) => {
                const done = currentStageIndex >= idx;
                return (
                  <div
                    key={stage.key}
                    className={`rounded-lg border p-2.5 text-xs ${
                      done
                        ? 'border-neutral-900 bg-neutral-900 text-yellow-400 font-semibold'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-500'
                    }`}
                  >
                    <p className="text-[10px] opacity-75">Step {idx + 1}</p>
                    <p className="mt-0.5">{stage.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Safety, Emergency Contact & Report User */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-neutral-900">
              <PhoneCall className="h-4 w-4 text-neutral-900" />
              Safety &amp; Emergency Support
            </h2>
            {emergency && (
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="rounded-lg bg-neutral-50 p-3">
                  <p className="font-bold text-neutral-900">Your Personal Emergency Contact</p>
                  <p className="mt-0.5 text-neutral-700">
                    {emergency.personalEmergencyContact.name} — {emergency.personalEmergencyContact.phone}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {emergency.nationalEmergencyHelplines.map((h) => (
                    <div key={h.number} className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-center">
                      <p className="font-display text-base font-extrabold text-red-700">{h.number}</p>
                      <p className="text-[10px] font-medium text-red-900">{h.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {reportableUsers.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-neutral-900">
                <Flag className="h-4 w-4 text-red-600" />
                Report Safety or Conduct Issue
              </h2>
              {reportMsg && (
                <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-800">
                  {reportMsg}
                </div>
              )}
              <form onSubmit={handleSubmitReport} className="mt-3 space-y-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600">
                    Person to Report
                  </label>
                  <select
                    value={reportTargetId}
                    onChange={(e) => setReportTargetId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    {reportableUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600">Reason</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Safety Concern">Safety Concern</option>
                    <option value="Route Deviation">Unexplained Route Deviation</option>
                    <option value="Inappropriate Behaviour">Inappropriate Behaviour</option>
                    <option value="Fare Dispute">Fare Dispute</option>
                  </select>
                </div>
                <div>
                  <textarea
                    rows={2}
                    placeholder="Optional details for Admin Trust & Safety review..."
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <ShieldAlert className="h-4 w-4" />
                  Submit Report to Admin
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
