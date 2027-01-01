import type { Metadata } from 'next';
import { Notices } from '@/components/inbox';
import { Empty, Feed, Title } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { listActivity, people } from '@/lib/data';
export const metadata: Metadata = { title: 'Activity and notifications' };
export default async function Page() { await requireAdmin(); const [acts, names] = await Promise.all([listActivity(undefined, 80), people()]); return <><Title>Activity and notifications</Title><div className="grid gap-x-14 gap-y-12 lg:grid-cols-2"><Notices /><section><h2 className="mb-4">All projects</h2>{acts.length ? <Feed items={acts} names={names} base="/admin" /> : <Empty title="Nothing yet" />}</section></div></>; }
