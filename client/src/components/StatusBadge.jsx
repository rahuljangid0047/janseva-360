import {
  COMPLAINT_CATEGORIES,
  PRIORITY_COLORS,
  STATUS_COLORS,
} from '../utils/constants';

export function StatusBadge({ status }) {
  const style = STATUS_COLORS[status] || STATUS_COLORS.Submitted;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const style = PRIORITY_COLORS[priority] || PRIORITY_COLORS.Medium;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${style}`}
    >
      {priority} Priority
    </span>
  );
}

export function CategoryBadge({ category }) {
  const found = COMPLAINT_CATEGORIES.find((c) => c.name === category);
  const style = found?.bgClass || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {category}
    </span>
  );
}
