import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenDemoGuide }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/submit', label: 'Submit Complaint', icon: PlusCircle },
    { to: '/track', label: 'Track Complaint', icon: Search },
    { to: '/map', label: 'Live Map', icon: MapPin },
    { to: '/citizen', label: 'Citizen Portal', icon: User },
    { to: '/admin', label: 'Admin Portal', icon: ShieldCheck },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-civic-900 via-civic-700 to-seva-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg font-extrabold tracking-tight text-civic-900">
                JanSeva <span className="text-seva-600">360</span>
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Smart Civic Issue Management
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-civic-50 text-civic-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={onOpenDemoGuide}
            className="inline-flex items-center gap-1.5 rounded-lg border border-seva-200 bg-seva-50 px-3 py-1.5 text-xs font-semibold text-seva-700 transition hover:bg-seva-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Demo Guide
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={user.role === 'admin' ? '/admin' : '/citizen'}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-civic-600" />
                <span>{user.name.split(' ')[0]}</span>
                <span className="rounded bg-civic-100 px-1.5 py-0.5 text-[10px] uppercase text-civic-800">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-civic-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-civic-800"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-civic-50 text-civic-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <hr className="my-2 border-slate-100" />
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenDemoGuide();
              }}
              className="flex items-center gap-2 rounded-lg bg-seva-50 px-3 py-2.5 text-sm font-semibold text-seva-700"
            >
              <Sparkles className="h-4 w-4" />
              Hackathon Demo Guide
            </button>
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.name})
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-civic-900 px-3 py-2.5 text-center text-sm font-semibold text-white"
              >
                Citizen / Admin Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
