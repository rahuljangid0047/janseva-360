import {
  CATEGORY_TO_DEPARTMENT,
  COMPLAINT_CATEGORIES
} from '../config/constants.js';

const CATEGORY_RULES = [
  {
    category: 'Road Damage & Potholes',
    keywords: [
      'pothole', 'potholes', 'road', 'asphalt', 'crack', 'crater', 'pavement',
      'footpath', 'highway', 'speed breaker', 'tar', 'damaged street', 'sinkhole',
      'uneven road', 'divider', 'bridge'
    ]
  },
  {
    category: 'Garbage & Sanitation',
    keywords: [
      'garbage', 'trash', 'waste', 'dump', 'litter', 'sanitation', 'dustbin',
      'bin', 'stink', 'smell', 'foul', 'sweeping', 'debris', 'plastic', 'cleanliness',
      'rubbish', 'overflowing bin', 'dead animal', 'filth'
    ]
  },
  {
    category: 'Water Leakage',
    keywords: [
      'water', 'pipe', 'leak', 'leakage', 'burst', 'pipeline', 'tap', 'supply',
      'drinking water', 'contaminated', 'tanker', 'valve', 'flooding water', 'wasting water'
    ]
  },
  {
    category: 'Broken Streetlights',
    keywords: [
      'streetlight', 'street light', 'lamp', 'light', 'dark', 'bulb', 'pole',
      'flickering', 'blackout', 'wiring', 'electric pole', 'outage', 'unlit', 'darkness'
    ]
  },
  {
    category: 'Drainage & Sewage',
    keywords: [
      'drain', 'drainage', 'sewage', 'sewer', 'manhole', 'gutter', 'clogged',
      'blocked drain', 'overflow', 'waterlogging', 'stagnant', 'stormwater', 'nala', 'culvert'
    ]
  },
  {
    category: 'Public Infrastructure',
    keywords: [
      'park', 'bench', 'toilet', 'public toilet', 'bus stop', 'bus shelter', 'signage',
      'traffic signal', 'railing', 'wall', 'boundary', 'community', 'playground', 'tree'
    ]
  }
];

const CRITICAL_SIGNALS = [
  'live wire', 'electrocution', 'open manhole', 'sinkhole', 'hospital', 'school',
  'emergency', 'collapse', 'major burst', 'highway', 'accident', 'dangerous',
  'flooded', 'severe', 'urgent', 'sparking', 'toxic', 'hazard'
];

const HIGH_SIGNALS = [
  'overflowing', 'blocked', 'broken', 'completely dark', 'days', 'week',
  'main road', 'junction', 'heavy traffic', 'disease', 'mosquito', 'contaminated',
  'no water', 'deep pothole', 'large pile', 'unsafe'
];

