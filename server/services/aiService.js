export const CATEGORIES = [
  'Road Damage & Potholes',
  'Garbage & Sanitation',
  'Water Leakage',
  'Broken Streetlights',
  'Drainage & Sewage',
  'Public Infrastructure',
];

export const DEPARTMENT_MAP = {
  'Road Damage & Potholes': 'Roads & Highways Department',
  'Garbage & Sanitation': 'Sanitation & Waste Management',
  'Water Leakage': 'Water Supply Board',
  'Broken Streetlights': 'Streetlight & Electrical Wing',
  'Drainage & Sewerage': 'Drainage & Sewerage Board',
  'Drainage & Sewage': 'Drainage & Sewerage Board',
  'Public Infrastructure': 'Public Works Department (PWD)',
};

const CATEGORY_KEYWORDS = {
  'Road Damage & Potholes': [
    'pothole', 'potholes', 'road', 'asphalt', 'crater', 'pavement', 'crack',
    'speed breaker', 'highway', 'tar', 'footpath', 'sidewalk', 'cave-in', 'bridge',
  ],
  'Garbage & Sanitation': [
    'garbage', 'trash', 'waste', 'rubbish', 'dump', 'litter', 'dustbin',
    'bin', 'sanitation', 'smell', 'stink', 'compost', 'dead animal', 'cleaning',
    'sweeping', 'plastic', 'overflowing',
  ],
  'Water Leakage': [
    'water', 'pipe', 'pipeline', 'leak', 'leakage', 'burst', 'tap',
    'supply', 'drinking water', 'valve', 'flooding street', 'hydrant', 'tank',
  ],
  'Broken Streetlights': [
    'streetlight', 'street light', 'lamp', 'bulb', 'dark', 'lighting',
    'pole', 'electricity', 'sparking', 'wire', 'outage', 'flickering', 'led',
  ],
  'Drainage & Sewage': [
    'drain', 'drainage', 'sewage', 'sewer', 'manhole', 'gutter', 'clogged',
    'blocked', 'stagnant', 'overflow', 'stormwater', 'nala', 'foul',
  ],
  'Public Infrastructure': [
    'park', 'bench', 'toilet', 'bus stop', 'shelter', 'railing', 'wall',
    'signage', 'traffic signal', 'school', 'hospital', 'community center', 'playground',
  ],
};

const CRITICAL_TERMS = [
  'live wire', 'electrocution', 'spark', 'collapse', 'collapsed', 'open manhole',
  'accident', 'injury', 'hospital', 'school', 'emergency', 'burst main', 'flooded',
  'danger', 'hazardous', 'toxic', 'highway',
];

const HIGH_TERMS = [
  'major', 'severe', 'overflowing', 'blocked', 'days', 'week', 'darkness',
  'unsafe', 'broken', 'massive', 'deep', 'stinking', 'health hazard', 'main road',
];

const LOW_TERMS = [
  'minor', 'small', 'paint', 'faded', 'bench', 'cosmetic', 'trimmed', 'signboard',
];

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'in', 'to', 'of', 'for',
  'near', 'with', 'this', 'that', 'from', 'has', 'have', 'been', 'are', 'was',
  'very', 'here', 'there', 'please', 'fix', 'issue', 'problem', 'complaint',
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

export function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return Infinity;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Deterministic rule-based Smart Civic AI analysis.
 * Honestly identifies itself as Rule-Based Civic NLP Engine unless an external AI key is explicitly wired.
 */
export function analyzeComplaintText({ title = '', description = '', category = '' }) {
  const combined = `${title} ${description}`.toLowerCase();

  let bestCategory = CATEGORIES.includes(category) ? category : 'Public Infrastructure';
  let bestScore = 0;
  let matchedKeywords = [];

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const hits = keywords.filter((kw) => combined.includes(kw));
    const score = hits.reduce((sum, kw) => sum + (kw.includes(' ') ? 2 : 1), 0);
    if (score > bestScore) {
      bestScore = score;
      bestCategory = cat;
      matchedKeywords = hits;
    }
  }

  let suggestedPriority = 'Medium';
  let priorityReason = 'Standard civic SLA prioritization based on issue description.';

  const criticalHit = CRITICAL_TERMS.find((t) => combined.includes(t));
  const highHit = HIGH_TERMS.find((t) => combined.includes(t));
  const lowHit = LOW_TERMS.find((t) => combined.includes(t));

  if (criticalHit) {
    suggestedPriority = 'Critical';
    priorityReason = `Safety or critical infrastructure cue detected ("${criticalHit}").`;
  } else if (highHit || bestCategory === 'Water Leakage' || bestCategory === 'Drainage & Sewage') {
    suggestedPriority = 'High';
    priorityReason = highHit
      ? `High-impact cue detected ("${highHit}") requiring expedited field dispatch.`
      : `${bestCategory} issues typically require rapid containment to prevent escalation.`;
  } else if (lowHit) {
    suggestedPriority = 'Low';
    priorityReason = `Routine maintenance cue detected ("${lowHit}").`;
  }

  const confidence = bestScore > 0 ? Math.min(96, 64 + bestScore * 8) : 55;
  const suggestedDepartment =
    DEPARTMENT_MAP[bestCategory] || 'Public Works Department (PWD)';

  return {
    suggestedCategory: bestCategory,
    suggestedPriority,
    priorityReason,
    suggestedDepartment,
    confidence,
    matchedKeywords: matchedKeywords.slice(0, 5),
    engine: 'Rule-Based Civic NLP Engine (Local Fallback)',
  };
}

/**
 * Detects potential duplicate complaints using text similarity + geographic proximity.
 */
export function findPotentialDuplicates(
  { title = '', description = '', lat, lng, category = '' },
  existingComplaints = []
) {
  const queryTokens = new Set(tokenize(`${title} ${description}`));
  if (queryTokens.size === 0) return [];

  const matches = [];

  for (const item of existingComplaints) {
    if (item.status === 'Resolved') continue;

    const itemTokens = new Set(tokenize(`${item.title} ${item.description}`));
    if (itemTokens.size === 0) continue;

    let intersection = 0;
    for (const token of queryTokens) {
      if (itemTokens.has(token)) intersection += 1;
    }
    const union = new Set([...queryTokens, ...itemTokens]).size;
    const jaccard = union > 0 ? intersection / union : 0;

    const dist = haversineDistanceMeters(
      Number(lat),
      Number(lng),
      Number(item.location?.lat),
      Number(item.location?.lng)
    );

    const sameCategoryBonus = category && item.category === category ? 0.12 : 0;
    const proximityBonus = dist <= 300 ? 0.28 : dist <= 1000 ? 0.16 : dist <= 2500 ? 0.06 : 0;
    const compositeScore = Math.min(0.98, jaccard * 0.85 + sameCategoryBonus + proximityBonus);

    if ((jaccard >= 0.18 && dist <= 2500) || compositeScore >= 0.38) {
      matches.push({
        trackingId: item.trackingId,
        title: item.title,
        category: item.category,
        status: item.status,
        address: item.location?.address || '',
        similarityPercent: Math.round(compositeScore * 100),
        distanceMeters: Number.isFinite(dist) ? Math.round(dist) : null,
      });
    }
  }

  return matches.sort((a, b) => b.similarityPercent - a.similarityPercent).slice(0, 3);
}
