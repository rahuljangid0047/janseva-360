import { Router } from 'express';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  MUNICIPAL_DEPARTMENTS
} from '../config/constants.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { listAllComplaints, updateComplaintById } from '../utils/store.js';
import { computeStats } from './complaints.js';

const router = Router();

router.use(requireAuth, requireAdmin);

function buildTrendsAndCategories(complaints) {
  const byCategory = COMPLAINT_CATEGORIES.map((category) => {
    const items = complaints.filter((c) => c.category === category);
    const resolved = items.filter((c) => c.status === 'Resolved').length;
    return {
      category: category.split(' & ')[0],
      fullCategory: category,
      active: items.length - resolved,
      resolved
    };
  });

  // 14-day rolling trend
  const dayBuckets = new Map();
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    dayBuckets.set(key, { key, label, submitted: 0, resolved: 0 });
  }

  for (const c of complaints) {
    const createdKey = new Date(c.createdAt).toISOString().slice(0, 10);
    if (dayBuckets.has(createdKey)) {
      dayBuckets.get(createdKey).submitted += 1;
    }
    if (c.status === 'Resolved') {
      const updatedKey = new Date(c.updatedAt || c.createdAt).toISOString().slice(0, 10);
      if (dayBuckets.has(updatedKey)) {
        dayBuckets.get(updatedKey).resolved += 1;
      } else if (dayBuckets.has(createdKey)) {
        dayBuckets.get(createdKey).resolved += 1;
      }
    }
  }

  return {
    summary: computeStats(complaints),
    trends: Array.from(dayBuckets.values()),
    byCategory
  };
}

router.get('/complaints', async (req, res, next) => {
  try {
    const all = await listAllComplaints();
    const { search = '', category = 'All', status = 'All', date = '' } = req.query;

    const q = String(search).trim().toLowerCase();
    const filtered = all.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (status !== 'All' && c.status !== status) return false;
      if (date) {
        const createdDay = new Date(c.createdAt).toISOString().slice(0, 10);
        if (createdDay !== date) return false;
      }
      if (q) {
        const hay = `${c.trackingId} ${c.title} ${c.citizenName} ${c.location?.address || ''} ${c.assignedDepartment}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    res.json({
      complaints: filtered
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/complaints/:id', async (req, res, next) => {
  try {
    const { status, assignedDepartment, priority, adminRemarks } = req.body || {};

    if (status && !COMPLAINT_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid complaint status value.' });
    }
    if (priority && !COMPLAINT_PRIORITIES.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority level.' });
    }
    if (
      assignedDepartment &&
      assignedDepartment !== 'Pending Assignment' &&
      !MUNICIPAL_DEPARTMENTS.includes(assignedDepartment)
    ) {
      return res.status(400).json({ error: 'Invalid department selected.' });
    }

    const updated = await updateComplaintById(req.params.id, (current) => {
      const nextStatus = status || current.status;
      const nextDept = assignedDepartment || current.assignedDepartment;
      const nextPriority = priority || current.priority;
      const nextRemark =
        typeof adminRemarks === 'string' && adminRemarks.trim()
          ? adminRemarks.trim()
          : current.adminRemarks;

      const timeline = [...(current.timeline || [])];
      const statusChanged = nextStatus !== current.status;
      const deptChanged = nextDept !== current.assignedDepartment;
      const remarkChanged =
        typeof adminRemarks === 'string' &&
        adminRemarks.trim() &&
        adminRemarks.trim() !== current.adminRemarks;

      if (statusChanged || deptChanged || remarkChanged) {
        let note = nextRemark;
        if (!remarkChanged && deptChanged && !statusChanged) {
          note = `Assigned to ${nextDept}.`;
        } else if (!remarkChanged && statusChanged) {
          note = `Status updated to ${nextStatus}${nextDept !== 'Pending Assignment' ? ` (${nextDept})` : ''}.`;
        }
        timeline.push({
          status: nextStatus,
          note,
          updatedBy: req.user.name,
          timestamp: new Date().toISOString()
        });
      }

      return {
        status: nextStatus,
        assignedDepartment: nextDept,
        priority: nextPriority,
        adminRemarks: nextRemark,
        timeline
      };
    });

    if (!updated) {
      return res.status(404).json({ error: 'Complaint record not found.' });
    }

    return res.json({
      message: 'Complaint updated successfully.',
      complaint: updated
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/analytics', async (_req, res, next) => {
  try {
    const all = await listAllComplaints();
    res.json(buildTrendsAndCategories(all));
  } catch (err) {
    next(err);
  }
});

export default router;
