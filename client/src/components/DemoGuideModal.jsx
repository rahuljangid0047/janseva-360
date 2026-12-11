import { CheckCircle2, Copy, ShieldCheck, Sparkles, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const DEMO_STEPS = [
  'Open "Submit Complaint" and report a Garbage issue with a photo and map pin.',
  'Watch Smart Civic AI suggest category, priority, department, and check duplicates.',
  'Submit to receive a unique Tracking ID (e.g., JS360-2026-XXXX).',
  'Sign in to Admin Portal using the demo admin credentials below.',
  'Locate the new complaint, assign it to Sanitation & Waste Management, and set status to In Progress.',
  'Update the status to Resolved with official remarks.',
  'Open "Track Complaint", enter the Tracking ID, and see the live 5-step progress timeline.',
];

export default function DemoGuideModal({ open, onClose }) {
  const [copied, setCopied] = useState('');

  if (!open) return null;

  const copyValue = (key, value) => {
    navigator.clipboard?.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(''), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-seva-50 text-seva-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Hackathon Judge Demo Guide
              </h2>
              <p className="text-xs text-slate-500">
                End-to-end live presentation walkthrough & credentials
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Credentials */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-civic-100 bg-civic-50/50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-civic-900">
                <User className="h-4 w-4 text-civic-600" />
                Demo Citizen Account
              </div>
              <div className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                <div className="flex items-center justify-between">
                  <span>Email: <strong>aarav@janseva.demo</strong></span>
                  <button
                    type="button"
                    onClick={() => copyValue('c-email', 'aarav@janseva.demo')}
                    className="text-civic-600 hover:underline"
                  >
                    {copied === 'c-email' ? 'Copied' : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span>Password: <strong>Citizen@123</strong></span>
                  <button
                    type="button"
                    onClick={() => copyValue('c-pass', 'Citizen@123')}
                    className="text-civic-600 hover:underline"
                  >
                    {copied === 'c-pass' ? 'Copied' : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-seva-200 bg-seva-50/50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-seva-600" />
                Demo Admin Account
              </div>
              <div className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                <div className="flex items-center justify-between">
                  <span>Email: <strong>admin@janseva.gov.in</strong></span>
                  <button
                    type="button"
                    onClick={() => copyValue('a-email', 'admin@janseva.gov.in')}
                    className="text-seva-700 hover:underline"
                  >
                    {copied === 'a-email' ? 'Copied' : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span>Password: <strong>Admin@360</strong></span>
                  <button
                    type="button"
                    onClick={() => copyValue('a-pass', 'Admin@360')}
                    className="text-seva-700 hover:underline"
                  >
                    {copied === 'a-pass' ? 'Copied' : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Demo Flow */}
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Live Presentation Flow (7 Quick Steps)
            </h3>
            <ol className="mt-3 space-y-2.5">
              {DEMO_STEPS.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-civic-100 text-xs font-bold text-civic-700">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              <CheckCircle2 className="h-4 w-4 text-seva-600" />
              Sample Tracking IDs Ready to Search
            </div>
            <p className="mt-1">
              Try tracking <code className="rounded bg-white px-1.5 py-0.5 font-semibold">JS360-2026-4812</code>,{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-semibold">JS360-2026-3904</code>, or{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-semibold">JS360-2026-5120</code>.
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <Link
              to="/submit"
              onClick={onClose}
              className="rounded-xl bg-civic-600 px-4 py-2 text-sm font-semibold text-white hover:bg-civic-700"
            >
              Start Demo: Submit Complaint
            </Link>
            <Link
              to="/admin"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Open Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
