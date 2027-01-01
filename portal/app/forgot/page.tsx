import type { Metadata } from 'next';
import Link from 'next/link';
import { forgot } from '@/app/actions';
import { Form, Submit } from '@/components/form';
import { Gate } from '@/components/gate';
import { Field } from '@/components/ui';

export const metadata: Metadata = { title: 'Forgot password' };
export default function Forgot() {
  return (
    <Gate title="Set a new password">
      <Form action={forgot} className="grid gap-4">
        <Field label="Email" hint="We will email you a link."><input className="in" type="email" name="email" autoComplete="email" required /></Field>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2"><Submit>Email me a link</Submit><Link href="/login" className="link">Back to sign in</Link></div>
      </Form>
    </Gate>
  );
}
