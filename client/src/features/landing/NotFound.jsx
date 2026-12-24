import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
export function NotFound() { return <div className="not-found"><Compass size={48}/><span className="eyebrow">404 / OFF COURSE</span><h1>Looks like this path<br/>doesn’t exist.</h1><p>Let’s get you back to your career workspace.</p><Link className="button primary" to="/"><ArrowLeft size={17}/> Back to home</Link></div>; }
