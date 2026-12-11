export const COMPLAINT_CATEGORIES = [
  {
    name: 'Road Damage & Potholes',
    shortName: 'Roads',
    department: 'Roads & Highways Department',
    color: '#D97706',
    bgClass: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'Potholes, broken asphalt, sunken manholes, and footpath damage.'
  },
  {
    name: 'Garbage & Sanitation',
    shortName: 'Sanitation',
    department: 'Sanitation & Waste Management',
    color: '#059669',
    bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Overflowing community bins, uncollected waste, and street sweeping.'
  },
  {
    name: 'Water Leakage',
    shortName: 'Water',
    department: 'Water Supply Board',
    color: '#0284C7',
    bgClass: 'bg-sky-50 text-sky-700 border-sky-200',
    description: 'Burst pipelines, leaking valves, and contaminated supply lines.'
  },
  {
    name: 'Broken Streetlights',
    shortName: 'Streetlights',
    department: 'Streetlight & Electrical Wing',
    color: '#6366F1',
    bgClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    description: 'Dark stretches, flickering LED poles, and exposed electrical junctions.'
  },
  {
    name: 'Drainage & Sewage',
    shortName: 'Drainage',
    department: 'Drainage & Sewerage Board',
    color: '#EA580C',
    bgClass: 'bg-orange-50 text-orange-700 border-orange-200',
    description: 'Clogged storm drains, sewage backflow, and waterlogging.'
  },
  {
    name: 'Public Infrastructure',
    shortName: 'Infrastructure',
    department: 'Public Works Department (PWD)',
    color: '#2563EB',
    bgClass: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Damaged bus shelters, park benches, public toilets, and signage.'
  }
];

export const DEPARTMENTS = [
  'Roads & Highways Department',
  'Sanitation & Waste Management',
  'Water Supply Board',
  'Streetlight & Electrical Wing',
  'Drainage & Sewerage Board',
  'Public Works Department (PWD)'
];

export const STATUS_STEPS = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved'
];

export const STATUS_COLORS = {
  Submitted: {
    hex: '#64748B',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500'
  },
  'Under Review': {
    hex: '#0284C7',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500'
  },
  Assigned: {
    hex: '#4F46E5',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500'
  },
  'In Progress': {
    hex: '#D97706',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500'
  },
  Resolved: {
    hex: '#059669',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500'
  }
};

export const PRIORITY_COLORS = {
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
  Medium: 'bg-blue-50 text-blue-700 border-blue-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Critical: 'bg-rose-50 text-rose-700 border-rose-200'
};

export const PRESET_LOCATIONS = [
  {
    label: 'Connaught Place (Central Circle)',
    address: 'Inner Circle, Connaught Place, New Delhi',
    ward: 'Connaught Place Ward 12',
    lat: 28.6315,
    lng: 77.2167
  },
  {
    label: 'Karol Bagh Market',
    address: 'Ajmal Khan Road, Karol Bagh, New Delhi',
    ward: 'Karol Bagh Ward 8',
    lat: 28.6478,
    lng: 77.1905
  },
  {
    label: 'Mandi House Transit Hub',
    address: 'Mandi House Circle, Tansen Marg, New Delhi',
    ward: 'Mandi House Ward 14',
    lat: 28.6258,
    lng: 77.2342
  },
  {
    label: 'Patel Chowk Metro Sector',
    address: 'Sansad Marg, Patel Chowk, New Delhi',
    ward: 'Parliament Street Ward 10',
    lat: 28.6226,
    lng: 77.2138
  }
];

export const DEFAULT_MAP_CENTER = [28.6315, 77.2167];
