import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['citizen', 'admin'], default: 'citizen' },
    department: { type: String, default: '' },
    ward: { type: String, default: 'Central Ward' },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
