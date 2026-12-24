import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, messageOf } from '../../lib/api';
import { monthName } from '../../lib/format';
import { PageHeading } from '../dashboard/Dashboard';
import { Loading, ErrorState, Empty } from '../../components/States';

export function Analytics() {
  const query = useQuery({ queryKey: ['overview'], queryFn: async () => (await api.get('/analytics/overview')).data.data });
  if (query.isPending) return <Loading/>;
  if (query.isError) return <ErrorState message={messageOf(query.error)} retry={query.refetch}/>;
  const data = query.data; const trend = data.monthlyTrend.map(row => ({ ...row, label: monthName(row.month) }));
  const responseCount = data.byStatus.Assessment + data.byStatus.Interview + data.byStatus.Shortlisted + data.byStatus.Offered + data.byStatus.Rejected;
  return <><PageHeading eyebrow="YOUR PERFORMANCE" title="Analytics" description="A clearer picture of your career momentum."/><div className="stats-grid analytics-stats"><div className="stat-card"><div className="stat-label">Applications tracked</div><div className="stat-value">{data.total}</div><p>Every opportunity in your pipeline</p></div><div className="stat-card"><div className="stat-label">Response activity</div><div className="stat-value">{responseCount}</div><p>Applications beyond the initial stage</p></div><div className="stat-card"><div className="stat-label">Offers received</div><div className="stat-value">{data.byStatus.Offered}</div><p>Opportunities marked as offered</p></div></div><div className="analytics-grid"><section className="panel"><div className="panel-header"><div><h2>Applications over time</h2><p>Based on your applied dates</p></div></div>{trend.length ? <div className="chart-wrap tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={trend}><CartesianGrid stroke="#26334d" strokeDasharray="3 6" vertical={false}/><XAxis dataKey="label" stroke="#8291ac" tickLine={false} axisLine={false}/><YAxis stroke="#8291ac" allowDecimals={false} tickLine={false} axisLine={false}/><Tooltip contentStyle={{ background: '#142139', border: '1px solid #31415b', borderRadius: 12, color: '#edf4ff' }}/><Bar dataKey="count" fill="#61d8e8" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div> : <Empty title="No trend yet" description="Add applied dates to see your monthly activity."/>}</section><section className="panel"><div className="panel-header"><div><h2>Pipeline breakdown</h2><p>Applications by current stage</p></div></div><div className="pipeline-list">{Object.entries(data.byStatus).map(([status, count]) => <div className="pipeline-row" key={status}><div><span>{status}</span><strong>{count}</strong></div><div className="progress-track"><div style={{ width: `${data.total ? count / data.total * 100 : 0}%` }}/></div></div>)}</div></section></div></>;
}
