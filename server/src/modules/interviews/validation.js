import { z } from 'zod';
import { OUTCOMES, ROUNDS, TYPES } from '../../models/Interview.js';

const link = z.union([z.url().max(2048).refine(v => /^https?:\/\//.test(v), 'Use an HTTP or HTTPS URL'), z.literal('')]);
export const interviewSchema = z.object({
  application: z.string().min(1),
  scheduledAt: z.iso.datetime({ offset: true }),
  round: z.enum(ROUNDS).default('Recruiter'),
  type: z.enum(TYPES).default('Video'),
  meetingLink: link.default(''),
  notes: z.string().trim().max(10000).default(''),
  outcome: z.enum(OUTCOMES).default('Scheduled')
}).strict();
export const interviewPatchSchema = interviewSchema.partial();
export const interviewListSchema = z.object({
  upcoming: z.enum(['true', 'false']).optional(),
  application: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50)
}).strict();
