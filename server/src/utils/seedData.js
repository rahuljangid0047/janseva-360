import bcrypt from 'bcryptjs';

const daysAgo = (days, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};

export async function buildSeedData() {
  const citizenHash = await bcrypt.hash('Citizen@123', 10);
  const adminHash = await bcrypt.hash('Admin@360', 10);

  const users = [
    {
      id: 'citizen-1',
      name: 'Aarav Sharma',
      email: 'aarav@janseva.demo',
      phone: '+91 98765 43210',
      passwordHash: citizenHash,
      role: 'citizen',
      ward: 'Connaught Place Ward 12',
      department: '',
      createdAt: daysAgo(45)
    },
    {
      id: 'citizen-2',
      name: 'Priya Verma',
      email: 'priya@janseva.demo',
      phone: '+91 98112 77890',
      passwordHash: citizenHash,
      role: 'citizen',
      ward: 'Karol Bagh Ward 8',
      department: '',
      createdAt: daysAgo(38)
    },
    {
      id: 'admin-1',
      name: 'Rajeshwar Iyer (Municipal Commissioner)',
      email: 'admin@janseva.gov.in',
      phone: '+91 11 2345 6789',
      passwordHash: adminHash,
      role: 'admin',
      ward: 'Central Command HQ',
      department: 'Municipal Command & Control',
      createdAt: daysAgo(90)
    }
  ];

  const complaints = [
    {
      id: 'cmp-4812',
      trackingId: 'JS360-2026-4812',
      citizenId: 'citizen-1',
      citizenName: 'Aarav Sharma',
      citizenEmail: 'aarav@janseva.demo',
      citizenPhone: '+91 98765 43210',
      title: 'Deep crater pothole near Rajiv Chowk Gate 4',
      description:
        'Large asphalt pothole on the outer circle causing severe traffic slowdown and two-wheeler skidding near the pedestrian crossing.',
      category: 'Road Damage & Potholes',
      priority: 'Critical',
      status: 'In Progress',
      assignedDepartment: 'Roads & Highways Department',
      location: {
        address: 'Outer Circle, Block B, Connaught Place, New Delhi',
        ward: 'Connaught Place Ward 12',
        lat: 28.6328,
        lng: 77.2197
      },
      imageUrl: '/uploads/samples/pothole.svg',
      adminRemarks:
        'Hot-mix asphalt patching unit deployed on Outer Circle; safety cones placed around excavation.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Road Damage & Potholes',
        confidence: 94,
        suggestedPriority: 'Critical',
        suggestedDepartment: 'Roads & Highways Department'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Aarav Sharma', timestamp: daysAgo(6, 9) },
        { status: 'Under Review', note: 'Verified road hazard severity via photo check.', updatedBy: 'Control Desk', timestamp: daysAgo(6, 11) },
        { status: 'Assigned', note: 'Assigned to Roads & Highways Department.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(5, 10) },
        { status: 'In Progress', note: 'Hot-mix asphalt patching unit deployed on Outer Circle.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(2, 14) }
      ],
      createdAt: daysAgo(6, 9),
      updatedAt: daysAgo(2, 14)
    },
    {
      id: 'cmp-3904',
      trackingId: 'JS360-2026-3904',
      citizenId: 'citizen-1',
      citizenName: 'Aarav Sharma',
      citizenEmail: 'aarav@janseva.demo',
      citizenPhone: '+91 98765 43210',
      title: 'Overflowing community garbage bins near Karol Bagh Metro',
      description:
        'Municipal waste bins have not been cleared for three days, causing foul odor and stray cattle gathering near the school lane.',
      category: 'Garbage & Sanitation',
      priority: 'High',
      status: 'Resolved',
      assignedDepartment: 'Sanitation & Waste Management',
      location: {
        address: 'Pusa Road, Near Karol Bagh Metro Station, New Delhi',
        ward: 'Karol Bagh Ward 8',
        lat: 28.6440,
        lng: 77.1885
      },
      imageUrl: '/uploads/samples/garbage.svg',
      adminRemarks:
        'Compactor truck cleared waste, sanitized bin bay, and restored daily 7 AM pickup schedule.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Garbage & Sanitation',
        confidence: 95,
        suggestedPriority: 'High',
        suggestedDepartment: 'Sanitation & Waste Management'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Aarav Sharma', timestamp: daysAgo(11, 8) },
        { status: 'Under Review', note: 'Flagged high priority due to proximity to school lane.', updatedBy: 'Control Desk', timestamp: daysAgo(11, 10) },
        { status: 'Assigned', note: 'Assigned to Sanitation & Waste Management.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(10, 9) },
        { status: 'In Progress', note: 'Zone-4 compactor vehicle dispatched.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(10, 13) },
        { status: 'Resolved', note: 'Compactor truck cleared waste and sanitized bin bay.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(9, 16) }
      ],
      createdAt: daysAgo(11, 8),
      updatedAt: daysAgo(9, 16)
    },
    {
      id: 'cmp-5120',
      trackingId: 'JS360-2026-5120',
      citizenId: 'citizen-2',
      citizenName: 'Priya Verma',
      citizenEmail: 'priya@janseva.demo',
      citizenPhone: '+91 98112 77890',
      title: 'Drinking water main pipeline leakage flooding street',
      description:
        'Pressurized water pipe joint burst near Mandi House market road, wasting clean drinking water since morning.',
      category: 'Water Leakage',
      priority: 'Critical',
      status: 'Assigned',
      assignedDepartment: 'Water Supply Board',
      location: {
        address: 'Tansen Marg, Near Mandi House Circle, New Delhi',
        ward: 'Mandi House Ward 14',
        lat: 28.6258,
        lng: 77.2342
      },
      imageUrl: '/uploads/samples/waterleak.svg',
      adminRemarks:
        'Emergency Water Supply Board valve isolation crew assigned for immediate joint clamping.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Water Leakage',
        confidence: 92,
        suggestedPriority: 'Critical',
        suggestedDepartment: 'Water Supply Board'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Priya Verma', timestamp: daysAgo(3, 7) },
        { status: 'Under Review', note: 'Verified pressurized pipeline leakage report.', updatedBy: 'Control Desk', timestamp: daysAgo(3, 9) },
        { status: 'Assigned', note: 'Emergency Water Supply Board crew assigned.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(2, 10) }
      ],
      createdAt: daysAgo(3, 7),
      updatedAt: daysAgo(2, 10)
    },
    {
      id: 'cmp-7218',
      trackingId: 'JS360-2026-7218',
      citizenId: 'citizen-2',
      citizenName: 'Priya Verma',
      citizenEmail: 'priya@janseva.demo',
      citizenPhone: '+91 98112 77890',
      title: 'Six consecutive LED streetlights non-functional on Sansad Marg',
      description:
        'Entire 300m stretch near Patel Chowk metro exit is completely dark after 6:30 PM, creating pedestrian safety risks.',
      category: 'Broken Streetlights',
      priority: 'High',
      status: 'Resolved',
      assignedDepartment: 'Streetlight & Electrical Wing',
      location: {
        address: 'Sansad Marg, Near Patel Chowk Metro, New Delhi',
        ward: 'Parliament Street Ward 10',
        lat: 28.6226,
        lng: 77.2138
      },
      imageUrl: '/uploads/samples/streetlight.svg',
      adminRemarks:
        'Faulty feeder pillar MCB and two LED driver modules replaced; all 6 poles operational.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Broken Streetlights',
        confidence: 93,
        suggestedPriority: 'High',
        suggestedDepartment: 'Streetlight & Electrical Wing'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Priya Verma', timestamp: daysAgo(12, 19) },
        { status: 'Under Review', note: 'Logged night-safety electrical outage ticket.', updatedBy: 'Control Desk', timestamp: daysAgo(11, 9) },
        { status: 'Assigned', note: 'Assigned to Streetlight & Electrical Wing.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(11, 11) },
        { status: 'In Progress', note: 'Hydraulic ladder van inspecting feeder line.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(10, 15) },
        { status: 'Resolved', note: 'Feeder MCB and driver modules replaced; lights restored.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(9, 18) }
      ],
      createdAt: daysAgo(12, 19),
      updatedAt: daysAgo(9, 18)
    },
    {
      id: 'cmp-6105',
      trackingId: 'JS360-2026-6105',
      citizenId: 'citizen-1',
      citizenName: 'Aarav Sharma',
      citizenEmail: 'aarav@janseva.demo',
      citizenPhone: '+91 98765 43210',
      title: 'Blocked storm drain causing sewage backflow near Ajmal Khan Road',
      description:
        'Clogged stormwater drain and overflowing manhole causing stagnant filthy water across the pedestrian sidewalk.',
      category: 'Drainage & Sewage',
      priority: 'High',
      status: 'Under Review',
      assignedDepartment: 'Drainage & Sewerage Board',
      location: {
        address: 'Ajmal Khan Road Crossing, Karol Bagh, New Delhi',
        ward: 'Karol Bagh Ward 8',
        lat: 28.6478,
        lng: 77.1905
      },
      imageUrl: '/uploads/samples/drainage.svg',
      adminRemarks:
        'Junior Engineer scheduling high-pressure desilting suction tanker for Karol Bagh Ward 8.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Drainage & Sewage',
        confidence: 95,
        suggestedPriority: 'High',
        suggestedDepartment: 'Drainage & Sewerage Board'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Aarav Sharma', timestamp: daysAgo(2, 11) },
        { status: 'Under Review', note: 'Junior Engineer reviewing suction tanker slot.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(1, 10) }
      ],
      createdAt: daysAgo(2, 11),
      updatedAt: daysAgo(1, 10)
    },
    {
      id: 'cmp-6206',
      trackingId: 'JS360-2026-6206',
      citizenId: 'citizen-2',
      citizenName: 'Priya Verma',
      citizenEmail: 'priya@janseva.demo',
      citizenPhone: '+91 98112 77890',
      title: 'Broken park benches and damaged jogging track railing',
      description:
        'Three wooden benches and perimeter safety railing near Central Park corner have broken bolts and sharp metal edges.',
      category: 'Public Infrastructure',
      priority: 'Medium',
      status: 'Submitted',
      assignedDepartment: 'Pending Assignment',
      location: {
        address: 'Central Park North Gate, Connaught Place, New Delhi',
        ward: 'Connaught Place Ward 12',
        lat: 28.6335,
        lng: 77.2165
      },
      imageUrl: '/uploads/samples/infrastructure.svg',
      adminRemarks: 'Complaint registered and queued for initial verification.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Public Infrastructure',
        confidence: 88,
        suggestedPriority: 'Medium',
        suggestedDepartment: 'Public Works Department (PWD)'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Priya Verma', timestamp: daysAgo(1, 16) }
      ],
      createdAt: daysAgo(1, 16),
      updatedAt: daysAgo(1, 16)
    },
    {
      id: 'cmp-6307',
      trackingId: 'JS360-2026-6307',
      citizenId: null,
      citizenName: 'Meera Nair',
      citizenEmail: 'meera.nair@example.com',
      citizenPhone: '+91 99100 22334',
      title: 'Sanitation truck missed waste pickup in Gole Market',
      description:
        'Door-to-door garbage collection skipped for two consecutive mornings leading to overflowing bins outside Block 4.',
      category: 'Garbage & Sanitation',
      priority: 'Medium',
      status: 'Resolved',
      assignedDepartment: 'Sanitation & Waste Management',
      location: {
        address: 'Block 4, Gole Market, New Delhi',
        ward: 'Gole Market Ward 11',
        lat: 28.6332,
        lng: 77.2055
      },
      imageUrl: '/uploads/samples/garbage.svg',
      adminRemarks: 'Route supervisor reassigned backup tipper van; area cleared and verified.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Garbage & Sanitation',
        confidence: 91,
        suggestedPriority: 'Medium',
        suggestedDepartment: 'Sanitation & Waste Management'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Meera Nair', timestamp: daysAgo(13, 9) },
        { status: 'Under Review', note: 'Verified collection log gap.', updatedBy: 'Control Desk', timestamp: daysAgo(13, 12) },
        { status: 'Assigned', note: 'Assigned to Sanitation & Waste Management.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(12, 9) },
        { status: 'In Progress', note: 'Backup waste tipper dispatched.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(12, 13) },
        { status: 'Resolved', note: 'Area cleared and verified.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(11, 15) }
      ],
      createdAt: daysAgo(13, 9),
      updatedAt: daysAgo(11, 15)
    },
    {
      id: 'cmp-6408',
      trackingId: 'JS360-2026-6408',
      citizenId: null,
      citizenName: 'Vikramaditya Rao',
      citizenEmail: 'vikram.rao@example.com',
      citizenPhone: '+91 98201 55443',
      title: 'Damaged footpath tiles and pothole outside Barakhamba Hospital gate',
      description:
        'Broken road edge and sunken pavement directly outside emergency gate causing risk to patients and wheelchairs.',
      category: 'Road Damage & Potholes',
      priority: 'Critical',
      status: 'Resolved',
      assignedDepartment: 'Roads & Highways Department',
      location: {
        address: 'Barakhamba Road, Near Fire Station, New Delhi',
        ward: 'Mandi House Ward 14',
        lat: 28.6295,
        lng: 77.2248
      },
      imageUrl: '/uploads/samples/pothole.svg',
      adminRemarks: 'Emergency concrete leveling and interlocking tiles repaired within 36 hours.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Road Damage & Potholes',
        confidence: 96,
        suggestedPriority: 'Critical',
        suggestedDepartment: 'Roads & Highways Department'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Vikramaditya Rao', timestamp: daysAgo(8, 10) },
        { status: 'Under Review', note: 'Escalated to Critical due to hospital proximity.', updatedBy: 'Control Desk', timestamp: daysAgo(8, 11) },
        { status: 'Assigned', note: 'Assigned to Roads & Highways Department.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(8, 12) },
        { status: 'In Progress', note: 'Rapid response masonry unit on-site.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(7, 10) },
        { status: 'Resolved', note: 'Concrete leveling and interlocking tiles repaired.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(6, 17) }
      ],
      createdAt: daysAgo(8, 10),
      updatedAt: daysAgo(6, 17)
    },
    {
      id: 'cmp-6509',
      trackingId: 'JS360-2026-6509',
      citizenId: null,
      citizenName: 'Farhan Siddiqui',
      citizenEmail: 'farhan.s@example.com',
      citizenPhone: '+91 98990 11223',
      title: 'Flickering high-mast street lamp at Janpath intersection',
      description:
        'High-mast pole light near Janpath crossing keeps tripping every 15 minutes during evening rush hours.',
      category: 'Broken Streetlights',
      priority: 'Medium',
      status: 'In Progress',
      assignedDepartment: 'Streetlight & Electrical Wing',
      location: {
        address: 'Janpath Road Crossing, New Delhi',
        ward: 'Connaught Place Ward 12',
        lat: 28.6267,
        lng: 77.2192
      },
      imageUrl: '/uploads/samples/streetlight.svg',
      adminRemarks: 'Electrical technician inspecting underground armor cable relay.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Broken Streetlights',
        confidence: 91,
        suggestedPriority: 'Medium',
        suggestedDepartment: 'Streetlight & Electrical Wing'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Farhan Siddiqui', timestamp: daysAgo(4, 18) },
        { status: 'Under Review', note: 'Checked grid telemetry.', updatedBy: 'Control Desk', timestamp: daysAgo(4, 20) },
        { status: 'Assigned', note: 'Assigned to Streetlight & Electrical Wing.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(3, 10) },
        { status: 'In Progress', note: 'Technician inspecting underground relay.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(1, 14) }
      ],
      createdAt: daysAgo(4, 18),
      updatedAt: daysAgo(1, 14)
    },
    {
      id: 'cmp-6610',
      trackingId: 'JS360-2026-6610',
      citizenId: null,
      citizenName: 'Ananya Deshmukh',
      citizenEmail: 'ananya.d@example.com',
      citizenPhone: '+91 97111 88776',
      title: 'Leaking municipal water valve near ITO Bus Stop',
      description:
        'Continuous underground water valve leak creating muddy puddles along the footpath near ITO intersection.',
      category: 'Water Leakage',
      priority: 'High',
      status: 'Resolved',
      assignedDepartment: 'Water Supply Board',
      location: {
        address: 'Bahadur Shah Zafar Marg, Near ITO, New Delhi',
        ward: 'ITO Civic Ward 15',
        lat: 28.6285,
        lng: 77.2410
      },
      imageUrl: '/uploads/samples/waterleak.svg',
      adminRemarks: 'Sluice valve gasket replaced and pressure tested successfully.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Water Leakage',
        confidence: 92,
        suggestedPriority: 'High',
        suggestedDepartment: 'Water Supply Board'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Ananya Deshmukh', timestamp: daysAgo(9, 8) },
        { status: 'Under Review', note: 'Confirmed valve chamber leak.', updatedBy: 'Control Desk', timestamp: daysAgo(9, 10) },
        { status: 'Assigned', note: 'Assigned to Water Supply Board.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(8, 9) },
        { status: 'In Progress', note: 'Crew replacing valve packing.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(8, 14) },
        { status: 'Resolved', note: 'Sluice valve gasket replaced and tested.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(7, 17) }
      ],
      createdAt: daysAgo(9, 8),
      updatedAt: daysAgo(7, 17)
    },
    {
      id: 'cmp-6711',
      trackingId: 'JS360-2026-6711',
      citizenId: null,
      citizenName: 'Suresh Kulkarni',
      citizenEmail: 'suresh.k@example.com',
      citizenPhone: '+91 98104 33991',
      title: 'Open sewer manhole cover damaged in Paharganj Lane 3',
      description:
        'Concrete manhole rim cracked and partially open on residential lane, posing immediate hazard to children and vehicles.',
      category: 'Drainage & Sewage',
      priority: 'Critical',
      status: 'Assigned',
      assignedDepartment: 'Drainage & Sewerage Board',
      location: {
        address: 'Lane 3, Main Bazaar, Paharganj, New Delhi',
        ward: 'Paharganj Ward 9',
        lat: 28.6448,
        lng: 77.2115
      },
      imageUrl: '/uploads/samples/drainage.svg',
      adminRemarks: 'Heavy-duty FRP manhole cover dispatched with safety barricades.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Drainage & Sewage',
        confidence: 94,
        suggestedPriority: 'Critical',
        suggestedDepartment: 'Drainage & Sewerage Board'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Suresh Kulkarni', timestamp: daysAgo(1, 9) },
        { status: 'Under Review', note: 'Marked Critical due to open manhole hazard.', updatedBy: 'Control Desk', timestamp: daysAgo(1, 10) },
        { status: 'Assigned', note: 'Heavy-duty FRP cover dispatched.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(0, 11) }
      ],
      createdAt: daysAgo(1, 9),
      updatedAt: daysAgo(0, 11)
    },
    {
      id: 'cmp-6812',
      trackingId: 'JS360-2026-6812',
      citizenId: null,
      citizenName: 'Kavita Krishnan',
      citizenEmail: 'kavita.k@example.com',
      citizenPhone: '+91 98188 66554',
      title: 'Bus shelter roof sheet loose at Kasturba Gandhi Marg',
      description:
        'Corrugated metal canopy panel at the bus stop is loose and rattling dangerously during strong winds.',
      category: 'Public Infrastructure',
      priority: 'High',
      status: 'Resolved',
      assignedDepartment: 'Public Works Department (PWD)',
      location: {
        address: 'Kasturba Gandhi Marg Bus Stop, New Delhi',
        ward: 'Connaught Place Ward 12',
        lat: 28.6274,
        lng: 77.2236
      },
      imageUrl: '/uploads/samples/infrastructure.svg',
      adminRemarks: 'Shelter roof bolted securely and structural frame inspected.',
      aiInsights: {
        engine: 'rule-based',
        suggestedCategory: 'Public Infrastructure',
        confidence: 90,
        suggestedPriority: 'High',
        suggestedDepartment: 'Public Works Department (PWD)'
      },
      timeline: [
        { status: 'Submitted', note: 'Complaint registered by citizen.', updatedBy: 'Kavita Krishnan', timestamp: daysAgo(5, 12) },
        { status: 'Under Review', note: 'Verified structural safety ticket.', updatedBy: 'Control Desk', timestamp: daysAgo(5, 14) },
        { status: 'Assigned', note: 'Assigned to Public Works Department (PWD).', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(4, 10) },
        { status: 'In Progress', note: 'Fabrication crew tightening canopy fasteners.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(4, 15) },
        { status: 'Resolved', note: 'Shelter roof bolted securely.', updatedBy: 'Rajeshwar Iyer', timestamp: daysAgo(3, 17) }
      ],
      createdAt: daysAgo(5, 12),
      updatedAt: daysAgo(3, 17)
    }
  ];

  return { users, complaints };
}
