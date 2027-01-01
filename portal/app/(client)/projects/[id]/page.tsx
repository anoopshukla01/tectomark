import { Overview } from '@/components/workspace';
import { requireClient } from '@/lib/auth';
export default async function Page({ params }: { params: Promise<{ id: string }> }) { await requireClient(); return <Overview id={(await params).id} />; }
