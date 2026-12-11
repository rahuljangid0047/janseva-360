import mongoose from 'mongoose';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES
} from '../config/constants.js';

const timelineItemSchema = new mongoose.Schema(
  {
    status: { type: String, enum: COMPLAINT_STATUSES, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true, index: true },
    citizenId: { type: String, default: null, index: true },
    citizenName: { type: String, required: true, trim: true },
    citizenEmail: { type: String, required: true, lowercase: true, trim: true },
    citizenPhone: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, enum: COMPLAINT_CATEGORIES, required: true },
    priority: { type: String, enum: COMPLAINT_PRIORITIES, default: 'Medium' },
    status: { type: String, enum: COMPLAINT_STATUSES, default: 'Submitted' },
    assignedDepartment: { type: String, default: 'Pending Assignment' },
    location: {
      address: { type: String, required: true, trim: true },
      ward: { type: String, default: 'Central Ward' },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    imageUrl: { type: String, default: '' },
    adminRemarks: {
      type: String,
      default: 'Complaint registered and queued for municipal verification.'
    },
    aiInsights: {
      engine: { type: String, default: 'rule-based' },
      suggestedCategory: { type: String, default: '' },
      confidence: { type: Number, default: 80 },
      suggestedPriority: { type: String, default: '' },
      suggestedDepartment: { type: String, default: '' },
      duplicateScore: { type: Number, default: 0 }
    },
    timeline: { type: [timelineItemSchema], default: [] }
  },
  { timestamps: true }
);

export const ComplaintModel =
  mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
