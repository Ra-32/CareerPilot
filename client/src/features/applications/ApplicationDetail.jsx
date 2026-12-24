import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BriefcaseBusiness, CalendarDays, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react';
import { api, messageOf } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { useToast } from '../../app/ToastContext';
import { Loading, ErrorState, Empty } from '../../components/States';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { StatusBadge } from '../../components/StatusBadge';

export function ApplicationDetail() {
  const { id } = useParams(); const navigate = useNavigate(); const toast = useToast(); const qc = useQueryClient(); const [confirm, setConfirm] = useState(false);
  const query = useQuery({ queryKey: ['application', id], queryFn: async () => (await api.get(`/applications/${id}`)).data.data });
  const interviews = useQuery({ queryKey: ['interviews', id], queryFn: async () => (await api.get('/interviews', { params: { application: id } })).data.data, enabled: !!query.data });
  const remove = useMutation({ mutationFn: () => api.delete(`/applications/${id}`), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['applications'] }); await qc.invalidateQueries({ queryKey: ['overview'] }); toast('Application deleted'); navigate('/applications'); }, onError: error => toast(messageOf(error), 'error') });
  if (query.isPending) return <Loading/>;
  if (query.isError) return <ErrorState message={messageOf(query.error)} retry={query.refetch}/>;
  const item = query.data;
  return <><Link className="back-link" to="/applications"><ArrowLeft size={16}/> Back to applications</Link><div className="detail-heading"><div className="detail-logo">{item.company[0]}</div><div><div className="eyebrow">APPLICATION DETAILS</div><h1>{item.title}</h1><p>{item.company} <span>·</span> {item.location || 'Location not specified'}</p></div><StatusBadge status={item.status}/></div><div className="detail-actions"><Link className="button primary" to={`/applications/${id}/edit`}><Pencil size={17}/> Edit application</Link><button className="button secondary" onClick={() => setConfirm(true)}><Trash2 size={17}/> Delete</button></div><div className="detail-grid"><section className="panel"><h2>Overview</h2><div className="detail-fields"><div><span>Employment type</span><strong>{item.employmentType}</strong></div><div><span>Applied date</span><strong>{formatDate(item.appliedDate)}</strong></div><div><span>Follow-up date</span><strong>{formatDate(item.followUpDate)}</strong></div><div><span>Source</span><strong>{item.source || '—'}</strong></div><div><span>Salary range</span><strong>{item.salaryMin != null || item.salaryMax != null ? `${item.salaryMin ?? '—'} – ${item.salaryMax ?? '—'}` : '—'}</strong></div><div><span>Job posting</span>{item.jobUrl ? <a href={item.jobUrl} target="_blank" rel="noopener noreferrer">Open link <ExternalLink size={14}/></a> : <strong>—</strong>}</div></div></section><section className="panel"><h2>Interviews</h2>{interviews.data?.length ? <div className="item-list">{interviews.data.map(row => <div className="list-row" key={row._id}><div className="list-symbol violet"><CalendarDays size={18}/></div><div className="list-main"><strong>{row.round}</strong><span>{row.type} · {row.outcome}</span></div><div className="list-aside">{formatDate(row.scheduledAt)}</div></div>)}</div> : <Empty title="No interviews yet" description="Interviews linked to this application will appear here." action="Manage interviews" to="/interviews"/>}</section><section className="panel detail-wide"><h2>Job description</h2><p className="preserve-text">{item.description || 'No job description added.'}</p></section><section className="panel detail-wide"><h2>Personal notes</h2><p className="preserve-text">{item.notes || 'No notes added.'}</p></section></div>{confirm && <ConfirmDialog title="Delete application?" message="This will also delete its linked interviews. This action cannot be undone." busy={remove.isPending} onCancel={() => setConfirm(false)} onConfirm={() => remove.mutate()}/>}</>;
}
