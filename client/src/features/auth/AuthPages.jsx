import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Brand } from '../../components/Brand';
import { useAuth } from '../../app/AuthContext';
import { messageOf } from '../../lib/api';

const email = z.string().email('Enter a valid email address');
const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required') });
const registerSchema = z.object({ name: z.string().trim().min(2, 'Use at least 2 characters'), email, password: z.string().min(12, 'Use at least 12 characters').regex(/[a-z]/, 'Include a lowercase letter').regex(/[A-Z]/, 'Include an uppercase letter').regex(/[0-9]/, 'Include a number') });
function AuthPage({ register }) {
  const { user, ready, login, register: signUp } = useAuth(); const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const { register: field, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(register ? registerSchema : loginSchema) });
  if (ready && user) return <Navigate to="/dashboard" replace/>;
  const submit = async values => { setServerError(''); try { await (register ? signUp(values) : login(values)); navigate('/dashboard'); } catch (error) { setServerError(messageOf(error)); } };
  return <div className="auth-layout"><div className="auth-panel"><Brand/><div className="auth-panel-copy"><div className="eyebrow">A CLEARER PATH FORWARD</div><h2>Big goals start with<br/><span className="text-gradient">small, focused steps.</span></h2><p>Keep your applications, interviews, and insights in one beautiful place.</p></div><div className="auth-panel-foot"><LockKeyhole size={16}/> Private by design</div></div><div className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><Brand/></div><div className="eyebrow">{register ? 'CREATE YOUR WORKSPACE' : 'WELCOME BACK'}</div><h1>{register ? 'Start your journey.' : 'Pick up where you left off.'}</h1><p className="muted">{register ? 'Set up your account and take control of your search.' : 'Sign in to see your progress and next steps.'}</p><form onSubmit={handleSubmit(submit)} noValidate>{register && <label className="field">Full name<input autoComplete="name" placeholder="Alex Morgan" {...field('name')}/>{errors.name && <span className="field-error">{errors.name.message}</span>}</label>}<label className="field">Email address<input type="email" autoComplete="email" placeholder="alex@example.com" {...field('email')}/>{errors.email && <span className="field-error">{errors.email.message}</span>}</label><label className="field">Password<input type="password" autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'At least 12 characters' : 'Enter your password'} {...field('password')}/>{errors.password && <span className="field-error">{errors.password.message}</span>}</label>{serverError && <div className="form-alert" role="alert">{serverError}</div>}<button className="button primary auth-submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : register ? 'Create account' : 'Sign in'}<ArrowRight size={18}/></button></form><p className="auth-switch">{register ? 'Already have an account?' : 'New to CareerPilot?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p></div></div></div>;
}
export function Login() { return <AuthPage register={false}/>; }
export function Register() { return <AuthPage register/>; }
