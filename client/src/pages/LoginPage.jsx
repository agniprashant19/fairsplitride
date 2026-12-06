import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

export default function LoginPage() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get('/auth/demo-accounts')
      .then((res) => setDemoAccounts(res.data.accounts || []))
      .catch(() => {});
  }, []);

  const redirectAfterLogin = (user) => {
    if (location.state?.from) {
      navigate(location.state.from);
      return;
    }
    if (user.role === 'driver') navigate('/driver/dashboard');
    else if (user.role === 'admin') navigate('/admin/dashboard');
    else navigate('/passenger/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      saveSession(res.data.token, res.data.user);
      redirectAfterLogin(res.data.user);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/demo-login', { email: demoEmail });
      saveSession(res.data.token, res.data.user);
      redirectAfterLogin(res.data.user);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Standard Login Form */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-8 lg:col-span-6">
          <Logo />
          <h1 className="mt-5 font-display text-2xl font-bold text-neutral-900">Sign In</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Access your passenger, driver, or admin workspace.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-neutral-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-neutral-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-bold text-yellow-400 hover:bg-neutral-800 disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Log In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-neutral-600">
            New to FairSplit Ride?{' '}
            <Link to="/signup" className="font-semibold text-neutral-900 underline">
              Create an account
            </Link>
          </p>
        </div>

        {/* College Evaluation Demo Accounts */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-neutral-900">
              Demo Accounts (Evaluation Mode)
            </h2>
            <span className="rounded bg-yellow-300 px-2 py-0.5 text-[11px] font-bold uppercase text-neutral-900">
              Demo Data
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
            Click any seeded demo account below to test Female-to-Female matching, Male/Any matching, Driver
            acceptance, or Admin monitoring immediately.
          </p>

          <div className="mt-4 space-y-2.5">
            {demoAccounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin(acc.email)}
                className="flex w-full items-center justify-between rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-left hover:border-neutral-900 transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-neutral-900">{acc.name}</p>
                  <p className="text-xs text-neutral-500">
                    {acc.email} • {acc.gender} • {acc.role}
                  </p>
                </div>
                <span className="rounded bg-yellow-400 px-2.5 py-1 text-xs font-bold text-neutral-900">
                  Enter
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
