import type { Metadata } from 'next';
import { Notices } from '@/components/inbox';
import { Title } from '@/components/ui';
import { requireClient } from '@/lib/auth';
export const metadata: Metadata = { title: 'Notifications' };
export default async function Page() { await requireClient(); return <><Title>Notifications</Title><Notices /></>; }
