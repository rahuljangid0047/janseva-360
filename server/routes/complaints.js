import express from 'express';
import {
  createComplaint,
  findComplaintByTrackingId,
  generateUniqueTrackingId,
  listAllComplaints,
  listComplaintsByCitizen,
} from '../store/dataStore.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadComplaintImage } from '../middleware/upload.js';
import {
  CATEGORIES,
  DEPARTMENT_MAP,
  analyzeComplaintText,
} from '../services/aiService.js';

const router = express.Router();

function toPublicComplaint(c) {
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
    adminRemarks: c.adminRemarks,
    imageUrl: c.imageUrl,
    location: c.location,
    aiInsights: c.aiInsights,
    timeline: c.timeline,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

router.get('/stats', async (_req, res) => {
  try {
    const all = await listAllComplaints();
    const total = all.length;
    const resolved = all.filter((c) => c.status === 'Resolved').length;
    const inProgress = all.filter((c) =>
      ['Assigned', 'In Progress'].includes(c.status)
    ).length;
    const pending = all.filter((c) =>
      ['Submitted', 'Under Review'].includes(c.status)
    ).length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    res.json({
      total,
      resolved,
      inProgress,
      pending,
      resolutionRate,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load statistics.' });
  }
});

router.get('/public', async (req, res) => {
  try {
    const { category, status, limit } = req.query;
    let items = await listAllComplaints();

    if (category && category !== 'All') {
      items = items.filter((c) => c.category === category);
    }
    if (status && status !== 'All') {
      items = items.filter((c) => c.status === status);
    }

    const parsedLimit = Number(limit);
    if (Number.isFinite(parsedLimit) && parsedLimit > 0) {
      items = items.slice(0, parsedLimit);
    }

    res.json({ complaints: items.map(toPublicComplaint) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load public complaints.' });
  }
});

router.get('/mine', requireAuth, async (req, res) => {
  try {
    const mine = await listComplaintsByCitizen(req.user);
    res.json({ complaints: mine });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load your complaints.' });
  }
});

router.get('/track/:trackingId', async (req, res) => {
  try {
    const complaint = await findComplaintByTrackingId(req.params.trackingId);
    if (!complaint) {
      return res.status(404).json({
        error: `No complaint found matching tracking ID "${req.params.trackingId}".`,
      });
    }
    res.json({ complaint: toPublicComplaint(complaint) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to track complaint.' });
  }
});

router.post(
  '/',
  optionalAuth,
  (req, res, next) => {
    uploadComplaintImage.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Image upload failed.' });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      const body = req.body || {};
      const citizenName = (body.citizenName || req.user?.name || '').trim();
      const citizenEmail = (body.citizenEmail || req.user?.email || '').trim().toLowerCase();
      const citizenPhone = String(body.citizenPhone || '').trim();
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      const category = String(body.category || '').trim();
      const address = String(body.address || '').trim();
      const ward = String(body.ward || 'Central Ward').trim();
      const lat = Number(body.lat);
      const lng = Number(body.lng);

      if (!citizenName || !citizenEmail || !citizenPhone) {
        return res.status(400).json({
          error: 'Citizen name, email, and phone number are required.',
        });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(citizenEmail)) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      if (!title || title.length < 5) {
        return res.status(400).json({
          error: 'Please enter a descriptive complaint title (at least 5 characters).',
        });
      }
      if (!description || description.length < 15) {
        return res.status(400).json({
          error: 'Please provide more details in the description (at least 15 characters).',
        });
      }
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'Please select a valid complaint category.' });
      }
      if (!address) {
        return res.status(400).json({ error: 'Location address is required.' });
      }
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return res.status(400).json({
          error: 'Please select a valid pin location on the map.',
        });
      }

      const ai = analyzeComplaintText({ title, description, category });
      const requestedPriority = ['Low', 'Medium', 'High', 'Critical'].includes(body.priority)
        ? body.priority
        : ai.suggestedPriority;

      const trackingId = await generateUniqueTrackingId();
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';
      const now = new Date().toISOString();

      const complaint = await createComplaint({
        trackingId,
        citizenId: req.user?.id || null,
        citizenName,
        citizenEmail,
        citizenPhone,
        title,
        description,
        category,
        priority: requestedPriority,
        status: 'Submitted',
        assignedDepartment: DEPARTMENT_MAP[category] || ai.suggestedDepartment,
        adminRemarks: '',
        imageUrl,
        location: {
          address,
          ward,
          lat,
          lng,
        },
        aiInsights: {
          suggestedCategory: ai.suggestedCategory,
          suggestedPriority: ai.suggestedPriority,
          suggestedDepartment: ai.suggestedDepartment,
          confidence: ai.confidence,
          engine: ai.engine,
        },
        timeline: [
          {
            status: 'Submitted',
            timestamp: now,
            note: `Complaint registered${imageUrl ? ' with photo evidence' : ''}. Recommended dept: ${
              DEPARTMENT_MAP[category] || ai.suggestedDepartment
            }.`,
            updatedBy: citizenName,
          },
        ],
      });

      res.status(201).json({
        message: 'Complaint submitted successfully.',
        trackingId: complaint.trackingId,
        complaint: toPublicComplaint(complaint),
      });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to submit complaint.' });
    }
  }
);

export default router;
