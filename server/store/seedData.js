import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { UPLOADS_DIR } from '../middleware/upload.js';

function ensureSampleImages() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const samples = [
    {
      filename: 'sample-pothole.svg',
      bg: '#1E293B',
      accent: '#F59E0B',
      title: 'Road Crater & Asphalt Damage',
      subtitle: 'Sector 14 Main Arterial Road',
    },
    {
      filename: 'sample-garbage.svg',
      bg: '#064E3B',
      accent: '#10B981',
      title: 'Overflowing Community Bin',
      subtitle: 'Market Lane Junction',
    },
    {
      filename: 'sample-water.svg',
      bg: '#0C4A6E',
      accent: '#38BDF8',
      title: 'Pressurized Pipeline Leak',
      subtitle: 'Janpath Cross Road',
    },
    {
      filename: 'sample-streetlight.svg',
      bg: '#312E81',
      accent: '#FACC15',
      title: 'Non-Functional LED Streetlights',
      subtitle: 'Park Avenue Pedestrian Stretch',
    },
    {
      filename: 'sample-drainage.svg',
      bg: '#3F2E18',
      accent: '#FB923C',
      title: 'Blocked Storm Drain & Overflow',
      subtitle: 'Lajpat Nagar Block C',
    },
    {
      filename: 'sample-park.svg',
      bg: '#14532D',
      accent: '#4ADE80',
      title: 'Damaged Public Bus Shelter',
      subtitle: 'Civic Center Transit Stop',
    },
  ];

  for (const s of samples) {
    const target = path.join(UPLOADS_DIR, s.filename);
    if (!fs.existsSync(target)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${s.bg}"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
  </defs>
  <rect width="800" height="480" fill="url(#g)"/>
  <circle cx="670" cy="100" r="140" fill="${s.accent}" fill-opacity="0.14"/>
  <circle cx="130" cy="390" r="110" fill="${s.accent}" fill-opacity="0.1"/>
  <rect x="48" y="48" width="704" height="384" rx="24" fill="none" stroke="${s.accent}" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="84" y="90" width="168" height="34" rx="17" fill="${s.accent}" fill-opacity="0.22"/>
  <text x="168" y="112" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="${s.accent}" text-anchor="middle">CITIZEN EVIDENCE</text>
  <text x="84" y="210" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#F8FAFC">${s.title}</text>
  <text x="84" y="254" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#CBD5E1">${s.subtitle}</text>
  <text x="84" y="374" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#94A3B8">JanSeva 360 • Geo-tagged Field Inspection Sample</text>
</svg>`;
      fs.writeFileSync(target, svg, 'utf8');
    }
  }
}

export function buildSeedData() {
  ensureSampleImages();

  const citizenPass = bcrypt.hashSync('Citizen@123', 10);
  const adminPass = bcrypt.hashSync('Admin@360', 10);

  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString();
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString();

  const users = [
    {
      id: 'usr-citizen-1',
      name: 'Aarav Sharma',
      email: 'aarav@janseva.demo',
      phone: '+91 98765 43210',
      passwordHash: citizenPass,
      role: 'citizen',
      ward: 'Connaught Place Ward 12',
      createdAt: daysAgo(45),
    },
    {
      id: 'usr-citizen-2',
      name: 'Priya Nair',
      email: 'priya@janseva.demo',
      phone: '+91 98111 22334',
      passwordHash: citizenPass,
      role: 'citizen',
      ward: 'Karol Bagh Ward 8',
      createdAt: daysAgo(30),
    },
    {
      id: 'usr-admin-1',
      name: 'Rajesh Verma',
      email: 'admin@janseva.gov.in',
      phone: '+91 11 2345 6789',
      passwordHash: adminPass,
      role: 'admin',
      department: 'Central Municipal Command',
      ward: 'HQ',
      createdAt: daysAgo(120),
    },
  ];

  const complaints = [
    {
      id: 'cmp-1001',
      trackingId: 'JS360-2026-4812',
      citizenId: 'usr-citizen-1',
      citizenName: 'Aarav Sharma',
      citizenEmail: 'aarav@janseva.demo',
      citizenPhone: '+91 98765 43210',
      title: 'Deep potholes near Metro Gate 3 causing traffic bottlenecks',
      description:
        'Multiple deep potholes have formed across two lanes near Barakhamba Metro Gate 3 after recent rains. Two-wheelers are skidding during evening rush hour.',
      category: 'Road Damage & Potholes',
      priority: 'High',
      status: 'In Progress',
      assignedDepartment: 'Roads & Highways Department',
      adminRemarks: 'Hot-mix repair crew dispatched with barricading; surface patching underway.',
      imageUrl: '/uploads/sample-pothole.svg',
      location: {
        address: 'Barakhamba Road, Metro Gate 3, Connaught Place',
        ward: 'Connaught Place Ward 12',
        lat: 28.6292,
        lng: 77.2241,
      },
      aiInsights: {
        suggestedCategory: 'Road Damage & Potholes',
        suggestedPriority: 'High',
        suggestedDepartment: 'Roads & Highways Department',
        confidence: 92,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: daysAgo(5),
          note: 'Complaint registered by citizen with geo-tagged photo.',
          updatedBy: 'Aarav Sharma',
        },
        {
          status: 'Under Review',
          timestamp: daysAgo(4),
          note: 'Verified location and severity by Civic Triage Desk.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Assigned',
          timestamp: daysAgo(3),
          note: 'Assigned to Roads & Highways Department (Zone B).',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'In Progress',
          timestamp: daysAgo(1),
          note: 'Hot-mix repair crew dispatched with barricading; surface patching underway.',
          updatedBy: 'Rajesh Verma',
        },
      ],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
    },
    {
      id: 'cmp-1002',
      trackingId: 'JS360-2026-3904',
      citizenId: 'usr-citizen-1',
      citizenName: 'Aarav Sharma',
      citizenEmail: 'aarav@janseva.demo',
      citizenPhone: '+91 98765 43210',
      title: 'Burst drinking water pipeline wasting clean water',
      description:
        'Underground water supply line near Janpath Market Lane is leaking continuously since morning, flooding the roadside pavement.',
      category: 'Water Leakage',
      priority: 'Critical',
      status: 'Resolved',
      assignedDepartment: 'Water Supply Board',
      adminRemarks: 'Pressure valve isolated, cracked 150mm joint replaced and line tested.',
      imageUrl: '/uploads/sample-water.svg',
      location: {
        address: 'Janpath Market Lane, Block A',
        ward: 'Connaught Place Ward 12',
        lat: 28.6256,
        lng: 77.2195,
      },
      aiInsights: {
        suggestedCategory: 'Water Leakage',
        suggestedPriority: 'Critical',
        suggestedDepartment: 'Water Supply Board',
        confidence: 95,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: daysAgo(11),
          note: 'Citizen reported active potable water pipeline leak.',
          updatedBy: 'Aarav Sharma',
        },
        {
          status: 'Under Review',
          timestamp: daysAgo(11),
          note: 'Marked Critical due to continuous water loss.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Assigned',
          timestamp: daysAgo(10),
          note: 'Dispatched Emergency Leak Repair Unit — Water Supply Board.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'In Progress',
          timestamp: daysAgo(10),
          note: 'Excavation and pipe clamp installation in progress.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Resolved',
          timestamp: daysAgo(9),
          note: 'Pressure valve isolated, cracked 150mm joint replaced and line tested.',
          updatedBy: 'Rajesh Verma',
        },
      ],
      createdAt: daysAgo(11),
      updatedAt: daysAgo(9),
    },
    {
      id: 'cmp-1003',
      trackingId: 'JS360-2026-5120',
      citizenId: 'usr-citizen-2',
      citizenName: 'Priya Nair',
      citizenEmail: 'priya@janseva.demo',
      citizenPhone: '+91 98111 22334',
      title: 'Overflowing garbage collection point outside Karol Bagh Market',
      description:
        'Community waste bins have not been cleared for three days. Stray animals are scattering garbage onto the pedestrian lane causing foul odor.',
      category: 'Garbage & Sanitation',
      priority: 'High',
      status: 'Assigned',
      assignedDepartment: 'Sanitation & Waste Management',
      adminRemarks: 'Assigned to Morning Compactor Fleet #04 for immediate clearance.',
      imageUrl: '/uploads/sample-garbage.svg',
      location: {
        address: 'Ajmal Khan Road, Karol Bagh Market',
        ward: 'Karol Bagh Ward 8',
        lat: 28.6478,
        lng: 77.1905,
      },
      aiInsights: {
        suggestedCategory: 'Garbage & Sanitation',
        suggestedPriority: 'High',
        suggestedDepartment: 'Sanitation & Waste Management',
        confidence: 94,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: daysAgo(2),
          note: 'Citizen submitted sanitation complaint.',
          updatedBy: 'Priya Nair',
        },
        {
          status: 'Under Review',
          timestamp: daysAgo(2),
          note: 'Reviewed by sanitation control desk.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Assigned',
          timestamp: daysAgo(1),
          note: 'Assigned to Morning Compactor Fleet #04 for immediate clearance.',
          updatedBy: 'Rajesh Verma',
        },
      ],
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
    {
      id: 'cmp-1004',
      trackingId: 'JS360-2026-6045',
      citizenId: 'usr-citizen-1',
      citizenName: 'Aarav Sharma',
      citizenEmail: 'aarav@janseva.demo',
      citizenPhone: '+91 98765 43210',
      title: 'Six consecutive LED streetlights out near Central Park walkway',
      description:
        'The entire stretch of 6 streetlight poles along the Outer Circle park walkway is completely dark after 6:30 PM, creating safety concerns.',
      category: 'Broken Streetlights',
      priority: 'High',
      status: 'Under Review',
      assignedDepartment: 'Streetlight & Electrical Wing',
      adminRemarks: 'Feeder pillar inspection scheduled for tonight.',
      imageUrl: '/uploads/sample-streetlight.svg',
      location: {
        address: 'Outer Circle Park Walkway, Connaught Place',
        ward: 'Connaught Place Ward 12',
        lat: 28.6328,
        lng: 77.2197,
      },
      aiInsights: {
        suggestedCategory: 'Broken Streetlights',
        suggestedPriority: 'High',
        suggestedDepartment: 'Streetlight & Electrical Wing',
        confidence: 90,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: daysAgo(1),
          note: 'Complaint logged by citizen.',
          updatedBy: 'Aarav Sharma',
        },
        {
          status: 'Under Review',
          timestamp: hoursAgo(10),
          note: 'Feeder pillar inspection scheduled for tonight.',
          updatedBy: 'Rajesh Verma',
        },
      ],
      createdAt: daysAgo(1),
      updatedAt: hoursAgo(10),
    },
    {
      id: 'cmp-1005',
      trackingId: 'JS360-2026-7218',
      citizenId: 'usr-citizen-2',
      citizenName: 'Priya Nair',
      citizenEmail: 'priya@janseva.demo',
      citizenPhone: '+91 98111 22334',
      title: 'Clogged storm drain and sewage backflow near Government School',
      description:
        'Main stormwater drain is blocked with silt and plastic waste, causing stagnant sewage water right outside the school gate.',
      category: 'Drainage & Sewage',
      priority: 'Critical',
      status: 'Submitted',
      assignedDepartment: 'Drainage & Sewerage Board',
      adminRemarks: '',
      imageUrl: '/uploads/sample-drainage.svg',
      location: {
        address: 'Pusa Road, Near Govt Senior Secondary School',
        ward: 'Karol Bagh Ward 8',
        lat: 28.6416,
        lng: 77.1852,
      },
      aiInsights: {
        suggestedCategory: 'Drainage & Sewage',
        suggestedPriority: 'Critical',
        suggestedDepartment: 'Drainage & Sewerage Board',
        confidence: 93,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: hoursAgo(5),
          note: 'Complaint registered; Smart AI flagged Critical priority (school proximity).',
          updatedBy: 'Priya Nair',
        },
      ],
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(5),
    },
    {
      id: 'cmp-1006',
      trackingId: 'JS360-2026-2190',
      citizenId: 'usr-citizen-2',
      citizenName: 'Priya Nair',
      citizenEmail: 'priya@janseva.demo',
      citizenPhone: '+91 98111 22334',
      title: 'Broken seating and roof panel at Mandi House bus shelter',
      description:
        'Passenger bench and acrylic roof sheet at the north-bound bus shelter are damaged, leaving commuters exposed to sun and rain.',
      category: 'Public Infrastructure',
      priority: 'Low',
      status: 'Resolved',
      assignedDepartment: 'Public Works Department (PWD)',
      adminRemarks: 'New polycarbonate roof sheet and stainless steel seating installed.',
      imageUrl: '/uploads/sample-park.svg',
      location: {
        address: 'Mandi House Circle, Tansen Marg',
        ward: 'Mandi House Ward 14',
        lat: 28.6258,
        lng: 77.2342,
      },
      aiInsights: {
        suggestedCategory: 'Public Infrastructure',
        suggestedPriority: 'Low',
        suggestedDepartment: 'Public Works Department (PWD)',
        confidence: 86,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: daysAgo(16),
          note: 'Citizen reported damaged public transit shelter.',
          updatedBy: 'Priya Nair',
        },
        {
          status: 'Under Review',
          timestamp: daysAgo(15),
          note: 'PWD structural inspector verified damage.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Assigned',
          timestamp: daysAgo(14),
          note: 'Work order issued to PWD Maintenance Crew.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'In Progress',
          timestamp: daysAgo(13),
          note: 'Replacement materials delivered on site.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Resolved',
          timestamp: daysAgo(12),
          note: 'New polycarbonate roof sheet and stainless steel seating installed.',
          updatedBy: 'Rajesh Verma',
        },
      ],
      createdAt: daysAgo(16),
      updatedAt: daysAgo(12),
    },
    {
      id: 'cmp-1007',
      trackingId: 'JS360-2026-1844',
      citizenId: 'usr-citizen-1',
      citizenName: 'Aarav Sharma',
      citizenEmail: 'aarav@janseva.demo',
      citizenPhone: '+91 98765 43210',
      title: 'Sunken manhole cover on Sansad Marg cycle lane',
      description:
        'Manhole cover has sunk 4 inches below road grade near Patel Chowk intersection, creating a hazard for cyclists and commuters.',
      category: 'Road Damage & Potholes',
      priority: 'High',
      status: 'Resolved',
      assignedDepartment: 'Roads & Highways Department',
      adminRemarks: 'Manhole frame raised to flush road level and concrete cured.',
      imageUrl: '/uploads/sample-pothole.svg',
      location: {
        address: 'Sansad Marg, Near Patel Chowk',
        ward: 'Parliament Street Ward 10',
        lat: 28.6226,
        lng: 77.2138,
      },
      aiInsights: {
        suggestedCategory: 'Road Damage & Potholes',
        suggestedPriority: 'High',
        suggestedDepartment: 'Roads & Highways Department',
        confidence: 84,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: daysAgo(8),
          note: 'Complaint submitted.',
          updatedBy: 'Aarav Sharma',
        },
        {
          status: 'Assigned',
          timestamp: daysAgo(7),
          note: 'Assigned to Roads & Highways Department.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'In Progress',
          timestamp: daysAgo(6),
          note: 'Civil crew leveling manhole ring.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Resolved',
          timestamp: daysAgo(5),
          note: 'Manhole frame raised to flush road level and concrete cured.',
          updatedBy: 'Rajesh Verma',
        },
      ],
      createdAt: daysAgo(8),
      updatedAt: daysAgo(5),
    },
    {
      id: 'cmp-1008',
      trackingId: 'JS360-2026-8351',
      citizenId: 'usr-citizen-2',
      citizenName: 'Priya Nair',
      citizenEmail: 'priya@janseva.demo',
      citizenPhone: '+91 98111 22334',
      title: 'Streetlight pole sparking near Paharganj Crossing',
      description:
        'Exposed junction box on streetlight pole #42 is sparking intermittently during evening hours. Urgent electrical check needed.',
      category: 'Broken Streetlights',
      priority: 'Critical',
      status: 'In Progress',
      assignedDepartment: 'Streetlight & Electrical Wing',
      adminRemarks: 'Emergency electrical van on site isolating faulty junction box.',
      imageUrl: '/uploads/sample-streetlight.svg',
      location: {
        address: 'DB Gupta Road, Paharganj Crossing',
        ward: 'Paharganj Ward 6',
        lat: 28.6442,
        lng: 77.2121,
      },
      aiInsights: {
        suggestedCategory: 'Broken Streetlights',
        suggestedPriority: 'Critical',
        suggestedDepartment: 'Streetlight & Electrical Wing',
        confidence: 96,
        engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
      },
      timeline: [
        {
          status: 'Submitted',
          timestamp: daysAgo(2),
          note: 'Citizen reported sparking pole.',
          updatedBy: 'Priya Nair',
        },
        {
          status: 'Under Review',
          timestamp: daysAgo(2),
          note: 'Escalated to Critical safety queue.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'Assigned',
          timestamp: daysAgo(1),
          note: 'Assigned to Streetlight & Electrical Wing.',
          updatedBy: 'Rajesh Verma',
        },
        {
          status: 'In Progress',
          timestamp: hoursAgo(6),
          note: 'Emergency electrical van on site isolating faulty junction box.',
          updatedBy: 'Rajesh Verma',
        },
      ],
      createdAt: daysAgo(2),
      updatedAt: hoursAgo(6),
    },
  ];

  return { users, complaints };
}
