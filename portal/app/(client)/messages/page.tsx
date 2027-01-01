import type { Metadata } from 'next';
import { Inbox } from '@/components/inbox';
import { requireClient } from '@/lib/auth';
export const metadata: Metadata = { title: 'Messages' };
export default async function Page() { await requireClient(); return <Inbox />; }
