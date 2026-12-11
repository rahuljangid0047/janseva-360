import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Construction,
  Droplets,
  FileCheck2,
  Lightbulb,
  MapPin,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Waves,
} from 'lucide-react';
import { api } from '../services/api';
import { COMPLAINT_CATEGORIES } from '../utils/constants';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/StatusBadge';

const CATEGORY_ICONS = {
  'Road Damage & Potholes': Construction,
  'Garbage & Sanitation': Trash2,
  'Water Leakage': Droplets,
  'Broken Streetlights': Lightbulb,
  'Drainage & Sewage': Waves,
  'Public Infrastructure': Building2,
};

export default function HomePage() {
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    inProgress: 0,
    resolutionRate: 0,
  });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [statsRes, publicRes] = await Promise.all([
          api.getStats(),
          api.getPublicComplaints({ limit: 6 }),
        ]);
        if (!active) return;
        setStats(statsRes);
        setRecent(publicRes.complaints || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const activePending = (stats.pending || 0) + (stats.inProgress || 0);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-civic-900 via-civic-800 to-slate-900 text-white">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-civic-500/20 blur-3xl" />
        <div className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-seva-500/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-seva-300 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Next-Gen Municipal Grievance & Civic Intelligence Portal
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your City, Your Voice,{' '}
              <span className="bg-gradient-to-r from-sky-300 to-seva-400 bg-clip-text text-transparent">
                Your Solution
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              JanSeva 360 empowers citizens to report potholes, sanitation gaps, water leaks, and
              broken streetlights in seconds—with smart department routing, interactive maps, and
              real-time resolution tracking.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/submit"
                className="inline-flex items-center gap-2 rounded-xl bg-seva-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-seva-900/30 transition hover:bg-seva-500"
              >
                Register a Complaint
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Search className="h-4 w-4" />
                Track Complaint
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-seva-400" />
                Instant Unique Tracking ID
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-sky-300" />
                OpenStreetMap Pinning
              </span>
              <span className="flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-seva-400" />
                Live 5-Stage Progress Timeline
              </span>
            </div>
          </div>

          {/* Hero Live Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                    Live Civic Command Pulse
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">
                    City Resolution Overview
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-seva-500/20 px-3 py-1 text-xs font-semibold text-seva-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-seva-400" />
                  Live
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-xs text-slate-300">Total Reports</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-white">
                    {loading ? '—' : stats.total}
                  </p>
                </div>
                <div className="rounded-2xl bg-seva-500/20 p-4">
                  <p className="text-xs text-seva-200">Resolved</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-seva-300">
                    {loading ? '—' : stats.resolved}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-xs text-slate-300">Active / Pending</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-amber-300">
                    {loading ? '—' : activePending}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-xs text-slate-300">Resolution Rate</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-sky-300">
                    {loading ? '—' : `${stats.resolutionRate}%`}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-3 text-xs">
                <span className="text-slate-200">Explore live geo-tagged incidents</span>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-1 font-semibold text-seva-300 hover:text-seva-200"
                >
                  Open Map <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Strip */}
      <section className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Civic Complaints',
              value: stats.total,
              icon: FileCheck2,
              accent: 'bg-civic-50 text-civic-700',
            },
            {
              label: 'Issues Resolved',
              value: stats.resolved,
              icon: CheckCircle2,
              accent: 'bg-seva-50 text-seva-700',
            },
            {
              label: 'Pending & In Progress',
              value: activePending,
              icon: Clock,
              accent: 'bg-amber-50 text-amber-700',
            },
            {
              label: 'Overall Resolution Rate',
              value: `${stats.resolutionRate}%`,
              icon: Activity,
              accent: 'bg-sky-50 text-sky-700',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
                    {loading ? '—' : item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-civic-600">
            Simple & Transparent
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
            How JanSeva 360 Works
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Report civic problems in under a minute and monitor every departmental action until
            resolution.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Report Issue & Drop Pin',
              desc: 'Describe the problem, attach photo evidence, and pin the exact street location on the interactive map.',
              icon: MapPin,
            },
            {
              step: '02',
              title: 'Smart Routing & Tracking ID',
              desc: 'Our Civic AI classifies priority, checks nearby duplicates, recommends the right department, and issues a unique Tracking ID.',
              icon: Sparkles,
            },
            {
              step: '03',
              title: 'Resolve & Verify Progress',
              desc: 'Municipal officers assign field crews and post real-time remarks visible across the 5-stage progress timeline.',
              icon: CheckCircle2,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.step}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-7 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-civic-50 text-civic-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-slate-200">
                    {card.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-slate-900">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complaint Categories */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-seva-600">
                Civic Categories
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
                What Can You Report?
              </h2>
            </div>
            <Link
              to="/submit"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-civic-600 hover:text-civic-700"
            >
              Submit Any Civic Issue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMPLAINT_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.name] || ShieldAlert;
              return (
                <Link
                  key={cat.name}
                  to={`/submit?category=${encodeURIComponent(cat.name)}`}
                  className="group rounded-2xl border border-slate-200/90 bg-slate-50/50 p-6 transition hover:border-civic-300 hover:bg-white hover:shadow-card"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ backgroundColor: cat.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-civic-600" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{cat.description}</p>
                  <p className="mt-3 text-xs font-medium text-civic-700">
                    Routed to: {cat.department}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Public Complaints */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-civic-600">
              Transparency Feed
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
              Recent Public Complaints
            </h2>
          </div>
          <Link
            to="/map"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <MapPin className="h-4 w-4 text-civic-600" />
            View All on Live Map
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recent.map((c) => (
            <div
              key={c.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition hover:shadow-soft"
            >
              {c.imageUrl && (
                <div className="h-40 w-full overflow-hidden bg-slate-100">
                  <img
                    src={c.imageUrl}
                    alt={c.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-civic-700">
                    {c.trackingId}
                  </span>
                  <StatusBadge status={c.status} />
                </div>

                <h3 className="mt-2.5 line-clamp-2 font-display text-base font-bold text-slate-900">
                  {c.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                  {c.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <CategoryBadge category={c.category} />
                  <PriorityBadge priority={c.priority} />
                </div>

                <div className="mt-auto pt-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{c.location?.address}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <Link
                      to={`/track/${c.trackingId}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-civic-600 hover:text-civic-700"
                    >
                      Track Progress <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
