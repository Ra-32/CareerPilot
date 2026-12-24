import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
export function Brand({ to = '/' }) { return <Link to={to} className="brand inline-flex items-center"><span className="brand-icon"><Compass size={21}/></span><span>Career<span className="text-gradient">Pilot</span></span></Link>; }
