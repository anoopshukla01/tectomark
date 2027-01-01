import type { Metadata } from 'next';
import { AccountSettings } from '@/components/settings';
import { Title } from '@/components/ui';
import { requireClient } from '@/lib/auth';
export const metadata: Metadata = { title: 'Settings' };
export default async function Page() { const p = await requireClient(); return <><Title>Settings</Title><AccountSettings p={p} /></>; }
