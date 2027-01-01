import Link from 'next/link';
import { STATUS, date } from '@/lib/format';
import type { Milestone, NextUpdate, Project } from '@/lib/types';
import { Sticker, categorySticker } from './sticker';
import { Facts } from './ui';
import { StageWord } from './word';

export function ProjectCard({ p, next, ms }: { p: Project; next?: NextUpdate; ms: Milestone[] }) {
  const now = ms.find((m) => m.status === 'in_progress') ?? ms[0], ahead = ms.filter((m) => m.due_date).sort((a, b) => a.due_date!.localeCompare(b.due_date!))[0];
  const done = p.status === 'completed';
  return (
    <article className="border-t-[3px] border-fg pt-6 pb-14">
      <div className="flex items-start justify-between gap-5"><h2 className="!text-[clamp(25px,2.7vw,42px)]"><Link href={`/projects/${p.id}`} className="hover:underline hover:decoration-[3px] hover:underline-offset-6">{p.name}</Link></h2><Sticker name={categorySticker(p.category)} size={58} tilt={5} /></div>
      <div className="mt-6 grid items-end gap-x-14 gap-y-8 lg:grid-cols-[3fr_2fr]">
        <div><StageWord status={p.status} progress={p.progress} className="h-[clamp(92px,15vw,220px)]" /><p className="mt-4 text-xl"><b>{p.progress}% complete.</b> {STATUS[p.status].label}.</p></div>
        <div><Facts items={done ? [['Started', date(p.start_date)], ['Target completion', date(p.target_date)]] : [
          ['Working on', now?.title ?? 'Plan coming soon'],
          ['Next update', next?.source === 'update' ? date(next.scheduled_for) : 'Not scheduled yet'],
          ['Next milestone', ahead ? `${ahead.title}, ${date(ahead.due_date)}` : 'Not dated yet']]} />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><Link className="btn" href={`/projects/${p.id}`}>Open project</Link>{p.preview_url && <a className="link" href={p.preview_url} target="_blank" rel="noreferrer">See latest preview</a>}</div></div>
      </div>
    </article>
  );
}
