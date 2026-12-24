export function StatusBadge({ status }) { return <span className={`status status-${(status || 'unknown').toLowerCase().replaceAll(' ', '-')}`}>{status}</span>; }
