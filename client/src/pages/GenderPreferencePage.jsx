import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, UserCheck, Car } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function GenderPreferencePage() {
  const { user } = useAuth();

  const options = [
    {
      code: 'F-F',
      title: 'Female-to-Female Matching (F-F)',
      audience: 'Female Passengers Only',
      desc: 'Prioritizes and restricts matching strictly to other verified female passengers travelling in the same direction. FairSplit Ride never overrides or changes this selection automatically.',
      badge: 'Highest Comfort',
      allowed: !user || user.gender === 'female',
    },
    {
      code: 'F-M',
      title: 'Female-to-Male Matching (F-M)',
      audience: 'Female Passengers (Explicit Opt-In)',
      desc: 'Only activated when a female passenger manually chooses F-M. Expands the pool to compatible male and female co-passengers to increase match availability.',
      badge: 'Explicit Consent',
      allowed: !user || user.gender === 'female',
    },
    {
      code: 'ANY',
      title: 'Standard Shared Matching (ANY)',
      audience: 'Male / Other Passengers',
      desc: 'Matches with co-passengers on similar routes whose own preference permits sharing (never intrudes on F-F female-only requests).',
      badge: 'Mutual Compatibility',
      allowed: true,
    },
    {
      code: 'SOLO',
      title: 'Individual Ride (Solo)',
      audience: 'All Passengers',
      desc: 'Skips ride sharing altogether or serves as an instant fallback when no compatible co-passenger is available.',
      badge: 'No Waiting',
      allowed: true,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="border-b border-neutral-200 pb-6">
        <div className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-3 py-1 text-xs font-semibold text-yellow-400">
          <ShieldCheck className="h-4 w-4" />
          Gender-Based Safety Architecture
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold text-neutral-900">
          Gender Preference Selection
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Choose how FairSplit Ride filters potential co-passengers. Click any eligible option below to start
          booking with that preference pre-selected.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {options.map((opt) => (
          <div
            key={opt.code}
            className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-yellow-400 px-2.5 py-0.5 font-display text-xs font-extrabold text-neutral-900">
                  {opt.code}
                </span>
                <span className="text-xs font-semibold text-neutral-500">{opt.badge}</span>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold text-neutral-900">{opt.title}</h2>
              <p className="mt-1 text-xs font-semibold text-neutral-500">{opt.audience}</p>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{opt.desc}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-neutral-100">
              {opt.allowed ? (
                <Link
                  to={user ? `/book?pref=${opt.code}` : '/login'}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-bold text-yellow-400 hover:bg-neutral-800"
                >
                  {user ? `Book Ride with ${opt.code}` : 'Log In to Select Preference'}
                </Link>
              ) : (
                <span className="block text-center text-xs font-medium text-neutral-400">
                  Available exclusively for female passenger accounts
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-6 sm:grid-cols-3">
        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-neutral-800" />
          <div className="text-xs">
            <p className="font-bold text-neutral-900">No Auto-Downgrade</p>
            <p className="mt-1 text-neutral-600">F-F requests are never silently switched to F-M or ANY.</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-neutral-800" />
          <div className="text-xs">
            <p className="font-bold text-neutral-900">Mutual Enforcement</p>
            <p className="mt-1 text-neutral-600">Both matched passengers must consent to each other&apos;s preference.</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Car className="mt-0.5 h-5 w-5 shrink-0 text-neutral-800" />
          <div className="text-xs">
            <p className="font-bold text-neutral-900">Instant Solo Fallback</p>
            <p className="mt-1 text-neutral-600">If no F-F match exists, you can immediately book alone.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
