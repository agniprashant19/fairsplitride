import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, User } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-neutral-900 text-yellow-400'
        : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
    }`;

  const dashboardPath =
    user?.role === 'driver'
      ? '/driver/dashboard'
      : user?.role === 'admin'
      ? '/admin/dashboard'
      : '/passenger/dashboard';

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {!user && (
            <>
              <NavLink to="/" className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/fare-split" className={navLinkClass}>
                Fare Split Calculator
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
            </>
          )}

          {user?.role === 'passenger' && (
            <>
              <NavLink to="/passenger/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/book" className={navLinkClass}>
                Book a Ride
              </NavLink>
              <NavLink to="/fare-split" className={navLinkClass}>
                Fare Split
              </NavLink>
              <NavLink to="/history" className={navLinkClass}>
                History
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
            </>
          )}

          {user?.role === 'driver' && (
            <>
              <NavLink to="/driver/dashboard" className={navLinkClass}>
                Driver Console
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                Admin Console
              </NavLink>
              <NavLink to="/book" className={navLinkClass}>
                Book Test Ride
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-yellow-500 transition-colors"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to={dashboardPath}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
              >
                <User className="h-4 w-4 text-neutral-600" />
                <span className="max-w-[140px] truncate">{user.name}</span>
                <span className="rounded bg-yellow-300 px-1.5 py-0.5 text-[11px] font-bold uppercase text-neutral-900">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-lg p-2 text-neutral-700 hover:bg-neutral-100 md:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-neutral-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {!user && (
              <>
                <NavLink to="/" onClick={() => setOpen(false)} className={navLinkClass}>
                  Home
                </NavLink>
                <NavLink to="/fare-split" onClick={() => setOpen(false)} className={navLinkClass}>
                  Fare Split Calculator
                </NavLink>
                <NavLink to="/about" onClick={() => setOpen(false)} className={navLinkClass}>
                  About Us
                </NavLink>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-center text-sm font-semibold text-neutral-900"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setOpen(false)}
                    className="rounded-lg bg-yellow-400 px-3 py-2 text-center text-sm font-semibold text-neutral-900"
                  >
                    Sign Up
                  </Link>
                </div>
              </>
            )}

            {user?.role === 'passenger' && (
              <>
                <NavLink to="/passenger/dashboard" onClick={() => setOpen(false)} className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/book" onClick={() => setOpen(false)} className={navLinkClass}>
                  Book a Ride
                </NavLink>
                <NavLink to="/fare-split" onClick={() => setOpen(false)} className={navLinkClass}>
                  Fare Split
                </NavLink>
                <NavLink to="/history" onClick={() => setOpen(false)} className={navLinkClass}>
                  Booking History
                </NavLink>
                <NavLink to="/about" onClick={() => setOpen(false)} className={navLinkClass}>
                  About Us
                </NavLink>
              </>
            )}

            {user?.role === 'driver' && (
              <>
                <NavLink to="/driver/dashboard" onClick={() => setOpen(false)} className={navLinkClass}>
                  Driver Console
                </NavLink>
                <NavLink to="/about" onClick={() => setOpen(false)} className={navLinkClass}>
                  About Us
                </NavLink>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <NavLink to="/admin/dashboard" onClick={() => setOpen(false)} className={navLinkClass}>
                  Admin Console
                </NavLink>
                <NavLink to="/book" onClick={() => setOpen(false)} className={navLinkClass}>
                  Book Test Ride
                </NavLink>
                <NavLink to="/about" onClick={() => setOpen(false)} className={navLinkClass}>
                  About Us
                </NavLink>
              </>
            )}

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold text-neutral-800"
              >
                <LogOut className="h-4 w-4" />
                Logout ({user.name})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
