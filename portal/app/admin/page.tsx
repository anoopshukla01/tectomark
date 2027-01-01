import Link from 'next/link';
import type { Metadata } from 'next';
import { ProjectRows } from '@/components/admin';
import { Empty, Feed, Tag } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { listActivity, listFeedback, listProjects, nextUpdates, openMilestones, people } from '@/lib/data';
import { STATUS, dayLabel, daysUntil, first, inDays } from '@/lib/format';
import { db, rows } from '@/lib/supabase';
import type { Status, Update } from '@/lib/types';
export const metadata: Metadata = { title: 'Overview' };

export default async function Admin() {
  const me = await requireAdmin(), s = await db();
  const [clients, projects, next, ms, fb, acts, names, planned] = await Promise.all([s.from('clients').select('id', { count: 'exact', head: true }), listProjects(), nextUpdates(), openMilestones(), listFeedback({}), listActivity(undefined, 10), people(), rows<Update[]>(s.from('scheduled_updates').select('*').eq('status', 'scheduled').order('scheduled_for'))]);
  const live = projects.filter((p) => p.status !== 'completed'), byId = new Map(live.map((p) => [p.id, p]));
  const soon = live.filter((p) => p.target_date && daysUntil(p.target_date) <= 14), open = fb.filter((f) => f.status !== 'resolved');
  const late = planned.filter((u) => byId.has(u.project_id) && daysUntil(u.scheduled_for) < 0), silent = live.filter((p) => next.get(p.id)?.source !== 'update' && !late.some((u) => u.project_id === p.id));
  const coming = ms.filter((m) => m.due_date && byId.has(m.project_id)).sort((a, b) => a.due_date!.localeCompare(b.due_date!)).slice(0, 7);
  const stages = (Object.keys(STATUS) as Status[]).map((k) => ({ k, n: projects.filter((p) => p.status === k).length })), most = Math.max(1, ...stages.map((x) => x.n));
  const stats: [number, string, string][] = [[clients.count ?? 0, 'clients', '/admin/clients'], [live.length, 'active projects', '/admin/projects'], [projects.length - live.length, 'completed', '/admin/projects?status=completed'], [soon.length, 'due within 14 days', '/admin/projects?due=soon'], [open.length, 'feedback to handle', '/admin/feedback']];
  return (
    <div className="grid gap-14">
      <div className="flex flex-wrap items-end justify-between gap-5 pt-4"><h1>Hello, {first(me.full_name)}</h1><Link className="btn" href="/admin/projects/new">New project</Link></div>
      <ul className="-mt-6 grid grid-cols-2 border-t-[3px] border-fg sm:grid-cols-3 lg:grid-cols-5">{stats.map(([n, t, href]) => <li key={t} className="border-b border-line"><Link href={href} className="block py-5 hover:text-hl"><b className="block text-[clamp(38px,4.4vw,66px)] leading-none tabular-nums">{n}</b><span className="mt-2 block">{t}</span></Link></li>)}</ul>
      {(late.length > 0 || silent.length > 0) && <section className="panel"><h2>Clients waiting to hear from you</h2><ul className="mt-3 grid gap-2">
        {late.map((u) => <li key={u.id}><Link className="link" href={`/admin/projects/${u.project_id}/updates`}>{byId.get(u.project_id)!.name}</Link> had an update planned {inDays(u.scheduled_for)}. Publish it or move the date.</li>)}
        {silent.map((p) => <li key={p.id}><Link className="link" href={`/admin/projects/${p.id}/updates`}>{p.name}</Link> has no next update scheduled.</li>)}</ul></section>}
      <section><h2 className="mb-4">Active projects</h2>{live.length ? <ProjectRows list={live} next={next} /> : <Empty title="No active projects"><Link className="link" href="/admin/projects/new">Create one</Link></Empty>}</section>
      <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
        <section><h2 className="mb-4">Coming milestones</h2>{coming.length ? <ul className="rows">{coming.map((m) => <li key={m.id} className="flex justify-between gap-5 py-3"><span><Link className="link" href={`/admin/projects/${m.project_id}/plan`}>{m.title}</Link><span className="block text-[15px] text-soft">{byId.get(m.project_id)!.name}</span></span><span className={daysUntil(m.due_date!) < 0 ? 'font-medium text-bad' : ''}>{daysUntil(m.due_date!) < 0 ? `Late, due ${inDays(m.due_date!)}` : dayLabel(m.due_date!)}</span></li>)}</ul> : <Empty title="No dated milestones" />}</section>
        <section><h2 className="mb-4">Feedback to handle</h2>{open.length ? <ul className="rows">{open.slice(0, 6).map((f) => <li key={f.id} className="py-3"><Link href={`/admin/projects/${f.project_id}/feedback#${f.id}`} className="line-clamp-2 hover:underline">{f.body}</Link><p className="flex flex-wrap gap-x-4 text-[15px] text-soft"><Tag of={f.status} />{f.projects?.name}</p></li>)}</ul> : <Empty title="Nothing waiting" />}</section>
        <section><h2 className="mb-4">Recent activity</h2>{acts.length ? <Feed items={acts} names={names} base="/admin" /> : <Empty title="Nothing yet" />}</section>
        <section><h2 className="mb-4">Projects by stage</h2><ul className="grid gap-3">{stages.map(({ k, n }) => <li key={k}><Link href={`/admin/projects?status=${k}`} className="grid grid-cols-[minmax(130px,1fr)_2fr_24px] items-center gap-4 hover:text-hl"><span>{STATUS[k].label}</span><span className="h-5 bg-tint"><span className="block h-full rounded-r-[4px] bg-hl" style={{ width: `${(n / most) * 100}%` }} /></span><b className="text-right tabular-nums">{n}</b></Link></li>)}</ul></section>
      </div>
    </div>
  );
}
