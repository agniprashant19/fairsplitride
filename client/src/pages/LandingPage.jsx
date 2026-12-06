import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Route,
  Users,
  IndianRupee,
  CheckCircle2,
  Lock,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs font-semibold text-neutral-800">
              <span className="h-2 w-2 rounded-full bg-yellow-400" />
              Smart Ride Sharing &amp; Dynamic Fare Splitting • Indore Prototype
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
              Your Ride, Your Route, Your Fair Fare.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              FairSplit Ride matches commuters travelling along compatible routes in one vehicle and splits
              the total trip fare strictly in proportion to each passenger&apos;s individual travel distance—with
              explicit Female-to-Female and co-passenger safety preferences.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={user ? '/book' : '/signup'}
                className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-6 py-3 text-sm font-bold text-neutral-900 hover:bg-yellow-500 transition-colors"
              >
                Book Your Ride
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/fare-split"
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                Try Fare Split Model
              </Link>
              {!user && (
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-900"
                >
                  Open Demo Accounts
                </Link>
              )}
            </div>
          </div>

          {/* Transparent Fare Example Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Live Formula Example
                </span>
                <span className="rounded bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-neutral-900">
                  ₹10/km Demo Model
                </span>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-start gap-2.5 rounded-lg bg-neutral-50 p-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-700" />
                  <div>
                    <p className="font-semibold text-neutral-900">Shared Corridor: Indore South → Vijay Nagar</p>
                    <p className="text-xs text-neutral-600">
                      Combined passenger travel = 20 km • Total Ride Fare = ₹200
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-neutral-200 p-3">
                    <p className="text-xs font-medium text-neutral-500">Passenger A (12 km)</p>
                    <p className="mt-1 font-display text-xl font-bold text-neutral-900">₹120</p>
                    <p className="text-[11px] text-neutral-500">(12 / 20) × ₹200</p>
                  </div>
                  <div className="rounded-lg border border-neutral-200 p-3">
                    <p className="text-xs font-medium text-neutral-500">Passenger B (8 km)</p>
                    <p className="mt-1 font-display text-xl font-bold text-neutral-900">₹80</p>
                    <p className="text-[11px] text-neutral-500">(8 / 20) × ₹200</p>
                  </div>
                </div>

                <div className="rounded-lg bg-neutral-900 px-4 py-3 text-xs text-neutral-200">
                  <span className="font-semibold text-yellow-400">Formula: </span>
                  Individual Fare = (Individual Distance ÷ Total Passenger Distance) × Total Fare
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
            How FairSplit Ride Works
          </h2>
          <p className="mt-2 text-sm text-neutral-600 sm:text-base">
            Four structured steps from selecting your Indore route to transparent booking confirmation.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Select Pickup & Drop',
              desc: 'Choose landmarks or drop pins on the OpenStreetMap interface to compute distance and duration.',
            },
            {
              step: '02',
              title: 'Choose Gender Preference',
              desc: 'Female passengers can pick Female-to-Female (F-F), opt into F-M, or choose an Individual Ride.',
            },
            {
              step: '03',
              title: 'Route Compatibility Check',
              desc: 'Our matcher checks travel direction, corridor distance, detour limits, and seat availability.',
            },
            {
              step: '04',
              title: 'Fair Split or Solo Ride',
              desc: 'Accept a compatible match to split costs by distance, or book a solo ride anytime.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl border border-neutral-200 bg-white p-5">
              <span className="inline-block rounded bg-yellow-400 px-2 py-0.5 font-display text-xs font-extrabold text-neutral-900">
                STEP {item.step}
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-neutral-900">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-y border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
            Why Commuters Choose FairSplit
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-neutral-200 bg-white p-6">
              <IndianRupee className="h-6 w-6 text-neutral-900" />
              <h3 className="mt-3 font-display text-lg font-bold text-neutral-900">
                Proportional Fare Fairness
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                Short-distance passengers never subsidize long-distance co-passengers. Every rupee is tied
                directly to your km travelled.
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-6">
              <Route className="h-6 w-6 text-neutral-900" />
              <h3 className="mt-3 font-display text-lg font-bold text-neutral-900">
                Direction-Aware Matching
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                We reject rides going in opposite directions even if both start at the same pickup point,
                keeping detours minimal.
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-6">
              <Users className="h-6 w-6 text-neutral-900" />
              <h3 className="mt-3 font-display text-lg font-bold text-neutral-900">
                Guaranteed Solo Fallback
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                If no compatible sharing partner is available, you can immediately switch to an Individual
                Ride without waiting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-3 py-1 text-xs font-semibold text-yellow-400">
              <ShieldCheck className="h-4 w-4" />
              Safety &amp; Privacy First
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
              Built Around Passenger Consent and Control
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              Your gender preference is never overridden automatically. Personal phone numbers remain hidden
              from co-passengers by default, and ratings serve as community trust indicators alongside
              verification status.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                icon: CheckCircle2,
                title: 'Strict F-F & Explicit F-M',
                desc: 'Female passengers stay in Female-to-Female pools unless they explicitly select F-M.',
              },
              {
                icon: Lock,
                title: 'Phone Privacy Controls',
                desc: 'Mask your contact number from co-passengers directly from your profile settings.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Profiles & Driver Info',
                desc: 'View verification badges, vehicle details, and trust ratings before boarding.',
              },
              {
                icon: Users,
                title: 'Emergency Contact & Reporting',
                desc: 'Store a personal emergency contact and report safety issues directly to Admin.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                  <Icon className="h-5 w-5 text-neutral-900" />
                  <h3 className="mt-2 font-display text-sm font-bold text-neutral-900">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
