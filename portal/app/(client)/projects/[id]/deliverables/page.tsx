import { DeliverableList } from '@/components/workspace';
import { requireClient } from '@/lib/auth';
export default async function Page({ params }: { params: Promise<{ id: string }> }) { await requireClient(); return <DeliverableList id={(await params).id} />; }
