import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Crosshair,
  ImagePlus,
  Loader2,
  MapPin,
  Sparkles,
  Upload,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  COMPLAINT_CATEGORIES,
  DEFAULT_MAP_CENTER,
  PRESET_LOCATIONS,
} from '../utils/constants';
import LeafletMap from '../components/LeafletMap';

export default function SubmitComplaintPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedCategory = searchParams.get('category') || '';

  const [form, setForm] = useState({
    citizenName: user?.name || '',
    citizenEmail: user?.email || '',
    citizenPhone: user?.phone || '',
    title: '',
    description: '',
    category: COMPLAINT_CATEGORIES.some((c) => c.name === preselectedCategory)
      ? preselectedCategory
      : COMPLAINT_CATEGORIES[0].name,
    priority: '',
    address: PRESET_LOCATIONS[0].address,
    ward: PRESET_LOCATIONS[0].ward,
    lat: DEFAULT_MAP_CENTER[0],
    lng: DEFAULT_MAP_CENTER[1],
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        citizenName: prev.citizenName || user.name || '',
        citizenEmail: prev.citizenEmail || user.email || '',
        citizenPhone: prev.citizenPhone || user.phone || '',
      }));
    }
  }, [user]);

  // Debounced Smart AI analysis (categorization, priority, department, duplicate check)
  useEffect(() => {
    if (form.title.trim().length < 4 && form.description.trim().length < 10) {
      setAiResult(null);
      return;
    }

    const timer = setTimeout(async () => {
      setAiLoading(true);
      try {
        const res = await api.analyzeComplaint({
          title: form.title,
          description: form.description,
          category: form.category,
          lat: form.lat,
          lng: form.lng,
        });
        setAiResult(res);
      } catch {
        // Non-blocking smart helper
      } finally {
        setAiLoading(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [form.title, form.description, form.category, form.lat, form.lng]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be under 5 MB.');
      return;
    }
    setError('');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setForm((prev) => ({
          ...prev,
          lat,
          lng,
          address: prev.address || `GPS Coordinates (${lat}, ${lng})`,
        }));
      },
      () => {
        setError('Could not access GPS location. Please click on the map to pin your issue.');
      }
    );
  };

  const handleApplyAiSuggestion = () => {
    if (!aiResult) return;
    setForm((prev) => ({
      ...prev,
      category: aiResult.suggestedCategory,
      priority: aiResult.suggestedPriority,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.citizenName.trim() || !form.citizenEmail.trim() || !form.citizenPhone.trim()) {
      setError('Please fill in your name, email, and phone number.');
      return;
    }
    if (form.title.trim().length < 5) {
      setError('Complaint title must be at least 5 characters.');
      return;
    }
    if (form.description.trim().length < 15) {
      setError('Please describe the civic issue in at least 15 characters.');
      return;
    }
    if (!form.address.trim()) {
      setError('Please enter a street address or landmark.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('citizenName', form.citizenName.trim());
      fd.append('citizenEmail', form.citizenEmail.trim());
      fd.append('citizenPhone', form.citizenPhone.trim());
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('category', form.category);
      if (form.priority) fd.append('priority', form.priority);
      fd.append('address', form.address.trim());
      fd.append('ward', form.ward.trim() || 'Central Ward');
      fd.append('lat', String(form.lat));
      fd.append('lng', String(form.lng));
      if (imageFile) {
        fd.append('image', imageFile);
      } else if (imagePreview && imagePreview.startsWith('/uploads/')) {
        fd.append('sampleImage', imagePreview);
      }

      const res = await api.submitComplaint(fd);
      setSubmittedData(res);
    } catch (err) {
      setError(err.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedData) {
    const trackingId = submittedData.trackingId;
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-seva-200 bg-white p-8 text-center shadow-soft sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-seva-50 text-seva-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-extrabold text-slate-900">
            Complaint Registered Successfully!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your civic issue has been logged and queued for{' '}
            <strong className="text-slate-900">
              {submittedData.complaint?.aiInsights?.suggestedDepartment ||
                submittedData.complaint?.assignedDepartment}
            </strong>
            .
          </p>

          <div className="mx-auto mt-7 max-w-md rounded-2xl border-2 border-dashed border-civic-300 bg-civic-50/70 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-civic-700">
              Your Unique Tracking ID
            </p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-mono text-2xl font-extrabold tracking-wide text-civic-900 sm:text-3xl">
                {trackingId}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(trackingId);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="rounded-lg border border-civic-200 bg-white p-2 text-civic-700 hover:bg-civic-100"
                title="Copy Tracking ID"
              >
                {copied ? <Check className="h-4 w-4 text-seva-600" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Save this ID to monitor department assignment and live repair updates.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/track/${trackingId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-civic-700"
            >
              Track Complaint Progress <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <MapPin className="h-4 w-4 text-civic-600" />
              View on Live Map
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedData(null);
                setForm((prev) => ({
                  ...prev,
                  title: '',
                  description: '',
                  priority: '',
                }));
                setImageFile(null);
                setImagePreview('');
              }}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-50 px-3 py-1 text-xs font-semibold text-civic-700">
          <Sparkles className="h-3.5 w-3.5" />
          Smart AI Triage & Geo-Tagged Submission
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
          Register a Civic Complaint
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide issue details, upload a photo, and click the map to mark the exact location.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        {/* Left Form Fields */}
        <div className="space-y-6 lg:col-span-7">
          {/* Citizen Details */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Citizen Contact Information
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.citizenName}
                  onChange={(e) => setForm({ ...form, citizenName: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.citizenEmail}
                  onChange={(e) => setForm({ ...form, citizenEmail: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.citizenPhone}
                  onChange={(e) => setForm({ ...form, citizenPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                />
              </div>
            </div>
          </div>

          {/* Issue Details */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. Complaint Details & Photo Evidence
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Complaint Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Overflowing garbage dump near market intersection"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Detailed Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the severity, how long the issue has persisted, and nearby landmarks..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                />
              </div>

              {/* Smart Civic AI Insights Panel */}
              {(aiLoading || aiResult) && (
                <div className="rounded-xl border border-civic-200 bg-gradient-to-r from-civic-50/80 to-seva-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-civic-900">
                      <Sparkles className="h-4 w-4 text-civic-600" />
                      <span>Smart Civic AI Analysis</span>
                      <span className="rounded bg-white/80 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                        Rule-Based Engine
                      </span>
                    </div>
                    {aiLoading ? (
                      <span className="inline-flex items-center gap-1 text-xs text-civic-700">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Analyzing...
                      </span>
                    ) : (
                      aiResult && (
                        <button
                          type="button"
                          onClick={handleApplyAiSuggestion}
                          className="rounded-lg bg-civic-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-civic-700"
                        >
                          Apply Suggestions
                        </button>
                      )
                    )}
                  </div>

                  {aiResult && (
                    <div className="mt-3 space-y-2 text-xs text-slate-700">
                      <div className="grid gap-2 sm:grid-cols-3">
                        <div className="rounded-lg bg-white/80 p-2.5">
                          <span className="text-[11px] text-slate-500">Suggested Category</span>
                          <p className="font-semibold text-slate-900">
                            {aiResult.suggestedCategory} ({aiResult.confidence}%)
                          </p>
                        </div>
                        <div className="rounded-lg bg-white/80 p-2.5">
                          <span className="text-[11px] text-slate-500">Suggested Priority</span>
                          <p className="font-semibold text-slate-900">
                            {aiResult.suggestedPriority}
                          </p>
                        </div>
                        <div className="rounded-lg bg-white/80 p-2.5">
                          <span className="text-[11px] text-slate-500">Recommended Dept</span>
                          <p className="font-semibold text-slate-900">
                            {aiResult.suggestedDepartment}
                          </p>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600">{aiResult.priorityReason}</p>

                      {aiResult.duplicates?.length > 0 && (
                        <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                          <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                            Potential Duplicate Complaint Nearby
                          </div>
                          <ul className="mt-1.5 space-y-1">
                            {aiResult.duplicates.map((d) => (
                              <li
                                key={d.trackingId}
                                className="flex flex-wrap items-center justify-between gap-2 text-amber-800"
                              >
                                <span>
                                  <strong>{d.trackingId}</strong>: {d.title} (
                                  {d.similarityPercent}% match
                                  {d.distanceMeters !== null ? `, ${d.distanceMeters}m away` : ''})
                                </span>
                                <Link
                                  to={`/track/${d.trackingId}`}
                                  className="font-semibold underline"
                                >
                                  View
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                  >
                    {COMPLAINT_CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Priority (Optional — AI suggests if blank)
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                  >
                    <option value="">
                      Auto-Detect ({aiResult?.suggestedPriority || 'Smart AI'})
                    </option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Upload Complaint Photo (JPG, PNG, WebP — max 5 MB)
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-5 text-center transition hover:border-civic-400 hover:bg-civic-50/40">
                  {imagePreview ? (
                    <div className="w-full space-y-2">
                      <img
                        src={imagePreview}
                        alt="Complaint preview"
                        className="mx-auto max-h-48 rounded-xl object-cover shadow-sm"
                      />
                      <p className="text-xs font-medium text-civic-700">
                        {imageFile?.name} — Click to replace photo
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-civic-600 shadow-sm">
                        <ImagePlus className="h-5 w-5" />
                      </div>
                      <p className="mt-2.5 text-sm font-semibold text-slate-700">
                        Click to upload photo evidence
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Helps field engineers assess damage faster
                      </p>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>Quick demo photo:</span>
                  {[
                    { label: 'Garbage Overflow', path: '/uploads/samples/garbage.svg' },
                    { label: 'Road Pothole', path: '/uploads/samples/pothole.svg' },
                    { label: 'Water Leak', path: '/uploads/samples/waterleak.svg' }
                  ].map((sample) => (
                    <button
                      key={sample.path}
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(sample.path);
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600 hover:border-civic-300 hover:text-civic-700"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Location & Map Column */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                3. Location & Map Pin
              </h2>
              <button
                type="button"
                onClick={handleUseMyLocation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-civic-200 bg-civic-50 px-3 py-1.5 text-xs font-semibold text-civic-700 hover:bg-civic-100"
              >
                <Crosshair className="h-3.5 w-3.5" />
                Use GPS
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Quick Area Presets (Demo)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_LOCATIONS.map((loc) => (
                    <button
                      key={loc.label}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          address: loc.address,
                          ward: loc.ward,
                          lat: loc.lat,
                          lng: loc.lng,
                        }))
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-civic-300 hover:bg-civic-50 hover:text-civic-700"
                    >
                      {loc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Street Address / Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street name, ward, nearby landmark"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-civic-500 focus:ring-2 focus:ring-civic-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Click on the Map to Pin Exact Location *
                </label>
                <LeafletMap
                  mode="picker"
                  selectedPosition={{ lat: form.lat, lng: form.lng }}
                  onSelectPosition={({ lat, lng }) =>
                    setForm((prev) => ({ ...prev, lat, lng }))
                  }
                  heightClass="h-[310px]"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Selected Coordinates:{' '}
                  <span className="font-mono font-semibold text-slate-700">
                    {form.lat}, {form.lng}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-civic-700 to-civic-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:from-civic-800 hover:to-civic-700 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting Complaint...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Submit Complaint & Generate Tracking ID
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
