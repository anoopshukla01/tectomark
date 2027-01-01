import Link from 'next/link';
import { openNotice, readAllNotices } from '@/app/actions';
import { listNotices, listProjects, people, unread, unreadNotices } from '@/lib/data';
import { db, rows } from '@/lib/supabase';
import { when } from '@/lib/format';
import type { Message } from '@/lib/types';
import { Sticker, eventSticker } from './sticker';
import { Empty, Title } from './ui';

export async function Inbox({ admin }: { admin?: boolean }) {
  const s = await db(), [projects, counts, names] = await Promise.all([listProjects(), unread(), people()]);
  const last = new Map(await Promise.all(projects.map(async (p) => [p.id, (await rows<Message[]>(s.from('messages').select('*').eq('project_id', p.id).order('created_at', { ascending: false }).limit(1)))[0]] as const)));
  const list = [...projects].sort((a, b) => (last.get(b.id)?.created_at ?? '').localeCompare(last.get(a.id)?.created_at ?? ''));
  return (<><Title>Messages</Title>{!list.length ? <Empty title="No conversations yet">Each project has its own conversation.</Empty> :
    <ul className="rows">{list.map((p) => { const m = last.get(p.id), n = counts.get(p.id); return (
      <li key={p.id}><Link href={`${admin ? '/admin' : ''}/projects/${p.id}/messages`} className="flex items-center gap-5 py-5 hover:bg-tint">
        <div className="min-w-0 flex-1"><h3>{p.name}{admin && <span className="font-normal text-soft"> for {p.clients?.name}</span>}</h3>
          <p className={`line-clamp-1 ${n ? 'font-medium' : 'text-soft'}`}>{m ? `${(m.author_id && names.get(m.author_id)?.full_name) || 'Former member'}: ${m.body || m.attachments[0]?.name}` : 'No messages yet'}</p></div>
        {m && <p className="hidden text-[15px] text-soft sm:block">{when(m.created_at)}</p>}{!!n && <span className="pill" aria-label={`${n} unread`}>{n}</span>}</Link></li>); })}</ul>}</>);
}
export async function Notices() {
  const [list, n] = await Promise.all([listNotices(), unreadNotices()]);
  return (<section><div className="mb-4 flex flex-wrap items-center justify-between gap-4"><h2>{n ? `${n} unread` : 'All caught up'}</h2>{n > 0 && <form action={readAllNotices}><button className="link">Mark all as read</button></form>}</div>
    {!list.length ? <Empty title="No notifications yet">You will hear about finished milestones, new designs and schedule changes here.</Empty> :
      <ul className="rows">{list.map((x) => <li key={x.id}><form action={openNotice}><input type="hidden" name="id" value={x.id} />
        <button className="flex w-full items-center gap-4 py-3.5 text-left hover:bg-tint"><Sticker name={eventSticker(x.type)} size={42} /><span className="min-w-0 flex-1"><span className={`block ${x.read_at ? '' : 'font-medium'}`}>{x.title}</span>{x.body && <span className="line-clamp-1 text-soft">{x.body}</span>}<span className="block text-[15px] text-soft">{when(x.created_at)}</span></span>{!x.read_at && <span className="size-3 flex-none rounded-[3px] bg-hl" aria-label="Unread" />}</button></form></li>)}</ul>}</section>);
}
