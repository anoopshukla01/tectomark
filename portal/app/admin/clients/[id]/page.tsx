import Link from 'next/link';
import { notFound } from 'next/navigation';
import { addNote, saveClient, setClientActive } from '@/app/actions';
import { InviteForm, PersonRow, ProjectRows, Remove } from '@/components/admin';
import { Form, Submit } from '@/components/form';
import { Empty, Field, Fold, Title } from '@/components/ui';
import { FeedbackItems } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
import { isId, listFeedback, nextUpdates, people } from '@/lib/data';
import { when } from '@/lib/format';
import { db, rows } from '@/lib/supabase';
import type { Client, Message, Profile, Project } from '@/lib/types';

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin(), { id } = await params; if (!isId(id)) notFound();
  const s = await db(), c = await rows<Client | null>(s.from('clients').select('*').eq('id', id).maybeSingle()); if (!c) notFound();
  const [projects, persons, notes, next, names, feedback] = await Promise.all([rows<Project[]>(s.from('projects').select('*, clients(name)').eq('client_id', id).order('created_at', { ascending: false })), rows<Profile[]>(s.from('profiles').select('*').eq('client_id', id).order('created_at')), rows<{ id: string; body: string; author_id: string; created_at: string }[]>(s.from('internal_notes').select('*').eq('client_id', id).order('created_at', { ascending: false })), nextUpdates(), people(), listFeedback({})]);
  const ids = new Set(projects.map((p) => p.id)), fb = feedback.filter((f) => ids.has(f.project_id)).slice(0, 5);
  const messages = ids.size ? await rows<Message[]>(s.from('messages').select('*').in('project_id', [...ids]).order('created_at', { ascending: false }).limit(6)) : [];
  return (
    <div className="grid gap-12">
      <div><Title sub={c.website ? <a className="link" href={c.website} target="_blank" rel="noreferrer">{c.website}</a> : undefined} side={<Link className="btn" href={`/admin/projects/new?client=${id}`}>New project</Link>}>{c.name}</Title>
        {!c.is_active && <p className="panel font-medium">Access is off. Nobody from this client can see their projects.</p>}</div>
      <section><h2 className="mb-4">People</h2>{persons.length > 0 && <ul className="rows mb-6">{persons.map((p) => <PersonRow key={p.id} p={p} me={me.id} />)}</ul>}<Fold label="Invite someone" open={!persons.length}><InviteForm clientId={id} /></Fold></section>
      <section><h2 className="mb-4">Projects</h2>{projects.length ? <ProjectRows list={projects} next={next} /> : <Empty title="No projects yet" />}</section>
      <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
        <section><h2 className="mb-4">Latest messages</h2>{messages.length ? <ul className="rows">{messages.map((m) => <li key={m.id} className="py-3"><Link className="hover:underline" href={`/admin/projects/${m.project_id}/messages`}><b>{(m.author_id && names.get(m.author_id)?.full_name) || 'Former member'}:</b> {m.body || m.attachments[0]?.name}</Link><p className="text-[15px] text-soft">{projects.find((p) => p.id === m.project_id)?.name}, {when(m.created_at)}</p></li>)}</ul> : <Empty title="No messages yet" />}</section>
        <section><h2 className="mb-4">Team notes</h2><p className="mb-3 text-soft">Only the Tecto Mark team can see these.</p><Form action={addNote} clear className="grid gap-3"><input type="hidden" name="client_id" value={id} /><textarea className="in" name="body" aria-label="Note" required /><div><Submit className="btn sm">Add note</Submit></div></Form>
          <ul className="rows mt-5">{notes.map((n) => <li key={n.id} className="py-3"><p className="whitespace-pre-line">{n.body}</p><div className="flex items-center justify-between text-[15px] text-soft">{names.get(n.author_id)?.full_name}, {when(n.created_at)}<Remove table="internal_notes" id={n.id} name="this note" /></div></li>)}</ul></section>
      </div>
      <section><h2 className="mb-4">Latest feedback</h2>{fb.length ? <FeedbackItems list={fb} admin showProject /> : <Empty title="No feedback yet" />}</section>
      <section className="border-t border-line pt-6"><h2 className="mb-4">Client details and access</h2>
        <Form action={saveClient} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><input type="hidden" name="id" value={id} /><Field label="Business name"><input className="in" name="name" defaultValue={c.name} required /></Field><Field label="Website"><input className="in" name="website" defaultValue={c.website ?? ''} /></Field><Submit>Save client</Submit></Form>
        <Form action={setClientActive} className="mt-5"><input type="hidden" name="id" value={id} /><input type="hidden" name="active" value={c.is_active ? '0' : '1'} /><Submit className={`link ${c.is_active ? 'bad' : ''}`} ask={c.is_active ? `Turn off access for everyone at ${c.name}?` : undefined}>{c.is_active ? 'Turn off access for this client' : 'Restore access for this client'}</Submit></Form></section>
    </div>
  );
}
