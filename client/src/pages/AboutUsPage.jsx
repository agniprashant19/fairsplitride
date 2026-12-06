import { Link } from 'react-router-dom';
import { Route, ShieldCheck, Calculator, Database, User, Phone, Mail } from 'lucide-react';

export default function AboutUsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="border-b border-neutral-200 pb-6">
        <span className="rounded bg-yellow-400 px-2.5 py-0.5 text-xs font-bold uppercase text-neutral-900">
          Project Overview
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-neutral-900">
          About FairSplit Ride
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-base">
          FairSplit Ride is a student-built smart ride-sharing prototype designed to solve two everyday urban
          commute issues: paying unfairly split shared fares and feeling unsafe when matched randomly without
          route or gender compatibility controls.
        </p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <Route className="h-5 w-5 text-neutral-900" />
          <h2 className="mt-3 font-display text-lg font-bold text-neutral-900">
            1. Route Compatibility Matching
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Rather than matching commuters solely by pickup proximity, FairSplit Ride evaluates vector
            direction cosine, corridor overlap, detour distance limits, and available seats. Rides going in
            opposite directions are automatically filtered out.
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <Calculator className="h-5 w-5 text-neutral-900" />
          <h2 className="mt-3 font-display text-lg font-bold text-neutral-900">
            2. Distance-Proportional Fair Fare
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Using the formula <code>(Individual Distance / Total Passenger Distance) × Total Fare</code>, a
            passenger travelling 8 km pays less than a co-passenger travelling 12 km on the same trip.
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <ShieldCheck className="h-5 w-5 text-neutral-900" />
          <h2 className="mt-3 font-display text-lg font-bold text-neutral-900">
            3. Consent-Based Gender Safety
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Female passengers default to Female-to-Female (F-F) pools and are only matched with male
            passengers when they explicitly select F-M. Phone privacy toggles, verification badges, emergency
            contacts, and safety reporting are built in.
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <Database className="h-5 w-5 text-neutral-900" />
          <h2 className="mt-3 font-display text-lg font-bold text-neutral-900">
            4. Honest Academic Architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Built with React, Tailwind CSS, Leaflet + OpenStreetMap, Express.js, JWT + bcrypt, and Node&apos;s
            built-in SQLite database (`node:sqlite`). Simulated route matching and simulated ride progress are
            explicitly labeled wherever external paid APIs are not connected.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-neutral-200 bg-neutral-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded bg-neutral-900 px-2.5 py-0.5 text-xs font-bold uppercase text-yellow-400">
              Founder &amp; Contact
            </span>
            <h2 className="mt-2.5 flex items-center gap-2 font-display text-xl font-bold text-neutral-900">
              <User className="h-5 w-5" /> Prashant Agnihotri
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Founder &amp; Creator — FairSplit Ride
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <a
              href="tel:7489445294"
              className="flex items-center gap-2 font-medium text-neutral-800 hover:text-neutral-950"
            >
              <Phone className="h-4 w-4 text-neutral-700" />
              7489445294
            </a>
            <a
              href="mailto:prashantagnihotri1904@gmail.com"
              className="flex items-center gap-2 font-medium text-neutral-800 hover:text-neutral-950"
            >
              <Mail className="h-4 w-4 text-neutral-700" />
              prashantagnihotri1904@gmail.com
            </a>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-neutral-900 p-6 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-yellow-400">Ready to test the workflow?</h3>
          <p className="mt-1 text-sm text-neutral-300">
            Try the interactive Indore demo with pre-seeded passengers, driver, and admin accounts.
          </p>
        </div>
        <Link
          to="/login"
          className="rounded-lg bg-yellow-400 px-5 py-2.5 text-sm font-bold text-neutral-900 hover:bg-yellow-500"
        >
          Launch Demo Login
        </Link>
      </div>
    </div>
  );
}
