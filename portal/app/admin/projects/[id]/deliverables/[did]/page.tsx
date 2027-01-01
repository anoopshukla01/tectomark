import { addVersion } from '@/app/actions';
import { Remove } from '@/components/admin';
import { Files, Form, Submit } from '@/components/form';
import { Field, Fold } from '@/components/ui';
import { DeliverableDetail } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string; did: string }>; searchParams: Promise<{ v?: string; compare?: string }> }) {
  await requireAdmin(); const { id, did } = await params;
  return <DeliverableDetail id={id} did={did} q={await searchParams} admin extra={<div className="flex flex-wrap items-start justify-between gap-6"><Fold label="Upload a new version"><Form action={addVersion} clear className="grid gap-4"><input type="hidden" name="project_id" value={id} /><input type="hidden" name="deliverable_id" value={did} /><Field label="Link"><input className="in" name="url" inputMode="url" placeholder="https://" /></Field><Files projectId={id} multiple={false} label="Or upload a file (up to 25 MB)" /><Field label="What changed"><textarea className="in" name="notes" maxLength={2000} /></Field><div><Submit>Add version and notify client</Submit></div></Form></Fold><Remove table="deliverables" id={did} name="this deliverable and all its versions" back={id} /></div>} />;
}
