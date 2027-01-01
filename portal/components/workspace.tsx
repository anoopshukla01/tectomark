import Link from 'next/link';
import { addFeedback, approveVersion, replyFeedback, sendMessage, setFeedbackStatus } from '@/app/actions';
import { db, rows } from '@/lib/supabase';
import { getDeliverables, getMilestones, getProject, getUpdates, listActivity, listFeedback, nextUpdates, people, signFiles, unread } from '@/lib/data';
import { CATEGORY, FEEDBACK, KIND, STATUS, date, dayLabel, time, when } from '@/lib/format';
import type { Deliverable, Feedback, Message, Version } from '@/lib/types';
import { notFound } from 'next/navigation';
import { AutoSelect, Files, Form, Submit } from './form';
import { Live, ReadMark, SeenMark } from './live';
import { Attachments, Empty, Facts, Feed, Field, NextUpdateBox, Tag, late } from './ui';
import { StageWord } from './word';
import { Tabs } from './nav';

type P = { id: string; admin?: boolean };
const who = async () => { const m = await people(); return (id: string | null) => (id && m.get(id)?.full_name) || 'Former member'; };

export async function ProjectFrame({ id, admin, children }: P & { children: React.ReactNode }) {
  const [p, counts] = await Promise.all([getProject(id), unread()]);
  const messages = { href: '/messages', label: 'Messages', count: counts.get(id) };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pt-4 pb-5">
        <div><p className="text-soft">{admin ? <Link className="link !font-normal" href={`/admin/clients/${p.client_id}`}>{p.clients?.name}</Link> : CATEGORY[p.category]}{p.archived_at && ' (archived)'}</p><h1>{p.name}</h1></div>
        {p.preview_url && <a className="btn" href={p.preview_url} target="_blank" rel="noreferrer">Open live preview</a>}
      </div>
      <Tabs base={`${admin ? '/admin' : ''}/projects/${id}`} items={admin
        ? [{ href: '', label: 'Overview' }, { href: '/plan', label: 'Milestones and tasks' }, { href: '/updates', label: 'Updates' }, { href: '/deliverables', label: 'Deliverables' }, { href: '/feedback', label: 'Feedback' }, messages, { href: '/notes', label: 'Team notes' }, { href: '/edit', label: 'Edit' }]
        : [{ href: '', label: 'Overview' }, { href: '/timeline', label: 'Timeline' }, { href: '/deliverables', label: 'Designs' }, { href: '/feedback', label: 'Feedback' }, messages]} />
      <div className="pt-8">{children}</div>
      <Live name={`project-${id}`} tables={['project_activities', 'feedback_comments'].map((table) => ({ table, filter: `project_id=eq.${id}` }))} />
    </>
  );
}

export async function Overview({ id, admin }: P) {
  const [p, ms, updates, next, acts, names] = await Promise.all([getProject(id), getMilestones(id), getUpdates(id), nextUpdates(), listActivity(id, 12), people()]);
  const now = ms.find((m) => m.status === 'in_progress') ?? ms.find((m) => m.status === 'upcoming');
  const published = updates.filter((u) => u.status === 'published');
  return (
    <div className="grid gap-12">
      <section>
        <StageWord status={p.status} progress={p.progress} className="h-[clamp(96px,19vw,270px)]" />
        <p className="mt-5 text-[clamp(20px,1.7vw,26px)]"><b>{p.progress}% complete.</b> {STATUS[p.status].label}.{now && p.status !== 'completed' ? ` Working on: ${now.title}.` : ''}</p>
      </section>
      <div className="grid gap-10 lg:grid-cols-2">
        {p.status === 'completed' ? <section className="panel"><h2>This project is complete</h2><p className="mt-3 text-soft">Everything stays here for you to look back on.</p></section> : <NextUpdateBox next={next.get(id)} />}
        <section>
          {p.description && <p className="mb-5 max-w-[62ch]">{p.description}</p>}
          <Facts items={[['Type', CATEGORY[p.category]], ['Started', date(p.start_date)], ['Target completion', date(p.target_date)], ...(p.manager_id && names.get(p.manager_id) ? [['Project manager', names.get(p.manager_id)!.full_name] as [string, string]] : [])]} />
        </section>
      </div>
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        <section id="updates"><h2 className="mb-4">Progress updates</h2>
          {!published.length ? <Empty title="No updates yet">{admin ? <>Publish the first one under <Link className="link" href={`/admin/projects/${id}/updates`}>Updates</Link>.</> : 'The team will post here as work moves forward.'}</Empty>
            : <div className="rows">{published.map((u) => <article key={u.id} className="py-5"><h3>{u.title}</h3><p className="text-[15px] text-soft">{date(u.published_at)}</p>{!admin && <SeenMark id={u.id} />}<p className="mt-2 max-w-[64ch] whitespace-pre-line">{u.body}</p></article>)}</div>}
        </section>
        <section><h2 className="mb-4">Activity</h2>{acts.length ? <Feed items={acts} names={names} /> : <Empty title="Nothing has happened yet" />}</section>
      </div>
    </div>
  );
}

