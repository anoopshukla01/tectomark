import type { Metadata } from 'next';
import { Gate } from '@/components/gate';
import { PasswordForm } from '@/components/password';
import { requireUser } from '@/lib/auth';
import { first } from '@/lib/format';
export const metadata: Metadata = { title: 'Choose a password' };
export default async function SetPassword() { const p = await requireUser(); return <Gate title={`Choose a password, ${first(p.full_name)}`}><PasswordForm then="home" /></Gate>; }
