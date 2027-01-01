import { addVersion } from '@/app/actions';
import { Files, Form, Submit } from '@/components/form';
import { Field, Fold } from '@/components/ui';
import { DeliverableList } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
import { getMilestones } from '@/lib/data';
import { KIND } from '@/lib/format';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params, ms = await getMilestones(id);
  return (<><div className="mb-10"><Fold label="Add a deliverable"><Form action={addVersion} clear className="grid gap-4 sm:grid-cols-2"><input type="hidden" name="project_id" value={id} />
    <Field label="Title"><input className="in" name="title" required maxLength={140} /></Field><Field label="Type"><select className="in" name="kind">{Object.entries(KIND).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
    <Field label="Link" hint="A staging site, Figma or any other address."><input className="in" name="url" inputMode="url" placeholder="https://" /></Field><Field label="Milestone"><select className="in" name="milestone_id"><option value="">None</option>{ms.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
    <div className="sm:col-span-2"><Files projectId={id} multiple={false} label="Or upload a file (up to 25 MB)" /></div><div className="sm:col-span-2"><Field label="Notes for the client"><textarea className="in" name="notes" maxLength={2000} /></Field></div><div><Submit>Add and notify client</Submit></div></Form></Fold></div><DeliverableList id={id} admin /></>);
}
