import { z } from 'zod';
import { EMPLOYMENT_TYPES, STATUSES } from '../../models/Application.js';

const optionalText = max => z.string().trim().max(max).default('');
const date = z.union([z.iso.date(), z.null()]).optional();
const url = z.union([z.url().max(2048).refine(v => /^https?:\/\//.test(v), 'Use an HTTP or HTTPS URL'), z.literal('')]).default('');

const baseSchema = z.object({
  company: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(120),
  description: optionalText(10000),
  location: optionalText(160),
  employmentType: z.enum(EMPLOYMENT_TYPES).default('Full-time'),
  salaryMin: z.number().nonnegative().nullable().optional(),
  salaryMax: z.number().nonnegative().nullable().optional(),
  status: z.enum(STATUSES).default('Interested'),
  appliedDate: date,
  jobUrl: url,
  source: optionalText(120),
  notes: optionalText(10000),
  followUpDate: date
}).strict();

export const applicationSchema = baseSchema.refine(v => v.salaryMin == null || v.salaryMax == null || v.salaryMax >= v.salaryMin, { message: 'Maximum salary must be at least minimum salary', path: ['salaryMax'] });
export const applicationPatchSchema = baseSchema.partial();
export const listSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(STATUSES).optional(),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(['updatedAt', 'createdAt', 'appliedDate', 'company', 'title']).default('updatedAt'),
  order: z.enum(['asc', 'desc']).default('desc')
}).strict();
