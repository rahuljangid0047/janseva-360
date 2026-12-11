import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { STATUS_STEPS } from '../utils/constants';

const STEP_META = {
  Submitted: {
    icon: FileText,
    subtitle: 'Ticket logged & AI triaged',
  },
  'Under Review': {
    icon: ClipboardCheck,
    subtitle: 'Verified by control desk',
  },
  Assigned: {
    icon: UserCheck,
    subtitle: 'Dispatched to department',
  },
  'In Progress': {
    icon: Wrench,
    subtitle: 'Field team resolving issue',
  },
  Resolved: {
    icon: CheckCircle2,
    subtitle: 'Completed & closed',
  },
};

export default function ProgressTimeline({ currentStatus, timeline = [] }) {
  const currentIdx = Math.max(0, STATUS_STEPS.indexOf(currentStatus));

  const eventByStatus = new Map();
  for (const ev of timeline) {
    eventByStatus.set(ev.status, ev);
  }

  return (
    <div className="space-y-6">
      {/* Desktop Horizontal Stepper */}
      <div className="hidden md:block">
        <div className="relative flex items-start justify-between">
          {/* Background track */}
          <div className="absolute left-8 right-8 top-5 h-1 rounded-full bg-slate-200" />
          {/* Active progress track */}
          <div
            className="absolute left-8 top-5 h-1 rounded-full bg-gradient-to-r from-civic-600 to-seva-500 transition-all duration-500"
            style={{
              width: `calc(${(currentIdx / (STATUS_STEPS.length - 1)) * 100}% - ${
                currentIdx === STATUS_STEPS.length - 1 ? '4rem' : '2rem'
              })`,
            }}
          />

          {STATUS_STEPS.map((step, idx) => {
            const meta = STEP_META[step];
            const Icon = meta.icon;
            const isCompleted = idx < currentIdx || currentStatus === 'Resolved';
            const isCurrent = idx === currentIdx && currentStatus !== 'Resolved';
            const event = eventByStatus.get(step);

            return (
              <div
                key={step}
                className="relative z-10 flex w-1/5 flex-col items-center px-2 text-center"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    isCompleted
                      ? 'border-seva-600 bg-seva-600 text-white shadow-sm'
                      : isCurrent
                      ? 'border-civic-600 bg-white text-civic-600 ring-4 ring-civic-100'
                      : 'border-slate-300 bg-white text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <p
                  className={`mt-2.5 text-sm font-semibold ${
                    isCompleted || isCurrent ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {step}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{meta.subtitle}</p>
                {event?.timestamp && (
                  <p className="mt-1 text-[11px] font-medium text-civic-700">
                    {new Date(event.timestamp).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Activity Log */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Clock className="h-3.5 w-3.5 text-civic-600" />
          Activity & Status History
        </div>
        {timeline.length === 0 ? (
          <p className="text-sm text-slate-500">No status history recorded yet.</p>
        ) : (
          <ol className="space-y-4">
            {[...timeline].reverse().map((ev, index) => (
              <li key={`${ev.status}-${index}`} className="relative flex gap-3.5">
                <div className="mt-1 flex flex-col items-center">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      ev.status === 'Resolved' ? 'bg-seva-600' : 'bg-civic-600'
                    }`}
                  />
                  {index < timeline.length - 1 && (
                    <span className="mt-1 h-full w-px bg-slate-200" />
                  )}
                </div>
                <div className="flex-1 pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {ev.status}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(ev.timestamp).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                  {ev.note && (
                    <p className="mt-0.5 text-sm text-slate-600">{ev.note}</p>
                  )}
                  {ev.updatedBy && (
                    <p className="mt-0.5 text-xs text-slate-400">
                      Updated by {ev.updatedBy}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
