import type { Metadata } from 'next';
import Link from 'next/link';
import { confirmLink } from '@/app/actions';
import { Form, Submit } from '@/components/form';
import { Gate } from '@/components/gate';

export const metadata: Metadata = { title: 'Open your portal', referrer: 'no-referrer' };
// The link works once, so it is used up by this button and not by opening the page:
// WhatsApp and email scanners open links to preview them.
export default async function Confirm({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { token_hash = '', type = '' } = await searchParams;
  if (!token_hash) return <Gate title="This link is not complete"><p>Open the link from your message again, or <Link className="link" href="/forgot">ask for a new one</Link>.</p></Gate>;
  return (
    <Gate title={type === 'invite' ? 'Your portal is ready' : 'Set a new password'}>
      <Form action={confirmLink}>
        <input type="hidden" name="token_hash" value={token_hash} /><input type="hidden" name="type" value={type} />
        <p className="mb-5">{type === 'invite' ? 'Next, choose a password. Then you will see your project.' : 'Continue to choose a new password.'}</p>
        <Submit>Continue</Submit>
      </Form>
    </Gate>
  );
}
