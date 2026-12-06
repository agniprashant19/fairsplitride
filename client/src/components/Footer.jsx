import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo darkBg />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-400">
              FairSplit Ride is a smart ride-sharing and dynamic fare-splitting prototype designed to make
              daily commuting affordable, transparent, and safety-conscious through route compatibility
              matching and gender-preference controls.
            </p>
            <p className="mt-3 text-xs text-neutral-500">
              Academic Prototype • Simulated route matching &amp; demonstration fare model (₹10/km base rate).
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/book" className="hover:text-yellow-400">
                  Book a Ride
                </Link>
              </li>
              <li>
                <Link to="/gender-preference" className="hover:text-yellow-400">
                  Gender Preferences
                </Link>
              </li>
              <li>
                <Link to="/fare-split" className="hover:text-yellow-400">
                  Fair Fare Calculator
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-yellow-400">
                  About Us &amp; Architecture
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Founder &amp; Contact</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="font-semibold text-white">Prashant Agnihotri</li>
              <li>
                <a href="tel:7489445294" className="hover:text-yellow-400">
                  +91 7489445294
                </a>
              </li>
              <li>
                <a href="mailto:prashantagnihotri1904@gmail.com" className="break-all hover:text-yellow-400">
                  prashantagnihotri1904@gmail.com
                </a>
              </li>
              <li className="pt-1 text-xs text-neutral-400">Emergency: 112 • Women Helpline: 1091</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} FairSplit Ride • Founded by Prashant Agnihotri. Built with React,
            Express, SQLite &amp; Leaflet.
          </p>
          <p>Ratings act as trust indicators, alongside verification and privacy controls.</p>
        </div>
      </div>
    </footer>
  );
}
