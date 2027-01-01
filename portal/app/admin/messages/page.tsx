import type { Metadata } from 'next';
import { Inbox } from '@/components/inbox';
import { requireAdmin } from '@/lib/auth';
export const metadata: Metadata = { title: 'Messages' };
export default async function Page() { await requireAdmin(); return <Inbox admin />; }
