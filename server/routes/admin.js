import express from 'express';
import {
  findComplaintById,
  findComplaintByTrackingId,
  listAllComplaints,
  updateComplaintById,
} from '../store/dataStore.js';
import { requireAdmin } from '../middleware/auth.js';
import { CATEGORIES } from '../services/aiService.js';

const router = express.Router();

const VALID_STATUSES = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
];

const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

router.use(requireAdmin);

router.get('/complaints', async (req, res) => {
  try {
    const { search = '', category = 'All', status = 'All', date = '' } = req.query;
    let items = await listAllComplaints();

    if (category && category !== 'All') {
      items = items.filter((c) => c.category === category);
    }
    if (status && status !== 'All') {
      items = items.filter((c) => c.status === status);
    }
    if (date) {
      items = items.filter((c) => String(c.createdAt || '').slice(0, 10) === date);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (c) =>
          c.trackingId?.toLowerCase().includes(q) ||
          c.title?.toLowerCase().includes(q) ||
          c.citizenName?.toLowerCase().includes(q) ||
          c.location?.address?.toLowerCase().includes(q) ||
          c.assignedDepartment?.toLowerCase().includes(q)
      );
    }

    res.json({ complaints: items });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch complaints.' });
  }
});

router.patch('/complaints/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing =
      (await findComplaintById(id)) || (await findComplaintByTrackingId(id));

    if (!existing) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const { status, assignedDepartment, adminRemarks, priority } = req.body || {};
    const updates = {};

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status value.' });
      }
      updates.status = status;
    }

    if (priority !== undefined) {
      if (!VALID_PRIORITIES.includes(priority)) {
        return res.status(400).json({ error: 'Invalid priority value.' });
      }
      updates.priority = priority;
    }

    if (assignedDepartment !== undefined) {
      updates.assignedDepartment = String(assignedDepartment).trim();
    }

    if (adminRemarks !== undefined) {
      updates.adminRemarks = String(adminRemarks).trim();
    }

    const nextStatus = updates.status || existing.status;
    const statusChanged = nextStatus !== existing.status;
    const deptChanged =
      updates.assignedDepartment !== undefined &&
      updates.assignedDepartment !== existing.assignedDepartment;
    const remarksAdded =
      updates.adminRemarks !== undefined &&
      updates.adminRemarks.length > 0 &&
      updates.adminRemarks !== existing.adminRemarks;

    const timeline = Array.isArray(existing.timeline) ? [...existing.timeline] : [];
    if (statusChanged || deptChanged || remarksAdded) {
      const noteParts = [];
      if (deptChanged && updates.assignedDepartment) {
        noteParts.push(`Assigned to ${updates.assignedDepartment}`);
      }
      if (updates.adminRemarks) {
        noteParts.push(updates.adminRemarks);
      } else if (statusChanged) {
        noteParts.push(`Status updated to ${nextStatus}`);
      }

      timeline.push({
        status: nextStatus,
        timestamp: new Date().toISOString(),
        note: noteParts.join(' — '),
        updatedBy: req.user?.name || 'Municipal Admin',
      });
      updates.timeline = timeline;
    }

    const updated = await updateComplaintById(existing.id, updates);
    res.json({
      message: 'Complaint updated successfully.',
      complaint: updated,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update complaint.' });
  }
});

router.get('/analytics', async (_req, res) => {
  try {
    const all = await listAllComplaints();
    const total = all.length;
    const resolved = all.filter((c) => c.status === 'Resolved').length;
    const pending = all.filter((c) =>
      ['Submitted', 'Under Review'].includes(c.status)
    ).length;
    const inProgress = all.filter((c) =>
      ['Assigned', 'In Progress'].includes(c.status)
    ).length;

    const byCategory = CATEGORIES.map((cat) => {
      const list = all.filter((c) => c.category === cat);
      const catResolved = list.filter((c) => c.status === 'Resolved').length;
      return {
        category: cat.split(' & ')[0],
        fullCategory: cat,
        total: list.length,
        resolved: catResolved,
        active: list.length - catResolved,
        resolutionRate: list.length > 0 ? Math.round((catResolved / list.length) * 100) : 0,
      };
    });

    const byStatus = VALID_STATUSES.map((st) => ({
      status: st,
      count: all.filter((c) => c.status === st).length,
    }));

    // Build a 14-day trend window for charts
    const today = new Date();
    const trendMap = new Map();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      trendMap.set(key, { date: key, label, submitted: 0, resolved: 0 });
    }

    for (const c of all) {
      const createdKey = String(c.createdAt || '').slice(0, 10);
      if (trendMap.has(createdKey)) {
        trendMap.get(createdKey).submitted += 1;
      }
      if (c.status === 'Resolved') {
        const resolvedEvent = [...(c.timeline || [])]
          .reverse()
          .find((ev) => ev.status === 'Resolved');
        const resolvedKey = String(
          resolvedEvent?.timestamp || c.updatedAt || ''
        ).slice(0, 10);
        if (trendMap.has(resolvedKey)) {
          trendMap.get(resolvedKey).resolved += 1;
        }
      }
    }

    res.json({
      summary: {
        total,
        pending,
        inProgress,
        resolved,
        resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
      },
      byCategory,
      byStatus,
      trends: Array.from(trendMap.values()),
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to compute analytics.' });
  }
});

export default router;
