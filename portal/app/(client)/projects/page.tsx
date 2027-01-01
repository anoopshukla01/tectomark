import Link from 'next/link';
import type { Metadata } from 'next';
import { Sticker, categorySticker } from '@/components/sticker';
import { Empty, Tag, Title } from '@/components/ui';
import { requireClient } from '@/lib/auth';
import { listProjects } from '@/lib/data';
import { CATEGORY, date } from '@/lib/format';
export const metadata: Metadata = { title: 'My projects' };
export default async function Projects() {
  await requireClient();
  const [now, old] = await Promise.all([listProjects(), listProjects(true)]), all = [...now, ...old];
  return (<><Title>My projects</Title>{!all.length ? <Empty title="No projects yet">The team will add yours soon.</Empty> : <ul className="rows">{all.map((p) => <li key={p.id}>
    <Link href={`/projects/${p.id}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-5 py-5 hover:bg-tint"><Sticker name={categorySticker(p.category)} size={54} /><span className="min-w-0"><span className="block text-[21px] leading-tight font-medium">{p.name}</span><span className="text-soft">{CATEGORY[p.category]}, {p.target_date ? `due ${date(p.target_date)}` : `started ${date(p.start_date)}`}</span><span className="mt-1 block"><Tag of={p.status} /></span></span><b className="text-[clamp(24px,2.6vw,38px)] tabular-nums">{p.progress}%</b></Link></li>)}</ul>}</>);
}