export async function Timeline({ id }: P) {
  const [ms, ds] = await Promise.all([getMilestones(id), getDeliverables(id)]);
  if (!ms.length) return <Empty title="The plan is being prepared">Milestones will show here with their dates.</Empty>;
  return (
    <ol>{ms.map((m, i) => {
      const done = m.status === 'completed', work = ds.filter((d) => d.milestone_id === m.id);
      return (
        <li key={m.id} className="grid grid-cols-[28px_1fr] gap-x-5 md:grid-cols-[170px_28px_1fr]">
          <p className="hidden pt-0.5 text-right text-soft md:block">{m.due_date ? date(m.due_date) : 'No date yet'}</p>
          <div className="relative flex justify-center">
            {i < ms.length - 1 && <span className={`absolute top-3 bottom-[-12px] w-[6px] ${done ? 'bg-hl' : 'bg-(--idle)'}`} />}
            <span className={`relative mt-0.5 size-6 rounded-[7px] ${done ? 'bg-hl' : m.status === 'in_progress' ? 'border-[6px] border-hl bg-bg' : 'bg-(--idle)'}`} />
          </div>
          <div className="pb-9">
            <h2 className="!text-[22px]">{m.title}</h2>
            <p className="mt-1 flex flex-wrap gap-x-5"><Tag of={m.status} /><span className="text-soft md:hidden">{m.due_date ? date(m.due_date) : 'No date yet'}</span>{late(m) && <span className="text-soft">Running late</span>}{m.is_review && !done && <span className="text-soft">You will review this</span>}</p>
            {m.description && <p className="mt-2 max-w-[62ch]">{m.description}</p>}
            {m.tasks.length > 0 && <ul className="mt-3 grid gap-1">{m.tasks.map((t) => <li key={t.id} className={`flex gap-2.5 ${t.done ? 'text-soft' : ''}`}><svg viewBox="0 0 20 20" width="20" className="mt-0.5 flex-none" role="img" aria-label={t.done ? 'Done' : 'To do'}><rect x="1.500" y="1.500" width="17" height="17" rx="4.500" fill={t.done ? 'var(--hl)' : 'none'} stroke={t.done ? 'var(--hl)' : 'var(--soft)'} strokeWidth="2" />{t.done && <path d="M5.500 10.500l3 3 6-7" fill="none" stroke="var(--bg)" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />}</svg>{t.title}</li>)}</ul>}
            {work.length > 0 && <p className="mt-3 flex flex-wrap gap-x-5">{work.map((d) => <Link key={d.id} className="link" href={`/projects/${id}/deliverables/${d.id}`}>{d.title}</Link>)}</p>}
          </div>
        </li>);
    })}</ol>
  );
}

