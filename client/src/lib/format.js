export const formatDate = value => value ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value)) : '—';
export const formatTime = value => value ? new Intl.DateTimeFormat('en', { timeStyle: 'short' }).format(new Date(value)) : '—';
export const monthName = value => { const [year, month] = value.split('-'); return new Intl.DateTimeFormat('en', { month: 'short' }).format(new Date(Number(year), Number(month) - 1, 1)); };
