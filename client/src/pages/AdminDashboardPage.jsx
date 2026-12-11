import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Filter,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  COMPLAINT_CATEGORIES,
  DEPARTMENTS,
  STATUS_STEPS,
} from '../utils/constants';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/StatusBadge';
import LoginPage from './LoginPage';

export default function AdminDashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();

  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  // Modal state
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [editForm, setEditForm] = useState({
    status: 'Submitted',
    assignedDepartment: '',
    priority: 'Medium',
    adminRemarks: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const fetchData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    setError('');
    try {
      const [listRes, analyticsRes] = await Promise.all([
        api.getAdminComplaints({
          search,
          category: categoryFilter,
          status: statusFilter,
          date: dateFilter,
        }),
        api.getAdminAnalytics(),
      ]);
      setComplaints(listRes.complaints || []);
      setAnalytics(analyticsRes);
    } catch (err) {
      setError(err.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [user, search, categoryFilter, statusFilter, dateFilter]);

  useEffect(() => {
    if (user?.role === 'admin') {
      const timer = setTimeout(fetchData, 200);
      return () => clearTimeout(timer);
    } else {
      setLoading(false);
    }
  }, [user, fetchData]);

  const openManageModal = (item) => {
    setActiveComplaint(item);
    setEditForm({
      status: item.status,
      assignedDepartment: item.assignedDepartment || DEPARTMENTS[0],
      priority: item.priority || 'Medium',
      adminRemarks: item.adminRemarks || '',
    });
    setSaveMessage('');
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!activeComplaint) return;
    setSaving(true);
    setSaveMessage('');
    try {
      const res = await api.updateAdminComplaint(activeComplaint.id, editForm);
      setActiveComplaint(res.complaint);
      setSaveMessage('Complaint updated & timeline recorded.');
      await fetchData();
    } catch (err) {
      setError(err.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-civic-600" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage defaultPortal="admin" />;
  }

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-amber-200 bg-white p-8 shadow-soft">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Admin Authorization Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You are currently signed in as citizen <strong>{user.email}</strong>. Sign out to
            access the Municipal Admin Command Center.
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-6 rounded-xl bg-civic-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-civic-800"
          >
            Switch to Admin Account
          </button>
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    resolutionRate: 0,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-civic-900 via-civic-800 to-slate-900 p-6 text-white shadow-soft sm:p-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-seva-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Municipal Command & Control Center
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            Admin Grievance Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Signed in as {user.name} ({user.email}) • Overall Resolution Rate:{' '}
            <strong className="text-seva-300">{summary.resolutionRate}%</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={fetchData}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Strip */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total Complaints',
            value: summary.total,
            icon: FileText,
            style: 'bg-civic-50 text-civic-700',
          },
          {
            label: 'Pending Triage',
            value: summary.pending,
            icon: Clock,
            style: 'bg-sky-50 text-sky-700',
          },
          {
            label: 'Assigned / In Progress',
            value: summary.inProgress,
            icon: Wrench,
            style: 'bg-amber-50 text-amber-700',
          },
          {
            label: 'Resolved Issues',
            value: summary.resolved,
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

      {/* Analytics Charts */}
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-slate-900">
            14-Day Complaint & Resolution Trend
          </h2>
          <p className="text-xs text-slate-500">
            Daily newly submitted complaints vs resolved tickets
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="submitted"
                  name="Submitted"
                  stroke="#1D4ED8"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#059669"
                  fill="#D1FAE5"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-slate-900">
            Category Volume & Resolution Breakdown
          </h2>
          <p className="text-xs text-slate-500">
            Active vs resolved complaints across municipal departments
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.byCategory || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="active" name="Active / Pending" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Search & Filters + Table */}
      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Complaint Management Queue
            </h2>
            <p className="text-xs text-slate-500">
              Assign departments, update statuses, inspect photos, and add official remarks
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {complaints.length} Result{complaints.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Filters Row */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Tracking ID, title, citizen, or address..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-civic-500"
          >
            <option value="All">All Categories</option>
            {COMPLAINT_CATEGORIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-civic-500"
          >
            <option value="All">All Statuses</option>
            {STATUS_STEPS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-civic-500"
            />
            {(search || categoryFilter !== 'All' || statusFilter !== 'All' || dateFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('All');
                  setStatusFilter('All');
                  setDateFilter('');
                }}
                title="Clear filters"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Filter className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="mt-5 overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-civic-600" />
            </div>
          ) : complaints.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No complaints match your search or filter criteria.
            </p>
          ) : (
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Tracking ID</th>
                  <th className="py-3 pr-4">Complaint & Location</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Department</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 align-top">
                      <span className="font-mono text-xs font-bold text-civic-700">
                        {c.trackingId}
                      </span>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {new Date(c.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </td>
                    <td className="max-w-xs py-3.5 pr-4 align-top">
                      <p className="font-semibold text-slate-900">{c.title}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {c.citizenName} • {c.location?.address}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 align-top">
                      <div className="flex flex-col items-start gap-1">
                        <CategoryBadge category={c.category} />
                        <PriorityBadge priority={c.priority} />
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 align-top text-xs font-medium text-slate-700">
                      {c.assignedDepartment || 'Unassigned'}
                    </td>
                    <td className="py-3.5 pr-4 align-top">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3.5 text-right align-top">
                      <button
                        type="button"
                        onClick={() => openManageModal(c)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-civic-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-civic-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Manage Complaint Modal */}
      {activeComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-civic-700">
                    {activeComplaint.trackingId}
                  </span>
                  <StatusBadge status={activeComplaint.status} />
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                  {activeComplaint.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveComplaint(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-12">
              {/* Details Column */}
              <div className="space-y-4 md:col-span-6">
                {activeComplaint.imageUrl && (
                  <img
                    src={activeComplaint.imageUrl}
                    alt={activeComplaint.title}
                    className="h-44 w-full rounded-xl border border-slate-200 object-cover"
                  />
                )}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{activeComplaint.description}</p>
                </div>

                <div className="space-y-1.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                  <p>
                    <strong>Citizen:</strong> {activeComplaint.citizenName} (
                    {activeComplaint.citizenPhone})
                  </p>
                  <p>
                    <strong>Email:</strong> {activeComplaint.citizenEmail}
                  </p>
                  <p className="flex items-start gap-1">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-civic-600" />
                    <span>
                      {activeComplaint.location?.address} ({activeComplaint.location?.lat},{' '}
                      {activeComplaint.location?.lng})
                    </span>
                  </p>
                </div>
              </div>

              {/* Action Form Column */}
              <form onSubmit={handleSaveUpdate} className="space-y-4 md:col-span-6">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Assign Department
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <select
                      value={editForm.assignedDepartment}
                      onChange={(e) =>
                        setEditForm({ ...editForm, assignedDepartment: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-civic-500"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Complaint Status
                    </label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-civic-500"
                    >
                      {STATUS_STEPS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Priority Level
                    </label>
                    <select
                      value={editForm.priority}
                      onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-civic-500"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Official Admin Remarks (Visible to Citizen)
                  </label>
                  <textarea
                    rows={4}
                    value={editForm.adminRemarks}
                    onChange={(e) =>
                      setEditForm({ ...editForm, adminRemarks: e.target.value })
                    }
                    placeholder="e.g. Sanitation truck #04 dispatched and waste cleared."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500"
                  />
                </div>

                {saveMessage && (
                  <div className="flex items-center gap-2 rounded-xl border border-seva-200 bg-seva-50 px-3.5 py-2.5 text-xs font-semibold text-seva-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{saveMessage}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveComplaint(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-civic-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-civic-700 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Save & Update Citizen Timeline
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
