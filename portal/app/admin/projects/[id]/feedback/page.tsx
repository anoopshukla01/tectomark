import { FeedbackPage } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
export default async function Page({ params }: { params: Promise<{ id: string }> }) { await requireAdmin(); return <FeedbackPage id={(await params).id} admin />; }