const MEDIUM_SIGNALS = [
  'leaking', 'flickering', 'damaged', 'smell', 'garbage', 'crack', 'clogged',
  'repair', 'cleaning', 'partial'
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'near', 'are', 'was',
  'were', 'been', 'have', 'has', 'had', 'not', 'but', 'very', 'here', 'there',
  'please', 'issue', 'problem', 'complaint', 'area', 'sector', 'block', 'road'
]);

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return Infinity;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function jaccardSimilarity(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function suggestCategory(title = '', description = '', fallbackCategory = '') {
  const combined = `${title} ${description}`.toLowerCase();
  let bestCategory =
    fallbackCategory && COMPLAINT_CATEGORIES.includes(fallbackCategory)
      ? fallbackCategory
      : 'Public Infrastructure';
  let bestScore = 0;
  const matchedKeywords = [];

  for (const rule of CATEGORY_RULES) {
    let score = 0;
    const hits = [];
    for (const kw of rule.keywords) {
      if (combined.includes(kw)) {
        score += kw.includes(' ') ? 2.5 : 1.5;
        hits.push(kw);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = rule.category;
      matchedKeywords.length = 0;
      matchedKeywords.push(...hits);
    }
  }

  const confidence =
    bestScore === 0
      ? 52
      : Math.min(97, Math.round((0.62 + bestScore * 0.08) * 100));

  return {
    suggestedCategory: bestCategory,
    confidence,
    matchedKeywords: matchedKeywords.slice(0, 4)
  };
}

export function suggestPriority(title = '', description = '', category = '') {
  const combined = `${title} ${description}`.toLowerCase();

  for (const sig of CRITICAL_SIGNALS) {
    if (combined.includes(sig)) {
      return {
        suggestedPriority: 'Critical',
        reason: `Safety or emergency signal detected ("${sig}")`
      };
    }
  }

  for (const sig of HIGH_SIGNALS) {
    if (combined.includes(sig)) {
      return {
        suggestedPriority: 'High',
        reason: `High-impact disruption signal detected ("${sig}")`
      };
    }
  }

  if (category === 'Drainage & Sewage' || category === 'Water Leakage') {
    return {
      suggestedPriority: 'High',
      reason: 'Essential utility / public health category'
    };
  }

  for (const sig of MEDIUM_SIGNALS) {
    if (combined.includes(sig)) {
      return {
        suggestedPriority: 'Medium',
        reason: `Standard civic maintenance signal detected ("${sig}")`
      };
    }
  }

  return {
    suggestedPriority: title.trim().length > 10 ? 'Medium' : 'Low',
    reason: 'Routine municipal maintenance priority'
  };
}

export function recommendDepartment(category) {
  return (
    CATEGORY_TO_DEPARTMENT[category] ||
    CATEGORY_TO_DEPARTMENT['Public Infrastructure']
  );
}

export function detectDuplicates(
  { title = '', description = '', category = '', lat = null, lng = null },
  existingComplaints = []
) {
  const inputTokens = tokenize(`${title} ${description}`);
  const matches = [];

  for (const item of existingComplaints) {
    if (!item || item.status === 'Resolved') continue;

    const itemTokens = tokenize(`${item.title || ''} ${item.description || ''}`);
    const textSimilarity = jaccardSimilarity(inputTokens, itemTokens);

    const itemLat = Number(item.location?.lat);
    const itemLng = Number(item.location?.lng);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng) && Number.isFinite(itemLat) && Number.isFinite(itemLng);

    const distanceKm = hasCoords
      ? haversineDistanceKm(lat, lng, itemLat, itemLng)
      : Infinity;

    const sameCategory = category && item.category === category;
    const isNearby = distanceKm <= 0.8;
    const score =
      textSimilarity * 0.65 +
      (sameCategory ? 0.2 : 0) +
      (isNearby ? Math.max(0, 0.35 * (1 - distanceKm / 0.8)) : 0);

    if (
      textSimilarity >= 0.25 ||
      (sameCategory && isNearby && textSimilarity >= 0.1) ||
      score >= 0.42
    ) {
      matches.push({
        id: item.id,
        trackingId: item.trackingId,
        title: item.title,
        category: item.category,
        status: item.status,
        address: item.location?.address || '',
        distanceMeters: Number.isFinite(distanceKm) ? Math.round(distanceKm * 1000) : null,
        similarityPercent: Math.min(98, Math.round(score * 100))
      });
    }
  }

  return matches
    .sort((a, b) => b.similarityPercent - a.similarityPercent)
    .slice(0, 3);
}

export function analyzeComplaint(payload, existingComplaints = []) {
  const { title = '', description = '', category = '', lat = null, lng = null } = payload;

  const categoryAnalysis = suggestCategory(title, description, category);
  const resolvedCategory =
    category && COMPLAINT_CATEGORIES.includes(category)
      ? category
      : categoryAnalysis.suggestedCategory;

  const priorityAnalysis = suggestPriority(title, description, categoryAnalysis.suggestedCategory);
  const suggestedDepartment = recommendDepartment(categoryAnalysis.suggestedCategory);
  const duplicates = detectDuplicates(
    {
      title,
      description,
      category: resolvedCategory,
      lat: lat !== null && lat !== '' ? Number(lat) : null,
      lng: lng !== null && lng !== '' ? Number(lng) : null
    },
    existingComplaints
  );

  return {
    engine: 'rule-based',
    engineLabel: 'Rule-Based Smart Civic Triage Engine',
    suggestedCategory: categoryAnalysis.suggestedCategory,
    confidence: categoryAnalysis.confidence,
    matchedKeywords: categoryAnalysis.matchedKeywords,
    suggestedPriority: priorityAnalysis.suggestedPriority,
    priorityReason: priorityAnalysis.reason,
    suggestedDepartment,
    duplicates
  };
}
