import express from 'express';
import {
  analyzeComplaintText,
  findPotentialDuplicates,
} from '../services/aiService.js';
import { listAllComplaints } from '../store/dataStore.js';

const router = express.Router();

router.post('/analyze', async (req, res) => {
  try {
    const { title = '', description = '', category = '', lat, lng } = req.body || {};
    const analysis = analyzeComplaintText({ title, description, category });
    const existing = await listAllComplaints();
    const duplicates = findPotentialDuplicates(
      {
        title,
        description,
        lat,
        lng,
        category: category || analysis.suggestedCategory,
      },
      existing
    );

    res.json({
      ...analysis,
      duplicates,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Smart analysis failed.' });
  }
});

export default router;
