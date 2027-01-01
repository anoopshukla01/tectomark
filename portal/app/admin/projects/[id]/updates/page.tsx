import { publishUpdate, scheduleUpdate } from '@/app/actions';
import { Deliveries, Remove, seenLine } from '@/components/admin';
import { Form, Submit } from '@/components/form';
import { Empty, Field, Fold, NextUpdateBox } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { getMilestones, getUpdates, nextUpdates, people } from '@/lib/data';
import { date, daysUntil, inDays } from '@/lib/format';
import { SITE } from '@/lib/send';
import { db, rows } from '@/lib/supabase';
import type { Milestone, Outbound, Settings, Update } from '@/lib/types';
const Schedule = ({ u, id, ms }: { u?: Update; id: string; ms: Milestone[] }) => (
  <Form action={scheduleUpdate} clear={!u} className="grid gap-4"><input type="hidden" name="project_id" value={id} />{u && <input type="hidden" name="id" value={u.id} />}
    <Field label="What it will cover" hint="The client sees this with the date."><input className="in" name="title" defaultValue={u?.title} placeholder="Homepage progress and phone layout review" required maxLength={200} /></Field>
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Date"><input className="in" type="date" name="scheduled_for" defaultValue={u?.scheduled_for} /></Field><Field label="Or follow a milestone" hint="Uses its date and moves with it."><select className="in" name="milestone_id" defaultValue={u?.milestone_id ?? ''}><option value="">No, use the date</option>{ms.filter((m) => m.status !== 'completed' && m.due_date).map((m) => <option key={m.id} value={m.id}>{m.title}, {date(m.due_date)}</option>)}</select></Field></div>
    <div><Submit>{u ? 'Save schedule' : 'Schedule update'}</Submit></div></Form>
);
const Publish = ({ u, id }: { u?: Update; id: string }) => (
  <Form action={publishUpdate} clear={!u} className="grid gap-4"><input type="hidden" name="project_id" value={id} />{u && <input type="hidden" name="id" value={u.id} />}
    <Field label="Title"><input className="in" name="title" defaultValue={u?.title} required maxLength={200} /></Field><Field label="What is done, and what is next"><textarea className="in !min-h-[150px]" name="body" required maxLength={8000} /></Field><div><Submit>Publish and notify client</Submit></div></Form>
);
export default async function Updates({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params, s = await db();
  const [list, ms, next, names, out, settings] = await Promise.all([getUpdates(id), getMilestones(id), nextUpdates(), people(), rows<Outbound[]>(s.from('outbound_messages').select('*').eq('project_id', id).order('created_at', { ascending: false })), rows<Settings>(s.from('app_settings').select('*').single())]);
  const planned = list.filter((u) => u.status === 'scheduled').reverse(), published = list.filter((u) => u.status === 'published');
  return (<div className="grid gap-12">
    <div className="grid gap-10 lg:grid-cols-2"><div><p className="mb-3 text-soft">What the client sees now</p><NextUpdateBox next={next.get(id)} /></div>
      <section><h2 className="mb-4">Scheduled</h2>{planned.length ? <ul className="rows">{planned.map((u) => <li key={u.id} className="py-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3>{u.title}</h3><p className={daysUntil(u.scheduled_for) < 0 ? 'font-medium text-bad' : 'text-soft'}>{date(u.scheduled_for)}, {daysUntil(u.scheduled_for) < 0 ? `overdue, was due ${inDays(u.scheduled_for)}` : inDays(u.scheduled_for)}{u.milestone_id && `, follows ${ms.find((m) => m.id === u.milestone_id)?.title}`}</p></div><Remove table="scheduled_updates" id={u.id} name={u.title} /></div>
        <Fold quiet label="Write and publish"><Publish u={u} id={id} /></Fold><Fold quiet label="Change schedule"><Schedule u={u} id={id} ms={ms} /></Fold></li>)}</ul> : <Empty title="Nothing scheduled">Your client has no date to look forward to. Schedule the next update below.</Empty>}</section></div>
    <div className="grid gap-8 lg:grid-cols-2"><section><h2 className="mb-4">Schedule the next update</h2><div className="panel"><Schedule id={id} ms={ms} /></div></section><section><h2 className="mb-4">Publish an update now</h2><div className="panel"><Publish id={id} /></div></section></div>
    <section><h2 className="mb-4">Published</h2>{published.length ? <ul className="rows">{published.map((u) => { const sent = out.filter((m) => m.update_id === u.id); return <li key={u.id} className="py-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3>{u.title}</h3><p className="text-soft">{date(u.published_at)}. <b className={u.update_views?.length ? 'text-hl' : ''}>{seenLine(u.update_views, names)}</b></p></div><Remove table="scheduled_updates" id={u.id} name={u.title} /></div><p className="mt-2 max-w-[66ch] whitespace-pre-line">{u.body}</p>{sent.length > 0 && <div className="mt-4 max-w-[860px]"><Deliveries list={sent} settings={settings} site={SITE} names={names} /></div>}</li>; })}</ul> : <Empty title="Nothing published yet" />}</section>
  </div>);
}
