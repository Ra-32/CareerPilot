import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, ShieldCheck } from 'lucide-react';
import { api, messageOf } from '../../lib/api';
import { useAuth } from '../../app/AuthContext';
import { useToast } from '../../app/ToastContext';
import { PageHeading } from '../dashboard/Dashboard';

const schema = z.object({ name: z.string().trim().min(2, 'Use at least 2 characters').max(80) });
export function Settings() {
  const { user, setUser } = useAuth(); const toast = useToast(); const [serverError, setServerError] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { name: user?.name || '' } });
  useEffect(() => { reset({ name: user?.name || '' }); }, [user?.name, reset]);
  const submit = async data => { setServerError(''); try { const result = await api.patch('/auth/me', data); setUser(result.data.data); toast('Profile updated'); } catch (error) { setServerError(messageOf(error)); } };
  return <><PageHeading eyebrow="YOUR ACCOUNT" title="Profile & settings" description="Keep your workspace personal and up to date."/><div className="settings-grid"><section className="panel"><h2>Profile details</h2><p className="muted">This is how your name appears in CareerPilot.</p><form onSubmit={handleSubmit(submit)} noValidate><label className="field">Full name<input autoComplete="name" {...register('name')}/>{errors.name && <span className="field-error">{errors.name.message}</span>}</label><label className="field">Email address<input value={user?.email || ''} disabled readOnly/></label><p className="field-help">Your email is used to sign in and cannot be changed here.</p>{serverError && <div className="form-alert" role="alert">{serverError}</div>}<button className="button primary" disabled={isSubmitting}><Save size={17}/>{isSubmitting ? 'Saving…' : 'Save changes'}</button></form></section><aside className="panel privacy-card"><div className="feature-icon"><ShieldCheck size={25}/></div><h2>Private by design</h2><p>Your applications and interviews are only available to your account. Your password is never stored in plain text.</p></aside></div></>;
}
