import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Filter, Layers, Loader2, MapPin } from 'lucide-react';
import { api } from '../services/api';
import {
  COMPLAINT_CATEGORIES,
  STATUS_COLORS,
  STATUS_STEPS,
} from '../utils/constants';
import LeafletMap from '../components/LeafletMap';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/StatusBadge';

export default function LiveMapPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [colorBy, setColorBy] = useState('status');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getPublicComplaints();
        if (!active) return;
        const list = res.complaints || [];
        setComplaints(list);
        if (list.length > 0) setSelected(list[0]);
      } catch (err) {
        console.error('Failed to load map complaints:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      const catOk = categoryFilter === 'All' || c.category === categoryFilter;
      const stOk = statusFilter === 'All' || c.status === statusFilter;
      return catOk && stOk;
    });
  }, [complaints, categoryFilter, statusFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-50 px-3 py-1 text-xs font-semibold text-civic-700">
            <MapPin className="h-3.5 w-3.5" />
            OpenStreetMap + Leaflet Live View
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
            Live Civic Complaint Map
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Click any color-coded marker to inspect issue details, photo evidence, and status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
            <span className="flex items-center gap-1 px-2.5 text-slate-500">
              <Layers className="h-3.5 w-3.5" /> Color by:
            </span>
            <button
              type="button"
              onClick={() => setColorBy('status')}
              className={`rounded-lg px-3 py-1.5 transition ${
                colorBy === 'status'
                  ? 'bg-civic-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Status
            </button>
            <button
              type="button"
              onClick={() => setColorBy('category')}
              className={`rounded-lg px-3 py-1.5 transition ${
                colorBy === 'category'
                  ? 'bg-civic-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Category
            </button>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-civic-500"
          >
            <option value="All">All Statuses</option>
            {STATUS_STEPS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
          <Filter className="h-3.5 w-3.5" /> Categories:
        </span>
        <button
          type="button"
          onClick={() => setCategoryFilter('All')}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
            categoryFilter === 'All'
              ? 'border-civic-600 bg-civic-600 text-white'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          All ({complaints.length})
        </button>
        {COMPLAINT_CATEGORIES.map((cat) => {
          const count = complaints.filter((c) => c.category === cat.name).length;
          const active = categoryFilter === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => setCategoryFilter(cat.name)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                active
                  ? 'border-civic-600 bg-civic-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: active ? '#ffffff' : cat.color }}
              />
              {cat.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Color Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs">
        <span className="font-semibold text-slate-500">
          Legend ({colorBy === 'status' ? 'Status' : 'Category'}):
        </span>
        {colorBy === 'status'
          ? STATUS_STEPS.map((st) => (
              <span key={st} className="inline-flex items-center gap-1.5 text-slate-700">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[st]?.hex }}
                />
                {st}
              </span>
            ))
          : COMPLAINT_CATEGORIES.map((cat) => (
              <span key={cat.name} className="inline-flex items-center gap-1.5 text-slate-700">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.shortName}
              </span>
            ))}
      </div>

      {/* Main Map + Details Split */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading ? (
            <div className="flex h-[520px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <Loader2 className="h-7 w-7 animate-spin text-civic-600" />
            </div>
          ) : (
            <LeafletMap
              mode="view"
              complaints={filtered}
              colorBy={colorBy}
              activeComplaintId={selected?.id || null}
              onSelectComplaint={(item) => setSelected(item)}
              heightClass="h-[520px]"
            />
          )}
        </div>

        {/* Selected Complaint & List Sidebar */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          {selected ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-extrabold text-civic-700">
                  {selected.trackingId}
                </span>
                <StatusBadge status={selected.status} />
              </div>
              {selected.imageUrl && (
                <img
                  src={selected.imageUrl}
                  alt={selected.title}
                  className="mt-3 h-36 w-full rounded-xl object-cover"
                />
              )}
              <h2 className="mt-3 font-display text-base font-bold text-slate-900">
                {selected.title}
              </h2>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-600">
                {selected.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <CategoryBadge category={selected.category} />
                <PriorityBadge priority={selected.priority} />
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-civic-600" />
                {selected.location?.address}
              </p>
              <Link
                to={`/track/${selected.trackingId}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-civic-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-civic-700"
              >
                Inspect Progress Timeline <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              Select a marker on the map to inspect details.
            </div>
          )}

          <div className="max-h-[250px] overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-3 shadow-card">
            <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Showing {filtered.length} Issue{filtered.length === 1 ? '' : 's'}
            </p>
            <div className="space-y-1.5">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`w-full rounded-xl p-2.5 text-left transition ${
                    selected?.id === item.id
                      ? 'bg-civic-50 ring-1 ring-civic-200'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-civic-700">
                      {item.trackingId}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                    {item.title}
                  </p>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-400">
                  No complaints match the current filters.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
