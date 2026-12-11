import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  User,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/StatusBadge';
import LoginPage from './LoginPage';

export default function CitizenDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.getMyComplaints();
        if (active) setComplaints(res.complaints || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load your complaints.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-civic-600" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage defaultPortal="citizen" />;
  }

  const total = complaints.length;
  const pending = complaints.filter((c) =>
    ['Submitted', 'Under Review'].includes(c.status)
  ).length;
  const inProgress = complaints.filter((c) =>
    ['Assigned', 'In Progress'].includes(c.status)
  ).length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Citizen Profile Banner */}
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-civic-900 to-civic-700 p-6 text-white shadow-soft sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-white">
            <User className="h-8 w-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold">{user.name}</h1>
              <span className="rounded-full bg-seva-500/25 px-2.5 py-0.5 text-xs font-semibold text-seva-200">
                Verified Citizen
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-200">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> {user.email}
              </span>
              {user.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {user.phone}
                </span>
              )}
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {user.ward || 'Central Ward'}
              </span>
            </div>
          </div>
        </div>

        <Link
          to="/submit"
          className="inline-flex items-center gap-2 rounded-xl bg-seva-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-seva-500"
        >
          <PlusCircle className="h-4 w-4" />
          Submit New Complaint
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total Submitted',
            value: total,
            icon: FileText,
            style: 'bg-civic-50 text-civic-700',
          },
          {
            label: 'Pending Review',
            value: pending,
            icon: Clock,
            style: 'bg-sky-50 text-sky-700',
          },
          {
            label: 'In Progress',
            value: inProgress,
            icon: Wrench,
            style: 'bg-amber-50 text-amber-700',
          },
          {
            label: 'Resolved',
            value: resolved,
            icon: CheckCircle2,
            style: 'bg-seva-50 text-seva-700',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${kpi.style}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
                  {kpi.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Complaint History */}
      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              My Complaint History
            </h2>
            <p className="text-xs text-slate-500">
              Private view showing only complaints filed under your account
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-civic-600" />
          </div>
        ) : complaints.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500">
              You have not submitted any complaints under this account yet.
            </p>
            <Link
              to="/submit"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-civic-600 px-4 py-2 text-sm font-semibold text-white hover:bg-civic-700"
            >
              Report Your First Issue
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-civic-700">
                      {c.trackingId}
                    </span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                    <CategoryBadge category={c.category} />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {c.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {c.location?.address}
                    </span>
                    <span>
                      Submitted:{' '}
                      {new Date(c.createdAt).toLocaleDateString('en-IN', {
                        dateStyle: 'medium',
                      })}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/track/${c.trackingId}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-civic-200 bg-civic-50 px-4 py-2 text-xs font-bold text-civic-700 transition hover:bg-civic-100"
                >
                  Track Progress <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
