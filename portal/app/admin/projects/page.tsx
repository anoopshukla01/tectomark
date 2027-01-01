import Link from 'next/link';
import type { Metadata } from 'next';
import { ProjectRows } from '@/components/admin';
import { Empty, Field, Title } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { listProjects, nextUpdates } from '@/lib/data';
import { CATEGORY, STATUS, daysUntil } from '@/lib/format';
export const metadata: Metadata = { title: 'Projects' };
export default async function Projects({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const q = await searchParams, [all, next] = await Promise.all([listProjects(q.show === 'archived'), nextUpdates()]), find = (q.q ?? '').toLowerCase();
  const list = all.filter((p) => (!q.status || p.status === q.status) && (!q.category || p.category === q.category) && (q.due !== 'soon' || (p.status !== 'completed' && p.target_date && daysUntil(p.target_date) <= 14)) && (!find || `${p.name} ${p.clients?.name}`.toLowerCase().includes(find)));
  return (<><Title side={<Link className="btn" href="/admin/projects/new">New project</Link>}>Projects</Title>
    <form className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end">
      <Field label="Search"><input className="in" type="search" name="q" defaultValue={q.q} /></Field>
      <Field label="Stage"><select className="in" name="status" defaultValue={q.status ?? ''}><option value="">Any</option>{Object.entries(STATUS).map(([v, t]) => <option key={v} value={v}>{t.label}</option>)}</select></Field>
      <Field label="Category"><select className="in" name="category" defaultValue={q.category ?? ''}><option value="">Any</option>{Object.entries(CATEGORY).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
      <Field label="Show"><select className="in" name="show" defaultValue={q.show ?? ''}><option value="">Current</option><option value="archived">Archived</option></select></Field><button className="btn line">Filter</button></form>
    {list.length ? <ProjectRows list={list} next={next} /> : <Empty title={all.length ? 'No projects match' : 'No projects here yet'}>{all.length > 0 && <Link className="link" href="/admin/projects">Clear the filters</Link>}</Empty>}</>);
}
