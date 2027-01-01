import { setPassword } from '@/app/actions';
import { Form, Submit } from './form';
import { Field } from './ui';
export const PasswordForm = ({ then }: { then?: string }) => (
  <Form action={setPassword} className="grid gap-4" clear={!then}>
    {then && <input type="hidden" name="then" value={then} />}
    <Field label="New password" hint="At least 8 characters."><input className="in" type="password" name="password" autoComplete="new-password" minLength={8} required /></Field>
    <Field label="New password again"><input className="in" type="password" name="again" autoComplete="new-password" minLength={8} required /></Field>
    <div><Submit>{then ? 'Save and continue' : 'Change password'}</Submit></div>
  </Form>
);
