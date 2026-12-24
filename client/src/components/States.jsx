import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';
export function Loading({ cards = 3 }) { return <div className="skeleton-grid" aria-label="Loading content">{Array.from({ length: cards }, (_, i) => <div key={i} className="skeleton-card"/>)}</div>; }
export function Empty({ title, description, action, to }) { return <div className="empty"><div className="empty-icon"><Inbox size={27}/></div><h3>{title}</h3><p>{description}</p>{action && <Link className="button primary" to={to}>{action}</Link>}</div>; }
export function ErrorState({ message, retry }) { return <div className="empty"><h3>Unable to load this view</h3><p>{message}</p>{retry && <button className="button secondary" onClick={retry}>Try again</button>}</div>; }
