import mongoose from 'mongoose';

export const ROUNDS = ['Recruiter', 'Technical', 'Hiring Manager', 'Final', 'Other'];
export const TYPES = ['Video', 'Phone', 'In person', 'Other'];
export const OUTCOMES = ['Scheduled', 'Completed', 'Passed', 'Rejected', 'Cancelled'];

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  position: { type: String, required: true, trim: true, maxlength: 120 },
  scheduledAt: { type: Date, required: true },
  round: { type: String, enum: ROUNDS, default: 'Recruiter' },
  type: { type: String, enum: TYPES, default: 'Video' },
  meetingLink: { type: String, default: '', maxlength: 2048 },
  notes: { type: String, default: '', maxlength: 10000 },
  outcome: { type: String, enum: OUTCOMES, default: 'Scheduled' }
}, { timestamps: true });

interviewSchema.index({ user: 1, scheduledAt: 1 });
export const Interview = mongoose.model('Interview', interviewSchema);
