import { Router } from 'express';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES
} from '../config/constants.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { persistComplaintImage, uploadComplaintImage } from '../middleware/upload.js';
import { analyzeComplaint } from '../utils/smartAi.js';
import {
  createComplaint,
  findComplaintById,
  findComplaintByTrackingId,
  generateUniqueTrackingId,
  listAllComplaints,
  updateComplaintById
} from '../utils/store.js';

const router = Router();

export function toPublicComplaint(c) {
  return {
    id: c.id,
    trackingId: c.trackingId,
    citizenName: c.citizenName,
    title: c.title,
    description: c.description,
    category: c.category,
    priority: c.priority,
    status: c.status,
    assignedDepartment: c.assignedDepartment,
    location: c.location,
    imageUrl: c.imageUrl,
    adminRemarks: c.adminRemarks,
    aiInsights: c.aiInsights,
    timeline: c.timeline,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt
  };
}

export function computeStats(complaints) {
  const total = complaints.length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;
  const inProgress = complaints.filter(
    (c) => c.status === 'Assigned' || c.status === 'In Progress'
  ).length;
  const pending = complaints.filter(
    (c) => c.status === 'Submitted' || c.status === 'Under Review'
  ).length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return { total, resolved, inProgress, pending, resolutionRate };
}

router.get('/stats', async (_req, res, next) => {
  try {
    const all = await listAllComplaints();
    res.json(computeStats(all));
  } catch (err) {
    next(err);
  }
});

router.get('/public', async (req, res, next) => {
  try {
    const all = await listAllComplaints();
    const { category, status, limit } = req.query;

    let filtered = all.filter((c) => {
      if (category && category !== 'All' && c.category !== category) return false;
      if (status && status !== 'All' && c.status !== status) return false;
      return true;
    });

    if (limit && Number(limit) > 0) {
      filtered = filtered.slice(0, Number(limit));
    }

    res.json({
      stats: computeStats(all),
      complaints: filtered.map(toPublicComplaint)
    });
  } catch (err) {
    next(err);
  }
});

router.get('/track/:trackingId', async (req, res, next) => {
  try {
    const complaint = await findComplaintByTrackingId(req.params.trackingId);
    if (!complaint) {
      return res.status(404).json({
        error: `No complaint found with Tracking ID "${req.params.trackingId}". Please verify and try again.`
      });
    }
    return res.json({ complaint: toPublicComplaint(complaint) });
  } catch (err) {
    return next(err);
  }
});

router.post('/', optionalAuth, uploadComplaintImage.single('image'), async (req, res, next) => {
  try {
    const body = req.body || {};
    const citizenName = (body.citizenName || req.user?.name || '').trim();
    const citizenEmail = (body.citizenEmail || body.email || req.user?.email || '')
      .trim()
      .toLowerCase();
    const citizenPhone = (body.citizenPhone || body.phone || req.user?.phone || '').trim();
    const title = (body.title || '').trim();
    const description = (body.description || '').trim();
    const category = (body.category || '').trim();
    const address = (body.address || '').trim();
    const ward = (body.ward || req.user?.ward || 'Central Ward').trim();

    const lat = Number(body.lat ?? body.location?.lat);
    const lng = Number(body.lng ?? body.location?.lng);

    if (citizenName.length < 2) {
      return res.status(400).json({ error: 'Citizen name is required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(citizenEmail)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (citizenPhone.length < 7) {
      return res.status(400).json({ error: 'A valid phone number is required.' });
    }
    if (title.length < 5) {
      return res.status(400).json({ error: 'Complaint title must be at least 5 characters.' });
    }
    if (description.length < 15) {
      return res
        .status(400)
        .json({ error: 'Please provide a detailed description (at least 15 characters).' });
    }
    if (!COMPLAINT_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Please select a valid complaint category.' });
    }
    if (address.length < 4) {
      return res.status(400).json({ error: 'Please provide a street address or landmark.' });
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ error: 'Please select a location pin on the map.' });
    }

    const existing = await listAllComplaints();
    const aiResult = analyzeComplaint(
      { title, description, category, lat, lng },
      existing
    );

    const priority = COMPLAINT_PRIORITIES.includes(body.priority)
      ? body.priority
      : aiResult.suggestedPriority;

    let imageUrl = '';
    if (req.file) {
      imageUrl = await persistComplaintImage(req.file);
    } else if (typeof body.sampleImage === 'string' && body.sampleImage.startsWith('/uploads/')) {
      imageUrl = body.sampleImage;
    }

    const trackingId = await generateUniqueTrackingId();
    const now = new Date().toISOString();

    const created = await createComplaint({
      trackingId,
      citizenId: req.user?.id || null,
      citizenName,
      citizenEmail,
      citizenPhone,
      title,
      description,
      category,
      priority,
      status: 'Submitted',
      assignedDepartment: 'Pending Assignment',
      location: {
        address,
        ward,
        lat,
        lng
      },
      imageUrl,
      adminRemarks: `Complaint registered. Smart AI recommends routing to ${aiResult.suggestedDepartment}.`,
      aiInsights: {
        engine: aiResult.engine,
        suggestedCategory: aiResult.suggestedCategory,
        confidence: aiResult.confidence,
        suggestedPriority: aiResult.suggestedPriority,
        suggestedDepartment: aiResult.suggestedDepartment,
        duplicateScore: aiResult.duplicates[0]?.similarityPercent || 0
      },
      timeline: [
        {
          status: 'Submitted',
          note: 'Complaint submitted via JanSeva 360 portal.',
          updatedBy: citizenName,
          timestamp: now
        }
      ]
    });

    return res.status(201).json({
      message: 'Complaint registered successfully!',
      trackingId: created.trackingId,
      complaint: created,
      aiAnalysis: aiResult
    });
  } catch (err) {
    return next(err);
  }
});

const getMineHandler = async (req, res, next) => {
  try {
    const all = await listAllComplaints();
    const mine = all.filter(
      (c) =>
        (c.citizenId && String(c.citizenId) === String(req.user.id)) ||
        c.citizenEmail.toLowerCase() === req.user.email.toLowerCase()
    );

    res.json({
      stats: computeStats(mine),
      complaints: mine
    });
  } catch (err) {
    next(err);
  }
};

router.get('/mine', requireAuth, getMineHandler);
router.get('/my', requireAuth, getMineHandler);

router.post('/:id/upvote', async (req, res, next) => {
  try {
    const existing = await findComplaintById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }
    const updated = await updateComplaintById(req.params.id, (current) => ({
      upvotes: (current.upvotes || 0) + 1
    }));
    return res.json({ upvotes: updated.upvotes });
  } catch (err) {
    return next(err);
  }
});

export default router;
