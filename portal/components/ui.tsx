import type { ReactNode } from 'react';
import Link from 'next/link';
import { FEEDBACK, MILESTONE, STATUS, date, daysUntil, inDays, size, when } from '@/lib/format';
import type { Activity, FileRef, Milestone, NextUpdate, Status } from '@/lib/types';
import { Sticker, eventSticker } from './sticker';

const DOT: Record<string, string> = { completed: 'var(--hl)', resolved: 'var(--hl)', in_progress: 'var(--sky)', development: 'var(--sky)', designing: 'var(--sky)', client_review: '#e0a100', revision: '#e0a100', under_review: 'var(--sky)', submitted: '#e0a100' };
export const Tag = ({ of, text }: { of: string; text?: string }) => <span className="tag" style={{ '--dot': DOT[of] } as React.CSSProperties}>{text ?? STATUS[of as Status]?.label ?? MILESTONE[of] ?? FEEDBACK[of] ?? of}</span>;

export const Title = ({ children, sub, side }: { children: ReactNode; sub?: ReactNode; side?: ReactNode }) => (
  <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pt-4 pb-8"><div><h1>{children}</h1>{sub && <p className="mt-2 max-w-[60ch] text-soft">{sub}</p>}</div>{side}</div>
);
export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="border-y border-line py-9"><h3>{title}</h3>{children && <div className="mt-1 max-w-[60ch] text-soft">{children}</div>}</div>
);
export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <label className="field"><span>{label}</span>{children}{hint && <small className="mt-1 block text-[15px] text-soft">{hint}</small>}</label>
);
export const Check = ({ name, label, on, value }: { name: string; label: string; on?: boolean; value?: string }) => (
  <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name={name} value={value} defaultChecked={on} className="size-5 flex-none accent-blue" />{label}</label>
);
export const Facts = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="rows">{items.map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(110px,2fr)_3fr] gap-4 py-3"><dt className="text-soft">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
);
export { Fold } from './fold';

export function NextUpdateBox({ next }: { next?: NextUpdate }) {
  if (!next) return <section className="panel"><h2>Your next project update</h2><p className="mt-3 max-w-[46ch] text-soft">No date is set yet. It will show here as soon as the team schedules it.</p></section>;
  return (
    <section className="rounded-[2px] bg-blue p-[clamp(20px,2.6vw,36px)] text-paper">
      <div className="flex items-start justify-between gap-4"><h2 className="!text-[19px]">{next.source === 'update' ? 'Your next project update' : 'Your next milestone'}</h2><Sticker name="calendar" size={52} tilt={6} /></div>
      <p className="mt-3 text-[clamp(34px,3.6vw,54px)] leading-none font-medium">{date(next.scheduled_for)}</p>
      <p className="mt-4 max-w-[42ch]">{next.title}</p>
      <p className="mt-1 text-sky">{inDays(next.scheduled_for)[0].toUpperCase() + inDays(next.scheduled_for).slice(1)}</p>
    </section>
  );
}
export const Attachments = ({ files }: { files: FileRef[] }) => !files.length ? null : (
  <ul className="mt-3 flex flex-wrap gap-3">{files.map((f) => (
    <li key={f.path}>{f.type.startsWith('image/') && f.url
      // eslint-disable-next-line @next/next/no-img-element -- private, short-lived link
      ? <a href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt={f.name} loading="lazy" className="h-32 max-w-60 rounded-[2px] border border-line object-cover" /></a>
      : <a href={f.url} target="_blank" rel="noreferrer" className="link">{f.name} ({size(f.size)})</a>}</li>))}
  </ul>
);
export const Feed = ({ items, names, base }: { items: Activity[]; names?: Map<string, { full_name: string }>; base?: string }) => (
  <ol className="rows">{items.map((a) => (
    <li key={a.id} className="flex items-center gap-4 py-3">
      <Sticker name={eventSticker(a.type)} size={38} />
      <div className="min-w-0"><p>{a.summary}{base && a.projects && <>, <Link className="link" href={`${base}/projects/${a.project_id}`}>{a.projects.name}</Link></>}</p>
        <p className="text-[15px] text-soft">{when(a.created_at)}{a.actor_id && names?.get(a.actor_id)?.full_name ? ` by ${names.get(a.actor_id)!.full_name}` : ''}</p></div>
    </li>))}
  </ol>
);
export const late = (m: Milestone) => m.status !== 'completed' && !!m.due_date && daysUntil(m.due_date) < 0;