export async function DeliverableList({ id, admin }: P) {
  const ds = await getDeliverables(id), base = `${admin ? '/admin' : ''}/projects/${id}/deliverables`;
  await signFiles(ds.map((d) => d.deliverable_versions[0]?.file ?? null));
  if (!ds.length) return <Empty title="No designs yet">{admin ? 'Add the first one above.' : 'Previews and files will show here as soon as they are ready.'}</Empty>;
  return (
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{ds.map((d) => { const v = d.deliverable_versions[0]; return (
      <li key={d.id}><Link href={`${base}/${d.id}`} className="group block">
        <div className="grid aspect-[16/10] place-items-center overflow-hidden rounded-[2px] bg-tint">
          {v?.file?.type.startsWith('image/') && v.file.url
            // eslint-disable-next-line @next/next/no-img-element -- private, short-lived link
            ? <img src={v.file.url} alt="" loading="lazy" className="size-full object-cover object-top" /> : <span className="text-[clamp(26px,2.4vw,36px)] font-medium text-hl">{KIND[d.kind]}</span>}
        </div>
        <h3 className="mt-3 group-hover:underline">{d.title}</h3></Link>
        <p className="text-soft">{v ? `Version ${v.version}, ${dayLabel(v.created_at)}` : 'No versions'}{v?.approved_at && ', approved'}</p></li>); })}
    </ul>
  );
}

function embed(d: Deliverable, v: Version) {
  const src = v.file?.url, type = v.file?.type ?? '';
  if (src && type.startsWith('image/')) // eslint-disable-next-line @next/next/no-img-element -- private, short-lived link
    return <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={`${d.title}, version ${v.version}`} className="w-full" /></a>;
  if (src && type.startsWith('video/')) return <video src={src} controls preload="metadata" className="w-full" />;
  if (v.url) {
    const figma = /^https:\/\/([\w-]+\.)?figma\.com\//.test(v.url);
    return <iframe title={`${d.title}, version ${v.version}`} src={figma ? `https://www.figma.com/embed?embed_host=tectomark&url=${encodeURIComponent(v.url)}` : v.url} loading="lazy" referrerPolicy="no-referrer" allow="fullscreen" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" className="h-[min(72svh,760px)] w-full bg-white" />;
  }
  return <p className="p-10 text-center text-soft">This file opens in a new tab.</p>;
}
const Pane = ({ d, v }: { d: Deliverable; v: Version }) => (
  <section className="min-w-0">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="!text-[21px]">Version {v.version}<span className="font-normal text-soft">, {dayLabel(v.created_at)}</span></h2>
      <a className="btn sm line" href={v.url ?? v.file?.url} target="_blank" rel="noreferrer">{v.url ? 'Open preview' : 'Open file'}</a></div>
    <div className="overflow-hidden rounded-[2px] border border-line bg-tint">{embed(d, v)}</div>
    {v.url && <p className="mt-2 text-[15px] text-soft">If the preview stays blank, that website does not allow embedding. Use Open preview.</p>}
    {v.notes && <p className="mt-3 max-w-[64ch] whitespace-pre-line">{v.notes}</p>}
    {v.approved_at && <p className="mt-3 font-medium text-hl">Approved on {date(v.approved_at)}</p>}
  </section>
);
export async function DeliverableDetail({ id, did, q, admin, extra }: P & { did: string; q: { v?: string; compare?: string }; extra?: React.ReactNode }) {
  const d = (await getDeliverables(id)).find((x) => x.id === did), vs = d?.deliverable_versions ?? [];
  if (!d || !vs.length) notFound();
  const v = vs.find((x) => String(x.version) === q.v) ?? vs[0], prev = vs.find((x) => x.version < v.version), compare = !!q.compare && !!prev;
  await signFiles([v.file, compare ? prev!.file : null]);
  const fb = await listFeedback({ version: v.id }), here = `${admin ? '/admin' : ''}/projects/${id}/deliverables/${did}`;
  return (
    <div className="grid gap-9">
      <div><Link className="link !font-normal" href={`${admin ? '/admin' : ''}/projects/${id}/deliverables`}>All {admin ? 'deliverables' : 'designs'}</Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4"><h2 className="!text-[clamp(26px,2.6vw,38px)]">{d.title}</h2>
          <nav aria-label="Versions" className="flex flex-wrap items-center gap-2">{vs.map((x) => <Link key={x.id} href={`${here}?v=${x.version}`} aria-current={x === v ? 'page' : undefined} className={`btn sm ${x === v ? '' : 'line'}`}>V{x.version}</Link>)}
            {prev && <Link className="link ml-3" href={compare ? `${here}?v=${v.version}` : `${here}?v=${v.version}&compare=1`}>{compare ? 'Stop comparing' : `Compare with V${prev.version}`}</Link>}</nav></div></div>
      {extra}
      <div className={compare ? 'grid gap-8 lg:grid-cols-2' : ''}><Pane d={d} v={v} />{compare && <Pane d={d} v={prev!} />}</div>
      <div className="grid gap-10 lg:grid-cols-2">
        {!admin && <section><h2 className="mb-4">What do you think of version {v.version}?</h2>
          {!v.approved_at && v === vs[0] && <Form action={approveVersion} className="mb-6"><input type="hidden" name="version_id" value={v.id} /><Submit ask={`Approve version ${v.version} of ${d.title}?`}>Approve this version</Submit></Form>}
          <FeedbackForm id={id} version={v.id} /></section>}
        <section><h2 className="mb-4">Feedback on version {v.version}</h2>{fb.length ? <FeedbackItems list={fb} admin={admin} /> : <Empty title="No feedback on this version yet" />}</section>
      </div>
    </div>
  );
}

