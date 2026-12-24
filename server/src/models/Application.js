import mongoose from 'mongoose';

export const STATUSES = ['Interested', 'Applied', 'Assessment', 'Interview', 'Shortlisted', 'Offered', 'Rejected', 'Withdrawn'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance', 'Other'];

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 10000, default: '' },
  location: { type: String, trim: true, maxlength: 160, default: '' },
  employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: 'Full-time' },
  salaryMin: { type: Number, min: 0, default: null },
  salaryMax: { type: Number, min: 0, default: null },
  status: { type: String, enum: STATUSES, default: 'Interested' },
  appliedDate: { type: Date, default: null },
  jobUrl: { type: String, default: '', maxlength: 2048 },
  source: { type: String, trim: true, maxlength: 120, default: '' },
  notes: { type: String, trim: true, maxlength: 10000, default: '' },
  followUpDate: { type: Date, default: null }
}, { timestamps: true });

applicationSchema.index({ user: 1, updatedAt: -1 });
applicationSchema.index({ user: 1, status: 1, appliedDate: -1 });
applicationSchema.index({ user: 1, company: 1 });
export const Application = mongoose.model('Application', applicationSchema);
