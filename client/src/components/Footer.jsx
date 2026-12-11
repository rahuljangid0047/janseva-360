import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer({ onOpenDemoGuide }) {
  const { systemStatus } = useAuth();

  return (
    <footer className="border-t border-slate-200 bg-civic-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-seva-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-extrabold text-white">
                JanSeva <span className="text-seva-400">360</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              A transparent digital civic governance platform connecting citizens and municipal
              departments with geo-tagged reporting, smart routing, and real-time resolution
              tracking.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  systemStatus.ok ? 'bg-seva-400' : 'bg-amber-400'
                }`}
              />
              <span>
                Storage:{' '}
                {systemStatus.dbMode === 'supabase'
                  ? 'Supabase PostgreSQL Connected'
                  : systemStatus.dbMode === 'mongodb'
                    ? 'MongoDB Connected'
                    : 'Local Persistence Demo DB'}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/submit" className="hover:text-white">
                  Register a Complaint
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white">
                  Track Complaint Status
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white">
                  Live Civic Issue Map
                </Link>
              </li>
              <li>
                <Link to="/citizen" className="hover:text-white">
                  Citizen Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white">
                  Municipal Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Civic Helpline & Help
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-seva-400" />
                <span>24x7 Toll-Free: 1800-360-1916</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-seva-400" />
                <span>helpdesk@janseva360.gov.in</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-seva-400" />
                <span>Civic Command Center, Municipal Bhavan, New Delhi</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={onOpenDemoGuide}
              className="mt-4 rounded-lg border border-seva-400/40 bg-seva-500/15 px-3 py-1.5 text-xs font-semibold text-seva-300 transition hover:bg-seva-500/25"
            >
              Open Judge Demo Walkthrough
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} JanSeva 360 – Smart Civic Issue Management System.</p>
          <p>Built with React, Vite, Tailwind CSS, Express, Leaflet & Recharts.</p>
        </div>
      </div>
    </footer>
  );
}
