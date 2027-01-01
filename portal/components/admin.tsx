import Link from 'next/link';
import { invite, newLink, remove, retryMessage, savePerson, saveProject, setPersonActive } from '@/app/actions';
import { CATEGORY, STATUS, date, dayLabel, inDays, today, when } from '@/lib/format';
import { messageText, waLink } from '@/lib/text';
import type { Client, NextUpdate, Outbound, Profile, Project, Settings } from '@/lib/types';
import { Form, Submit } from './form';
import { Check, Field, Fold, Tag } from './ui';

export const ProjectRows = ({ list, next }: { list: Project[]; next: Map<string, NextUpdate> }) => (
  <ul className="rows">{list.map((p) => { const n = next.get(p.id); return (
    <li key={p.id}><Link href={`/admin/projects/${p.id}`} className="grid items-center gap-x-8 gap-y-2 py-4 hover:bg-tint md:grid-cols-[3fr_2fr_2fr_2fr]">
      <span><span className="block text-[19px] leading-snug font-medium">{p.name}</span><span className="text-soft">{p.clients?.name}</span></span><Tag of={p.status} />
      <span className="flex items-center gap-3"><span className="h-3 flex-1 bg-(--idle)"><span className="block h-full bg-hl" style={{ width: `${p.progress}%` }} /></span><b className="w-11 text-right tabular-nums">{p.progress}%</b></span>
      <span className="text-[15px] md:text-right">{p.archived_at ? 'Archived' : p.target_date ? `Due ${dayLabel(p.target_date)}` : 'No target date'}<span className="block text-soft">{p.status === 'completed' ? '' : n?.source === 'update' ? `Update ${dayLabel(n.scheduled_for)}` : 'No update scheduled'}</span></span></Link></li>); })}</ul>
);
export function ProjectForm({ p, clients, team, members, clientId }: { p?: Project; clients: Client[]; team: Profile[]; members?: { all: Profile[]; on: Set<string> }; clientId?: string }) {
  return (
    <Form action={saveProject} className="grid max-w-[820px] gap-5 sm:grid-cols-2">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="sm:col-span-2"><Field label="Project name"><input className="in" name="name" defaultValue={p?.name} required maxLength={140} /></Field></div>
      <Field label="Client" hint={p ? 'Changing this moves access to the new client.' : undefined}><select className="in" name="client_id" defaultValue={p?.client_id ?? clientId ?? ''} required><option value="" disabled>Choose a client</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Category"><select className="in" name="category" defaultValue={p?.category ?? 'website'}>{Object.entries(CATEGORY).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
      <Field label="Start date"><input className="in" type="date" name="start_date" defaultValue={p?.start_date ?? today()} required /></Field>
      <Field label="Target completion date"><input className="in" type="date" name="target_date" defaultValue={p?.target_date ?? ''} /></Field>
      <Field label="Stage"><select className="in" name="status" defaultValue={p?.status ?? 'planning'}>{Object.entries(STATUS).map(([v, t]) => <option key={v} value={v}>{t.label}</option>)}</select></Field>
      <Field label="Project manager"><select className="in" name="manager_id" defaultValue={p?.manager_id ?? ''}><option value="">Nobody yet</option>{team.map((t) => <option key={t.id} value={t.id}>{t.full_name || t.email}</option>)}</select></Field>
      <div className="sm:col-span-2"><Field label="Live preview link" hint="Shown as the Open live preview button."><input className="in" name="preview_url" defaultValue={p?.preview_url ?? ''} inputMode="url" placeholder="https://" /></Field></div>
      <div className="sm:col-span-2"><Field label="Description" hint="The client reads this."><textarea className="in" name="description" defaultValue={p?.description} maxLength={4000} /></Field></div>
      {members && <fieldset className="sm:col-span-2"><legend className="mb-1 font-medium">Who can see this project</legend><input type="hidden" name="members_shown" value="1" />{members.all.length ? members.all.map((m) => <Check key={m.id} name="member" value={m.id} label={`${m.full_name || m.email} (${m.email})`} on={members.on.has(m.id)} />) : <p className="text-soft">Nobody from this client has a login yet.</p>}</fieldset>}
      <div className="sm:col-span-2"><Submit>{p ? 'Save project' : 'Create project'}</Submit></div>
    </Form>
  );
}
export const InviteForm = ({ clientId }: { clientId?: string }) => (
  <Form action={invite} className="grid gap-4 sm:grid-cols-2">
    {clientId && <input type="hidden" name="client_id" value={clientId} />}
    <Field label="Name"><input className="in" name="full_name" required maxLength={120} /></Field><Field label="Email"><input className="in" type="email" name="email" required /></Field>
    <Field label="WhatsApp number" hint="Needed for automatic WhatsApp messages."><input className="in" type="tel" name="phone" placeholder="+91 98765 43210" /></Field>
    <div className="self-end pb-7"><Submit>Send invitation</Submit></div>
  </Form>
);
export const PersonRow = ({ p, me }: { p: Profile; me: string }) => (
  <li className="py-5">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h3>{p.full_name || p.email}{p.id === me && ' (you)'}</h3><p className="text-soft">{p.email}{p.phone ? `, ${p.phone}` : ', no WhatsApp number'}</p>{!p.is_active && <p className="font-medium text-bad">Access is off</p>}</div>
      {p.id !== me && <Form action={setPersonActive}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="active" value={p.is_active ? '0' : '1'} /><Submit className={`link ${p.is_active ? 'bad' : ''}`} ask={p.is_active ? `Turn off access for ${p.full_name || p.email}? They are locked out at once.` : undefined}>{p.is_active ? 'Turn off access' : 'Restore access'}</Submit></Form>}</div>
    <div className="flex flex-wrap items-start gap-x-7"><Fold quiet label="Edit details"><Form action={savePerson} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><input type="hidden" name="id" value={p.id} /><Field label="Name"><input className="in" name="full_name" defaultValue={p.full_name} required /></Field><Field label="WhatsApp number"><input className="in" name="phone" type="tel" defaultValue={p.phone ?? ''} /></Field><Submit>Save</Submit></Form></Fold>
      {p.is_active && p.id !== me && <Form action={newLink} className="min-w-0 flex-1"><input type="hidden" name="id" value={p.id} /><Submit className="link py-2">Send a new sign-in link</Submit></Form>}</div>
  </li>
);
export const Remove = ({ table, id, name, back }: { table: string; id: string; name: string; back?: string }) => (
  <Form action={remove} quiet><input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} />{back && <input type="hidden" name="back" value={back} />}<Submit className="link bad py-2" ask={`Delete ${name}? This cannot be undone.`} aria-label={`Delete ${name}`}>Delete</Submit></Form>
);
const SENT: Record<Outbound['status'], string> = { queued: 'Waiting to send', sending: 'Sending', sent: 'Sent', failed: 'Did not send', not_configured: 'Not connected yet' };
/** What happened to each automatic message, with a way to send it yourself. */
export const Deliveries = ({ list, settings, site, names, showProject }: { list: Outbound[]; settings: Settings; site: string; names: Map<string, { full_name: string }>; showProject?: boolean }) => (
  <ul className="rows">{list.map((m) => { const stuck = m.status === 'failed' || m.status === 'not_configured'; return (
    <li key={m.id} className="py-3"><div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <p>{m.event === 'update_seen' ? 'Thank you for viewing' : 'New update'} to <b>{names.get(m.profile_id)?.full_name || m.recipient}</b> by {m.channel === 'email' ? 'email' : 'WhatsApp'}<span className="block text-[15px] text-soft">{showProject && `${m.vars.project}, `}{SENT[m.status]}{m.sent_at ? ` ${when(m.sent_at)}` : ''}{m.error ? `. ${m.error}` : ''}</span></p>
      {stuck && <div className="flex flex-wrap items-center gap-x-5">
        {m.channel === 'whatsapp' && <><a className="btn sm" target="_blank" rel="noreferrer" href={waLink(m.recipient, messageText(m, settings, `${site}/projects/${m.project_id}#updates`))}>Send on WhatsApp</a><Form action={retryMessage} quiet><input type="hidden" name="id" value={m.id} /><input type="hidden" name="by_hand" value="1" /><Submit className="link py-2">Mark as sent</Submit></Form></>}
        <Form action={retryMessage} quiet><input type="hidden" name="id" value={m.id} /><Submit className="link py-2">Try again</Submit></Form></div>}</div></li>); })}</ul>
);
export const seenLine = (views: { profile_id: string; seen_at: string }[] | undefined, names: Map<string, { full_name: string }>) => views?.length ? `Seen by ${views.map((v) => `${names.get(v.profile_id)?.full_name ?? 'client'} ${dayLabel(v.seen_at).toLowerCase()}`).join(', ')}` : 'Not seen yet';

