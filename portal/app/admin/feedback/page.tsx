import Link from 'next/link';
import type { Metadata } from 'next';
import { Empty, Title } from '@/components/ui';
import { FeedbackItems } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
import { listFeedback } from '@/lib/data';
import { FEEDBACK } from '@/lib/format';
export const metadata: Metadata = { title: 'Feedback' };
export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin(); const { status } = await searchParams, all = await listFeedback(status && FEEDBACK[status] ? { status } : {}), list = status ? all : all.filter((f) => f.status !== 'resolved');
  return (<><Title>Feedback</Title><nav aria-label="Filter" className="mb-6 flex flex-wrap gap-x-7">{[['', 'Open'], ...Object.entries(FEEDBACK)].map(([v, t]) => <Link key={v} href={v ? `/admin/feedback?status=${v}` : '/admin/feedback'} aria-current={(status ?? '') === v ? 'page' : undefined} className="tab">{t}</Link>)}</nav>
    {list.length ? <FeedbackItems list={list} admin showProject /> : <Empty title="Nothing here">{status ? 'No feedback has this status.' : 'Every request has been handled.'}</Empty>}</>);
}
