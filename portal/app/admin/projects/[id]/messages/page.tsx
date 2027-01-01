import { Thread } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
import { getProject } from '@/lib/data';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ reply?: string }> }) {
  const me = await requireAdmin(), { id } = await params; await getProject(id);
  return <Thread id={id} userId={me.id} replyTo={(await searchParams).reply} admin />;
}