const FeedbackForm = ({ id, version, options }: { id: string; version?: string; options?: [string, string][] }) => (
  <Form action={addFeedback} clear className="grid gap-4">
    <input type="hidden" name="project_id" value={id} />{version && <input type="hidden" name="version_id" value={version} />}
    <fieldset className="flex flex-wrap gap-x-7"><legend className="sr-only">Type</legend>
      <label className="flex min-h-11 items-center gap-2.5"><input type="radio" name="kind" value="comment" defaultChecked className="size-5 accent-blue" />Just a comment</label>
      <label className="flex min-h-11 items-center gap-2.5"><input type="radio" name="kind" value="revision" className="size-5 accent-blue" />Please change something</label></fieldset>
    {options && options.length > 0 && <Field label="About"><select name="version_id" className="in" defaultValue=""><option value="">The project in general</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>}
    <Field label="Your feedback"><textarea className="in" name="body" required maxLength={5000} /></Field>
    <Files projectId={id} /><div><Submit>Send feedback</Submit></div>
  </Form>
);
export async function FeedbackItems({ list, admin, showProject }: { list: Feedback[]; admin?: boolean; showProject?: boolean }) {
  const name = await who(), base = admin ? '/admin' : '';
  return (
    <ul className="rows">{list.map((f) => (
      <li key={f.id} id={f.id} className="py-6 target:bg-tint target:px-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><h3>{f.kind === 'revision' ? 'Change requested' : 'Comment'} by {name(f.author_id)}</h3>
            <p className="text-[15px] text-soft">{when(f.created_at)}{showProject && <>, <Link className="link" href={`/admin/projects/${f.project_id}/feedback#${f.id}`}>{f.projects?.name}</Link></>}{f.deliverable_versions && <>, about <Link className="link" href={`${base}/projects/${f.project_id}/deliverables/${f.deliverable_versions.deliverable_id}?v=${f.deliverable_versions.version}`}>{f.deliverable_versions.deliverables.title} V{f.deliverable_versions.version}</Link></>}</p></div>
          {admin ? <AutoSelect action={setFeedbackStatus} name="status" value={f.status} options={Object.entries(FEEDBACK)} hidden={{ id: f.id }} label="Feedback status" /> : <Tag of={f.status} />}
        </div>
        <p className="mt-3 max-w-[64ch] whitespace-pre-line">{f.body}</p><Attachments files={f.attachments} />
        {f.feedback_comments.length > 0 && <ul className="mt-4 grid gap-4 border-l-[3px] border-hl pl-5">{f.feedback_comments.map((c) => <li key={c.id}><p className="text-[15px] text-soft"><b className="text-fg">{name(c.author_id)}</b>, {when(c.created_at)}</p><p className="max-w-[62ch] whitespace-pre-line">{c.body}</p><Attachments files={c.attachments} /></li>)}</ul>}
        <details className="mt-3"><summary className="link inline-block py-2">Reply</summary>
          <Form action={replyFeedback} clear className="grid max-w-[640px] gap-3 pt-2"><input type="hidden" name="project_id" value={f.project_id} /><input type="hidden" name="feedback_id" value={f.id} />
            <textarea name="body" className="in" aria-label="Your reply" required maxLength={5000} /><div className="flex flex-wrap items-start gap-5"><Submit className="btn sm">Send reply</Submit><Files projectId={f.project_id} /></div></Form></details>
      </li>))}</ul>
  );
}
export async function FeedbackPage({ id, admin }: P) {
  const [list, ds] = await Promise.all([listFeedback({ project: id }), getDeliverables(id)]);
  if (admin) return list.length ? <FeedbackItems list={list} admin /> : <Empty title="No feedback yet">You will get a notification when the client sends some.</Empty>;
  return (
    <div className="grid gap-x-14 gap-y-12 lg:grid-cols-[2fr_3fr]">
      <section><h2 className="mb-4">Send feedback</h2><FeedbackForm id={id} options={ds.flatMap((d) => d.deliverable_versions.slice(0, 3).map((v): [string, string] => [v.id, `${d.title}, version ${v.version}`]))} /></section>
      <section><h2 className="mb-4">Your feedback so far</h2>{list.length ? <FeedbackItems list={list} /> : <Empty title="Nothing sent yet">Tell us what you like and what should change. You can follow each request here.</Empty>}</section>
    </div>
  );
}

