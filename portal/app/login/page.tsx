import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signIn } from '@/app/actions';
import { Form, Submit } from '@/components/form';
import { Gate } from '@/components/gate';
import { Field } from '@/components/ui';
import { me } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sign in' };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const p = await me();
  if (p) redirect(p.role === 'admin' ? '/admin' : '/');
  const { next } = await searchParams;
  return (
    <Gate title="Sign in">
      <Form action={signIn} className="grid gap-4">
        <input type="hidden" name="next" value={typeof next === 'string' ? next : ''} />
        <Field label="Email"><input className="in" type="email" name="email" autoComplete="email" required /></Field>
        <Field label="Password"><input className="in" type="password" name="password" autoComplete="current-password" required /></Field>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2"><Submit>Sign in</Submit><Link href="/forgot" className="link">Forgot password</Link></div>
      </Form>
    </Gate>
  );
}
