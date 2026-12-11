import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calendar,
  Loader2,
  MapPin,
  MessageSquareText,
  Search,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/StatusBadge';
import ProgressTimeline from '../components/ProgressTimeline';
import LeafletMap from '../components/LeafletMap';

const SAMPLE_IDS = ['JS360-2026-4812', 'JS360-2026-3904', 'JS360-2026-5120', 'JS360-2026-7218'];

export default function TrackComplaintPage() {
  const { trackingId: paramId } = useParams();
  const navigate = useNavigate();

  const [queryId, setQueryId] = useState(paramId || '');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookup = async (idToFetch) => {
    const clean = String(idToFetch || '').trim();
    if (!clean) {
      setError('Please enter a Tracking ID (for example: JS360-2026-4812).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.trackComplaint(clean);
      setComplaint(res.complaint);
    } catch (err) {
      setComplaint(null);
      setError(err.message || 'Complaint not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramId) {
      setQueryId(paramId);
      lookup(paramId);
    }
  }, [paramId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = queryId.trim().toUpperCase();
    if (!clean) {
      setError('Please enter a Tracking ID.');
      return;
    }
    if (clean !== paramId) {
      navigate(`/track/${clean}`);
    } else {
      lookup(clean);
    }
  };

  const latestEvent =
    complaint?.timeline && complaint.timeline.length > 0
      ? complaint.timeline[complaint.timeline.length - 1]
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Search Header */}
      <div className="rounded-3xl bg-gradient-to-br from-civic-900 to-civic-800 p-7 text-white shadow-soft sm:p-10">
        <h1 className="font-display text-3xl font-extrabold">Track Your Complaint</h1>
        <p className="mt-1.5 text-sm text-slate-200">
          Enter your JanSeva 360 Tracking ID to inspect real-time status, assigned department, and
          field officer remarks.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Tracking ID (e.g. JS360-2026-4812)"
              className="w-full rounded-xl border border-white/15 bg-white py-3.5 pl-11 pr-4 font-mono text-sm font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-seva-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-seva-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-seva-500 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Track Status
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-300">
          <span>Quick Demo IDs:</span>
          {SAMPLE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setQueryId(id);
                navigate(`/track/${id}`);
              }}
              className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 font-mono font-semibold text-white transition hover:bg-white/20"
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {complaint && (
        <div className="mt-8 space-y-6">
          {/* Summary Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-civic-50 px-3 py-1 font-mono text-sm font-extrabold text-civic-800">
                    {complaint.trackingId}
                  </span>
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">
                  {complaint.title}
                </h2>
              </div>

              <div className="text-right text-xs text-slate-500">
                <div className="flex items-center gap-1.5 sm:justify-end">
                  <Calendar className="h-3.5 w-3.5" />
                  Submitted{' '}
                  {new Date(complaint.createdAt).toLocaleDateString('en-IN', {
                    dateStyle: 'medium',
                  })}
                </div>
                <p className="mt-1">Reported by {complaint.citizenName}</p>
              </div>
            </div>

            {/* Latest Update Banner */}
            <div className="mt-5 rounded-xl border border-seva-200 bg-seva-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-seva-800">
                <MessageSquareText className="h-4 w-4 text-seva-600" />
                Latest Official Update
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-800">
                {complaint.adminRemarks || latestEvent?.note || 'Complaint is queued for review.'}
              </p>
              {latestEvent?.timestamp && (
                <p className="mt-1 text-xs text-slate-500">
                  Last updated:{' '}
                  {new Date(latestEvent.timestamp).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              )}
            </div>

            {/* Timeline */}
            <div className="mt-7">
              <h3 className="mb-5 font-display text-base font-bold text-slate-900">
                Resolution Progress Timeline
              </h3>
              <ProgressTimeline
                currentStatus={complaint.status}
                timeline={complaint.timeline || []}
              />
            </div>
          </div>

          {/* Details & Evidence Grid */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Complaint Details
              </h3>
              <p className="text-sm leading-relaxed text-slate-700">{complaint.description}</p>

              <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <span className="text-xs text-slate-500">Category</span>
                  <div className="mt-1">
                    <CategoryBadge category={complaint.category} />
                  </div>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Assigned Department</span>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Building2 className="h-4 w-4 text-civic-600" />
                    {complaint.assignedDepartment || 'Pending Assignment'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-xs text-slate-500">Incident Location</span>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                    <MapPin className="h-4 w-4 shrink-0 text-civic-600" />
                    {complaint.location?.address} ({complaint.location?.ward})
                  </p>
                </div>
              </div>

              {complaint.aiInsights?.suggestedDepartment && (
                <div className="flex items-center gap-2 rounded-xl border border-civic-100 bg-civic-50/50 px-4 py-3 text-xs text-civic-800">
                  <Sparkles className="h-4 w-4 shrink-0 text-civic-600" />
                  <span>
                    Smart Triage: {complaint.aiInsights.confidence}% confidence →{' '}
                    <strong>{complaint.aiInsights.suggestedDepartment}</strong>
                  </span>
                </div>
              )}

              {complaint.imageUrl && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Submitted Photo Evidence
                  </h4>
                  <img
                    src={complaint.imageUrl}
                    alt={complaint.title}
                    className="max-h-72 w-full rounded-xl border border-slate-200 object-cover"
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Pinned Location
                </h3>
                <Link
                  to="/map"
                  className="text-xs font-semibold text-civic-600 hover:underline"
                >
                  Open Full Map
                </Link>
              </div>
              <LeafletMap
                mode="view"
                center={[
                  complaint.location?.lat || 28.6315,
                  complaint.location?.lng || 77.2167,
                ]}
                zoom={15}
                complaints={[complaint]}
                activeComplaintId={complaint.id}
                heightClass="h-[340px]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
