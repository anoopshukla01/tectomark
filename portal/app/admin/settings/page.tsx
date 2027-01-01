import type { Metadata } from 'next';
import { saveSettings } from '@/app/actions';
import { Deliveries, InviteForm, PersonRow } from '@/components/admin';
import { Form, Submit } from '@/components/form';
import { AccountSettings } from '@/components/settings';
import { Check, Empty, Field, Fold, Title } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { people } from '@/lib/data';
import { SITE, emailReady, whatsappReady } from '@/lib/send';
import { db, rows } from '@/lib/supabase';
import type { Outbound, Profile, Settings } from '@/lib/types';
export const metadata: Metadata = { title: 'Settings' };
export default async function Page() {
  const me = await requireAdmin(), s = await db();
  const [st, team, out, names] = await Promise.all([rows<Settings>(s.from('app_settings').select('*').single()), rows<Profile[]>(s.from('profiles').select('*').eq('role', 'admin').order('created_at')), rows<Outbound[]>(s.from('outbound_messages').select('*').order('created_at', { ascending: false }).limit(30)), people()]);
  return (<div className="grid gap-14"><Title>Settings</Title>
    <section className="-mt-14"><h2>Automatic messages to clients</h2>
      <ul className="mt-4 grid gap-1"><li><b>Email:</b> {emailReady() ? 'connected' : 'not connected. Add the Gmail app password to the server settings.'}</li><li><b>WhatsApp:</b> {whatsappReady() ? 'connected' : 'not connected. Until it is, each message waits with a Send on WhatsApp button that opens your own WhatsApp with the text filled in.'}</li></ul>
      <Form action={saveSettings} className="mt-6 grid gap-8 lg:grid-cols-2">
        {([['published', 'When you publish an update', 'Tells the client there is something new to see.'], ['seen', 'After the client sees the update', 'Sent once per update, the first time they have it on screen.']] as const).map(([k, title, sub]) => <div key={k} className="panel grid content-start gap-3"><h3>{title}</h3><p className="text-soft">{sub}</p><div className="flex gap-8"><Check name={`${k}_email`} label="Email" on={st[`${k}_email`]} /><Check name={`${k}_whatsapp`} label="WhatsApp" on={st[`${k}_whatsapp`]} /></div><Field label="Message" hint="You can use {name}, {project}, {title} and {link}."><textarea className="in !min-h-[150px]" name={`${k}_text`} defaultValue={st[`${k}_text`]} required maxLength={1000} /></Field></div>)}
        <div><Submit>Save messages</Submit></div></Form></section>
    <section><h2 className="mb-4">Recent automatic messages</h2>{out.length ? <Deliveries list={out} settings={st} site={SITE} names={names} showProject /> : <Empty title="None sent yet">Publish an update and its messages show here.</Empty>}</section>
    <section><h2 className="mb-4">Tecto Mark team</h2><ul className="rows mb-6">{team.map((p) => <PersonRow key={p.id} p={p} me={me.id} />)}</ul><Fold label="Invite a team member"><p className="mb-4">Team members can see and change every client and project.</p><InviteForm /></Fold></section>
    <AccountSettings p={me} /></div>);
}
