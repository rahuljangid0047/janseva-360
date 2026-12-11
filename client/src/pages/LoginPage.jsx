import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, ShieldCheck, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ defaultPortal = 'citizen' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [portal, setPortal] = useState(defaultPortal); // 'citizen' | 'admin'
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    ward: 'Connaught Place Ward 12',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = (type) => {
    setError('');
    if (type === 'admin') {
      setPortal('admin');
      setMode('login');
      setForm((prev) => ({
        ...prev,
        email: 'admin@janseva.gov.in',
        password: 'Admin@360',
      }));
    } else {
      setPortal('citizen');
      setMode('login');
      setForm((prev) => ({
        ...prev,
        email: 'aarav@janseva.demo',
        password: 'Citizen@123',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (portal === 'citizen' && mode === 'register') {
        await register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          ward: form.ward,
          password: form.password,
        });
        navigate('/citizen');
      } else {
        const loggedUser = await login(form.email, form.password, portal);
        navigate(loggedUser.role === 'admin' ? '/admin' : '/citizen');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-soft sm:p-8">
        {/* Portal Switcher */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setPortal('citizen');
              setError('');
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              portal === 'citizen'
                ? 'bg-white text-civic-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Citizen Portal
          </button>
          <button
            type="button"
            onClick={() => {
              setPortal('admin');
              setMode('login');
              setError('');
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              portal === 'admin'
                ? 'bg-white text-civic-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </button>
        </div>

        <div className="mt-6 text-center">
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            {portal === 'admin'
              ? 'Municipal Admin Sign In'
              : mode === 'register'
              ? 'Create Citizen Account'
              : 'Citizen Portal Sign In'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {portal === 'admin'
              ? 'Authorized access to manage departments, statuses, and analytics'
              : 'Monitor your submitted complaints and resolution updates'}
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {portal === 'citizen' && mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-civic-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Ward / Area
                  </label>
                  <input
                    type="text"
                    value={form.ward}
                    onChange={(e) => setForm({ ...form, ward: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-civic-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={
                portal === 'admin' ? 'admin@janseva.gov.in' : 'aarav@janseva.demo'
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Password *
            </label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-civic-900 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-civic-800 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'register' ? (
              <UserPlus className="h-4 w-4" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            {mode === 'register' ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {/* Demo Quick Fill */}
        <div className="mt-6 rounded-2xl border border-seva-200 bg-seva-50/70 p-4">
          <p className="text-xs font-bold text-seva-800">Hackathon Demo Quick-Fill</p>
          <p className="mt-1 text-[11px] text-slate-600">
            {portal === 'admin'
              ? 'Admin: admin@janseva.gov.in / Admin@360'
              : 'Citizen: aarav@janseva.demo / Citizen@123'}
          </p>
          <button
            type="button"
            onClick={() => fillDemo(portal)}
            className="mt-2.5 w-full rounded-lg border border-seva-300 bg-white py-1.5 text-xs font-bold text-seva-700 transition hover:bg-seva-100"
          >
            Fill Demo {portal === 'admin' ? 'Admin' : 'Citizen'} Credentials
          </button>
        </div>

        {portal === 'citizen' && (
          <p className="mt-5 text-center text-xs text-slate-500">
            {mode === 'login' ? (
              <>
                New to JanSeva 360?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-bold text-civic-600 hover:underline"
                >
                  Register as Citizen
                </button>
              </>
            ) : (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="font-bold text-civic-600 hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
