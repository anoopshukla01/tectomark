import { addTask, moveMilestone, saveMilestone } from '@/app/actions';
import { Remove } from '@/components/admin';
import { Form, Submit, TaskCheck } from '@/components/form';
import { Check, Empty, Field, Fold, Tag, late } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { getMilestones, getProject } from '@/lib/data';
import { MILESTONE, date } from '@/lib/format';
import type { Milestone } from '@/lib/types';
const Fields = ({ m, projectId }: { m?: Milestone; projectId: string }) => (
  <Form action={saveMilestone} clear={!m} className="grid gap-4 sm:grid-cols-2"><input type="hidden" name="project_id" value={projectId} />{m && <input type="hidden" name="id" value={m.id} />}
    <Field label="Milestone"><input className="in" name="title" defaultValue={m?.title} required maxLength={140} /></Field><Field label="Date"><input className="in" type="date" name="due_date" defaultValue={m?.due_date ?? ''} /></Field>
    <Field label="Status"><select className="in" name="status" defaultValue={m?.status ?? 'upcoming'}>{Object.entries(MILESTONE).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field><div className="self-end"><Check name="is_review" label="The client reviews this (sends a reminder 2 days before)" on={m?.is_review} /></div>
    <div className="sm:col-span-2"><Field label="Description"><textarea className="in !min-h-[76px]" name="description" defaultValue={m?.description} maxLength={2000} /></Field></div><div><Submit>{m ? 'Save milestone' : 'Add milestone'}</Submit></div></Form>
);
export default async function Plan({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params, [p, ms] = await Promise.all([getProject(id), getMilestones(id)]);
  return (<><p className="mb-7 max-w-[66ch]"><b className="text-[26px] tabular-nums">{p.progress}%</b> complete. Each milestone counts equally: finished ones in full, the others by how many of their tasks are ticked.</p>
    {!ms.length && <Empty title="No milestones yet">Add the steps of this project. The client sees them as a timeline.</Empty>}
    <ol className="rows mb-8">{ms.map((m, i) => <li key={m.id} className="py-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="!text-[22px]">{m.title}</h2><p className="flex flex-wrap gap-x-5"><Tag of={m.status} /><span className={late(m) ? 'font-medium text-bad' : 'text-soft'}>{m.due_date ? `${late(m) ? 'Late, was due ' : ''}${date(m.due_date)}` : 'No date'}</span>{m.is_review && <span className="text-soft">Client reviews this</span>}</p></div>
        <div className="flex items-center gap-4">{(['up', 'down'] as const).map((dir) => <form key={dir} action={moveMilestone}><input type="hidden" name="project_id" value={id} /><input type="hidden" name="id" value={m.id} /><input type="hidden" name="dir" value={dir} /><button className="link py-2 disabled:opacity-35" disabled={dir === 'up' ? i === 0 : i === ms.length - 1} aria-label={`Move ${m.title} ${dir}`}>Move {dir}</button></form>)}<Remove table="milestones" id={m.id} name={m.title} /></div></div>
      <ul className="mt-2 max-w-[720px]">{m.tasks.map((t) => <li key={t.id} className="flex items-center justify-between gap-4"><TaskCheck id={t.id} done={t.done} title={t.title} /><Remove table="tasks" id={t.id} name={t.title} /></li>)}</ul>
      <Form action={addTask} clear quiet className="mt-2 flex max-w-[720px] gap-3"><input type="hidden" name="project_id" value={id} /><input type="hidden" name="milestone_id" value={m.id} /><input className="in" name="title" aria-label={`New task for ${m.title}`} placeholder="New task" required maxLength={200} /><Submit className="btn line">Add task</Submit></Form>
      <div className="mt-2"><Fold quiet label="Edit milestone"><Fields m={m} projectId={id} /></Fold></div></li>)}</ol>
    <Fold label="Add a milestone" open={!ms.length}><Fields projectId={id} /></Fold></>);
}
