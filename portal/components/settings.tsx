import { saveProfile } from '@/app/actions';
import type { Profile } from '@/lib/types';
import { Form, Submit } from './form';
import { PasswordForm } from './password';
import { Check, Field } from './ui';
export const AccountSettings = ({ p }: { p: Profile }) => (
  <div className="grid gap-12 md:grid-cols-2">
    <section><h2 className="mb-5">Your details</h2>
      <Form action={saveProfile} className="grid gap-4">
        <Field label="Name"><input className="in" name="full_name" defaultValue={p.full_name} autoComplete="name" required maxLength={120} /></Field>
        <Field label="Email" hint="To change this, ask the Tecto Mark team."><input className="in" value={p.email} readOnly disabled /></Field>
        <Field label="WhatsApp number" hint="With country code, like +91 98765 43210."><input className="in" name="phone" type="tel" defaultValue={p.phone ?? ''} autoComplete="tel" /></Field>
        {p.role === 'client' && <div><p className="font-medium">Tell me about updates by</p><Check name="notify_email" label="Email" on={p.notify_email} /><Check name="notify_whatsapp" label="WhatsApp" on={p.notify_whatsapp} /></div>}
        {p.role === 'admin' && <><input type="hidden" name="notify_email" value="on" /><input type="hidden" name="notify_whatsapp" value="on" /></>}
        <div><Submit>Save changes</Submit></div>
      </Form></section>
    <section><h2 className="mb-5">Password</h2><PasswordForm /></section>
  </div>
);