export async function Thread({ id, userId, replyTo, admin }: P & { userId: string; replyTo?: string }) {
  const s = await db(), base = `${admin ? '/admin' : ''}/projects/${id}/messages`;
  const list = (await rows<Message[]>(s.from('messages').select('*').eq('project_id', id).order('created_at', { ascending: false }).limit(200))).reverse();
  const [name, counts] = await Promise.all([who(), unread(), signFiles(list.flatMap((m) => m.attachments))]);
  const reply = list.find((m) => m.id === replyTo), by = new Map(list.map((m) => [m.id, m]));
  const gist = (m: Message) => `${name(m.author_id)}: ${m.body.slice(0, 90) || m.attachments[0]?.name}`;
  return (
    <div className="mx-auto max-w-[860px]">
      {!list.length && <Empty title="Start the conversation">Messages here go straight to {admin ? 'the client' : 'the Tecto Mark team'}.</Empty>}
      <ol className="grid gap-4">{list.map((m, i) => { const mine = m.author_id === userId, d = dayLabel(m.created_at); return (
        <li key={m.id} className="grid gap-4">
          {(i === 0 || dayLabel(list[i - 1].created_at) !== d) && <p className="pt-3 text-center text-[15px] text-soft">{d}</p>}
          <div className={`max-w-[min(85%,600px)] ${mine ? 'justify-self-end' : 'justify-self-start'}`}>
            <p className={`mb-1 text-[15px] text-soft ${mine ? 'text-right' : ''}`}>{mine ? 'You' : name(m.author_id)}, {time(m.created_at)}</p>
            <div className={`rounded-[2px] px-4 py-3 ${mine ? 'bg-blue text-paper' : 'bg-tint'}`}>
              {m.reply_to && by.get(m.reply_to) && <p className="mb-2 line-clamp-2 border-l-[3px] border-current pl-3 text-[15px] opacity-80">{gist(by.get(m.reply_to)!)}</p>}
              <p className="whitespace-pre-line">{m.body}</p><Attachments files={m.attachments} /></div>
            <Link href={`${base}?reply=${m.id}#write`} scroll={false} className={`link mt-1 block text-[15px] !font-normal ${mine ? 'text-right' : ''}`} aria-label={`Reply to ${gist(m)}`}>Reply</Link>
          </div></li>); })}</ol>
      <ReadMark projectId={id} last={list.at(-1)?.id} unread={counts.get(id) ?? 0} />
      <div id="write" className="sticky bottom-16 mt-6 border-t border-line bg-bg pt-4 pb-4 min-[901px]:bottom-0">
        {reply && <p className="mb-2 flex justify-between gap-4 text-[15px]"><span className="line-clamp-1">Replying to {gist(reply)}</span><Link className="link" href={base} scroll={false}>Cancel</Link></p>}
        <Form key={reply?.id ?? 'new'} action={sendMessage} clear className="grid gap-2"><input type="hidden" name="project_id" value={id} />{reply && <input type="hidden" name="reply_to" value={reply.id} />}
          <textarea name="body" aria-label="Message" placeholder="Write a message" className="in !min-h-[64px]" maxLength={5000} autoFocus={!!reply} /><div className="flex flex-wrap items-start justify-between gap-3"><Files projectId={id} /><Submit>Send</Submit></div></Form>
      </div>
    </div>
  );
}
