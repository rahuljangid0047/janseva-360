import mongoose from 'mongoose';

const timelineEventSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'],
      required: true,
    },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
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
    category: {
      type: String,
      enum: [
        'Road Damage & Potholes',
        'Garbage & Sanitation',
        'Water Leakage',
        'Broken Streetlights',
        'Drainage & Sewage',
        'Public Infrastructure',
      ],
      required: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'],
      default: 'Submitted',
    },
    assignedDepartment: { type: String, default: '' },
    adminRemarks: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    location: {
      address: { type: String, required: true, trim: true },
      ward: { type: String, default: 'Central Ward' },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    aiInsights: {
      suggestedCategory: { type: String, default: '' },
      suggestedPriority: { type: String, default: '' },
      suggestedDepartment: { type: String, default: '' },
      confidence: { type: Number, default: 0 },
      engine: { type: String, default: 'rule-based-civic-ai' },
    },
    timeline: {
      type: [timelineEventSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
