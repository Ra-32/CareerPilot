import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Save } from 'lucide-react';
import { api, messageOf } from '../../lib/api';
import { useToast } from '../../app/ToastContext';
import { Loading, ErrorState } from '../../components/States';
import { PageHeading } from '../dashboard/Dashboard';

export const STATUSES = ['Interested', 'Applied', 'Assessment', 'Interview', 'Shortlisted', 'Offered', 'Rejected', 'Withdrawn'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance', 'Other'];
const schema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(120),
  title: z.string().trim().min(1, 'Job title is required').max(120),
  description: z.string().max(10000), location: z.string().max(160),
  employmentType: z.enum(EMPLOYMENT_TYPES), status: z.enum(STATUSES),
  salaryMin: z.string().regex(/^(?:|\d+)$/, 'Enter a non-negative whole number'), salaryMax: z.string().regex(/^(?:|\d+)$/, 'Enter a non-negative whole number'), appliedDate: z.string(),
  jobUrl: z.union([z.literal(''), z.url('Enter a valid URL').refine(v => /^https?:\/\//.test(v), 'Use an HTTP or HTTPS URL')]),
  source: z.string().max(120), notes: z.string().max(10000), followUpDate: z.string()
}).refine(v => !v.salaryMin || !v.salaryMax || Number(v.salaryMax) >= Number(v.salaryMin), { path: ['salaryMax'], message: 'Maximum must be at least minimum' });
const defaults = { company: '', title: '', description: '', location: '', employmentType: 'Full-time', status: 'Interested', salaryMin: '', salaryMax: '', appliedDate: '', jobUrl: '', source: '', notes: '', followUpDate: '' };
const toDate = value => value ? value.slice(0, 10) : '';
export function ApplicationForm() {
  const { id } = useParams(); const editing = Boolean(id); const navigate = useNavigate(); const toast = useToast(); const qc = useQueryClient(); const [serverError, setServerError] = useState('');
  const query = useQuery({ queryKey: ['application', id], queryFn: async () => (await api.get(`/applications/${id}`)).data.data, enabled: editing });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: defaults });
  useEffect(() => { if (query.data) reset({ ...defaults, ...query.data, salaryMin: query.data.salaryMin ?? '', salaryMax: query.data.salaryMax ?? '', appliedDate: toDate(query.data.appliedDate), followUpDate: toDate(query.data.followUpDate) }); }, [query.data, reset]);
  const submit = async values => {
    setServerError('');
    const payload = { ...values, salaryMin: values.salaryMin === '' ? null : Number(values.salaryMin), salaryMax: values.salaryMax === '' ? null : Number(values.salaryMax), appliedDate: values.appliedDate || null, followUpDate: values.followUpDate || null };
    try { const { data } = editing ? await api.patch(`/applications/${id}`, payload) : await api.post('/applications', payload); await qc.invalidateQueries({ queryKey: ['applications'] }); await qc.invalidateQueries({ queryKey: ['overview'] }); toast(editing ? 'Application updated' : 'Application added'); navigate(`/applications/${data.data._id}`); } catch (error) { setServerError(messageOf(error)); }
  };
  if (editing && query.isPending) return <Loading/>;
  if (editing && query.isError) return <ErrorState message={messageOf(query.error)} retry={query.refetch}/>;
  return <><Link className="back-link" to={editing ? `/applications/${id}` : '/applications'}><ArrowLeft size={16}/> Back to applications</Link><PageHeading eyebrow="APPLICATION DETAILS" title={editing ? 'Edit application' : 'Add an application'} description="Keep the details that matter close at hand."/><form className="panel form-panel" onSubmit={handleSubmit(submit)} noValidate><div className="form-section"><h2>Opportunity</h2><p>Start with the role and the company.</p><div className="form-grid"><label className="field">Company name *<input placeholder="e.g. Linear" {...register('company')}/>{errors.company && <span className="field-error">{errors.company.message}</span>}</label><label className="field">Job title *<input placeholder="e.g. Frontend Engineer" {...register('title')}/>{errors.title && <span className="field-error">{errors.title.message}</span>}</label><label className="field">Location<input placeholder="e.g. Remote / New York" {...register('location')}/></label><label className="field">Employment type<select {...register('employmentType')}>{EMPLOYMENT_TYPES.map(x => <option key={x}>{x}</option>)}</select></label><label className="field">Job URL<input type="url" placeholder="https://company.com/careers/..." {...register('jobUrl')}/>{errors.jobUrl && <span className="field-error">{errors.jobUrl.message}</span>}</label><label className="field">Source<input placeholder="e.g. LinkedIn, referral" {...register('source')}/></label><label className="field full">Job description<textarea rows="5" placeholder="Key responsibilities, requirements, or things to remember" {...register('description')}/></label></div></div><div className="form-section"><h2>Progress & timing</h2><p>Track where you stand and what comes next.</p><div className="form-grid"><label className="field">Status<select {...register('status')}>{STATUSES.map(x => <option key={x}>{x}</option>)}</select></label><label className="field">Applied date<input type="date" {...register('appliedDate')}/></label><label className="field">Follow-up date<input type="date" {...register('followUpDate')}/></label><div/><label className="field">Minimum salary<input type="number" min="0" step="1" placeholder="Optional" {...register('salaryMin')}/>{errors.salaryMin && <span className="field-error">{errors.salaryMin.message}</span>}</label><label className="field">Maximum salary<input type="number" min="0" step="1" placeholder="Optional" {...register('salaryMax')}/>{errors.salaryMax && <span className="field-error">{errors.salaryMax.message}</span>}</label></div></div><div className="form-section"><h2>Your notes</h2><p>Anything that helps you prepare or follow up.</p><label className="field"><textarea rows="5" placeholder="Contacts, next steps, impressions…" {...register('notes')}/></label></div>{serverError && <div className="form-alert" role="alert">{serverError}</div>}<div className="form-footer"><Link className="button secondary" to="/applications">Cancel</Link><button className="button primary" disabled={isSubmitting}><Save size={17}/>{isSubmitting ? 'Saving…' : editing ? 'Save changes' : 'Create application'}</button></div></form></>;
}
