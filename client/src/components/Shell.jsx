import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, UserRound, LogOut, Menu, X, Plus, CalendarClock } from 'lucide-react';
import { Brand } from './Brand';
import { useAuth } from '../app/AuthContext';
import { useToast } from '../app/ToastContext';

const links = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/settings', label: 'Settings', icon: UserRound }
];
export function Shell() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth(); const toast = useToast(); const navigate = useNavigate();
  const signOut = async () => { try { await logout(); navigate('/'); } catch { toast('Could not end the server session. Please try again.', 'error'); navigate('/'); } };
  return <div className="shell"><aside className={`sidebar ${open ? 'open' : ''}`}><div className="sidebar-top"><Brand to="/dashboard"/><button className="icon-button mobile-only" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={20}/></button></div><div className="sidebar-caption">WORKSPACE</div><nav aria-label="Main navigation">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setOpen(false)}><Icon size={19}/>{label}</NavLink>)}</nav><div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div><strong>{user?.name}</strong><small>{user?.email}</small></div></div><button className="nav-link" onClick={signOut}><LogOut size={19}/>Sign out</button></div></aside>{open && <div className="sidebar-overlay" onClick={() => setOpen(false)}/>}<div className="main-area"><header className="topbar"><button className="icon-button mobile-only" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={22}/></button><div className="topbar-title">Your career workspace <span className="topbar-dot">●</span> Stay on course</div><NavLink className="button primary small" to="/applications/new"><Plus size={17}/> New application</NavLink></header><main className="page"><Outlet/></main></div></div>;
}
