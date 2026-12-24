import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { api, messageOf } from '../../lib/api';
import { formatDate, formatTime } from '../../lib/format';
import { PageHeading } from '../dashboard/Dashboard';
import { Loading, Empty, ErrorState } from '../../components/States';

export function Calendar() {
  const query = useQuery({ queryKey: ['interviews', 'upcoming'], queryFn: async () => (await api.get('/interviews', { params: { upcoming: 'true', limit: 100 } })).data.data });
  const groups = query.data?.reduce((result, item) => { const key = formatDate(item.scheduledAt); (result[key] ||= []).push(item); return result; }, {});
  return <><PageHeading eyebrow="LOOKING AHEAD" title="Calendar" description="Your upcoming interviews, in chronological order." action={<Link to="/interviews" className="button secondary">Manage interviews <ArrowRight size={17}/></Link>}/>{query.isPending ? <Loading/> : query.isError ? <ErrorState message={messageOf(query.error)} retry={query.refetch}/> : query.data.length ? <div className="calendar-groups">{Object.entries(groups).map(([date, items]) => <section key={date}><h2>{date}</h2>{items.map(item => <div className="panel calendar-item" key={item._id}><div className="list-symbol violet"><CalendarDays size={21}/></div><div><strong>{item.position}</strong><p>{item.company} · {item.round} · {item.type}</p></div><span>{formatTime(item.scheduledAt)}</span></div>)}</section>)}</div> : <div className="panel"><Empty title="Your calendar is clear" description="Scheduled future interviews will appear here." action="Manage interviews" to="/interviews"/></div>}</>;
}
