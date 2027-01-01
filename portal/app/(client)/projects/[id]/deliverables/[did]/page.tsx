import { DeliverableDetail } from '@/components/workspace';
import { requireClient } from '@/lib/auth';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string; did: string }>; searchParams: Promise<{ v?: string; compare?: string }> }) { await requireClient(); return <DeliverableDetail {...await params} q={await searchParams} />; }
