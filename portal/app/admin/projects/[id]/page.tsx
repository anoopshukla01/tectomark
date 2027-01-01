import { setStatus } from '@/app/actions';
import { AutoSelect } from '@/components/form';
import { Overview } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
import { getProject } from '@/lib/data';
import { STATUS } from '@/lib/format';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params, p = await getProject(id);
  return <><div className="mb-7 flex flex-wrap items-center gap-4"><b>Stage</b><AutoSelect action={setStatus} name="status" value={p.status} options={Object.entries(STATUS).map(([v, t]) => [v, t.label])} hidden={{ id }} label="Project stage" /></div><Overview id={id} admin /></>;
}
