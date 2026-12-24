import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Loading } from '../components/States';
import { Shell } from '../components/Shell';
import { Landing } from '../features/landing/Landing';
import { Login, Register } from '../features/auth/AuthPages';
import { Dashboard } from '../features/dashboard/Dashboard';
import { Applications } from '../features/applications/Applications';
import { ApplicationForm } from '../features/applications/ApplicationForm';
import { ApplicationDetail } from '../features/applications/ApplicationDetail';
import { Interviews } from '../features/interviews/Interviews';
import { Calendar } from '../features/interviews/Calendar';
import { Analytics } from '../features/analytics/Analytics';
import { Settings } from '../features/settings/Settings';
import { NotFound } from '../features/landing/NotFound';

function Protected() { const { user, ready } = useAuth(); if (!ready) return <div className="boot"><Loading cards={1}/></div>; return user ? <Shell/> : <Navigate to="/login" replace/>; }
export function AppRoutes() { return <Routes><Route path="/" element={<Landing/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route element={<Protected/>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/applications" element={<Applications/>}/><Route path="/applications/new" element={<ApplicationForm/>}/><Route path="/applications/:id" element={<ApplicationDetail/>}/><Route path="/applications/:id/edit" element={<ApplicationForm/>}/><Route path="/interviews" element={<Interviews/>}/><Route path="/calendar" element={<Calendar/>}/><Route path="/analytics" element={<Analytics/>}/><Route path="/settings" element={<Settings/>}/></Route><Route path="*" element={<NotFound/>}/></Routes>; }
