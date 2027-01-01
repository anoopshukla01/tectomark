'use server';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect, unstable_rethrow } from 'next/navigation';
import { after } from 'next/server';
import { randomUUID } from 'node:crypto';
import { me, requireAdmin, requireUser } from '@/lib/auth';
import { CATEGORY, FEEDBACK, KIND, MILESTONE, STATUS, first } from '@/lib/format';
import { Invalid, day, email, files, id, link, need, on, oneOf, optId, phone, str } from '@/lib/input';
import { isId } from '@/lib/data';
import { SITE, emailReady, flushQueue, sendEmail } from '@/lib/send';
import { db, root } from '@/lib/supabase';
import type { FormState, Role, Status } from '@/lib/types';

const keys = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[];
type Result = { error: { message: string; code?: string } | null };

/** Runs an action and turns problems into a sentence the form can show. */
async function run(work: () => Promise<FormState | void>): Promise<FormState> {
  try {
    const out = await work();
    revalidatePath('/', 'layout');
    return out ?? { ok: 'Saved.' };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof Invalid) return { error: e.message };
    console.error('[portal]', e);
    return { error: 'That did not save. Check your connection and try again.' };
  }
}
/** For database writes: known problems become plain sentences. */
function check(r: Result) {
  if (!r.error) return;
  if (r.error.code === '42501') throw new Invalid('You do not have access to do that.');
  if (r.error.code === 'P0001') throw new Invalid(`${r.error.message}.`);
  if (r.error.code === '23514') throw new Invalid(/target_date/.test(r.error.message) || /projects_check/.test(r.error.message) ? 'The target date must be after the start date.' : 'One of the fields is too long or not in the right format.');
  throw new Error(r.error.message);
}

// Slows down guessing. Held in memory per server, on top of Supabase's own limits.
const tries = new Map<string, number[]>();
async function limit(name: string, key: string, max: number) {
  const now = Date.now(), ip = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? '';
  for (const [k, m] of [[`${name}:${key}`, max], [`${name}:${ip}`, max * 4]] as const) {
    const recent = (tries.get(k) ?? []).filter((t) => now - t < 9e5);
    if (recent.length >= m) throw new Invalid('Too many tries. Wait 15 minutes and try again.');
    tries.set(k, [...recent, now]);
  }
  if (tries.size > 5000) tries.clear();
}

// ───────────────────────── signing in ─────────────────────────
export async function signIn(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    const mail = email(f), password = need(f, 'password', 'Your password', 200);
    await limit('login', mail, 8);
    const s = await db(), { data, error } = await s.auth.signInWithPassword({ email: mail, password });
    if (error) throw new Invalid(error.status && error.status >= 500 ? 'Sign-in is not responding. Try again in a minute.' : 'That email and password do not match.');
    const { data: p } = await s.from('profiles').select('role, is_active').eq('id', data.user.id).single();
    if (!p?.is_active) { await s.auth.signOut(); throw new Invalid('This account has been turned off. Contact Tecto Mark if you still need it.'); }
    const next = str(f, 'next', 300), home = p.role === 'admin' ? '/admin' : '/';
    redirect(/^\/(?![/\\])/.test(next) && next.startsWith('/admin') === (p.role === 'admin') ? next : home);
  });
}
export async function signOut() { await (await db()).auth.signOut({ scope: 'local' }); redirect('/login'); }

const linkFor = (hash: string, type: string) => `${SITE}/auth/confirm?token_hash=${encodeURIComponent(hash)}&type=${type}`;

export async function forgot(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    const mail = email(f);
    await limit('forgot', mail, 3);
    if (!emailReady()) throw new Invalid('Password emails are not set up yet. Message Tecto Mark and we will send you a new link.');
    after(async () => {
      const { data: p } = await root().from('profiles').select('full_name, is_active').eq('email', mail).maybeSingle();
      if (!p?.is_active) return;
      const { data } = await root().auth.admin.generateLink({ type: 'recovery', email: mail });
      if (!data.properties) return;
      const href = linkFor(data.properties.hashed_token, 'recovery');
      await sendEmail(mail, 'Set a new password', `Hi ${first(p.full_name)},\n\nUse this button to set a new password for your Tecto Mark portal. If you did not ask for this, ignore this email.\n\n${href}`, { label: 'Set a new password', href }).catch((e) => console.error('[portal] reset email', e));
    });
    // the same answer either way, so nobody can find out who our clients are
    return { ok: 'If that email has an account, a link is on its way. Check spam too.' };
  });
}
export async function confirmLink(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    const type = oneOf(f, 'type', ['invite', 'recovery'] as const, 'link');
    const { error } = await (await db()).auth.verifyOtp({ type, token_hash: need(f, 'token_hash', 'The link', 300) });
    if (error) throw new Invalid('This link has expired or was already used. Ask for a new one.');
    redirect('/set-password');
  });
}
export async function setPassword(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    const p = await requireUser(), a = String(f.get('password') ?? '');
    if (a.length < 8) throw new Invalid('Use at least 8 characters.');
    if (a !== f.get('again')) throw new Invalid('The two passwords are not the same.');
    const { error } = await (await db()).auth.updateUser({ password: a });
    if (error) throw new Invalid(error.code === 'same_password' ? 'That is already your password.' : error.message);
    if (str(f, 'then') === 'home') redirect(p.role === 'admin' ? '/admin' : '/');
    return { ok: 'Password changed.' };
  });
}
export async function saveProfile(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    const p = await requireUser(), number = phone(f);
    check(await (await db()).from('profiles').update({ full_name: need(f, 'full_name', 'Your name', 120), phone: number, notify_email: on(f, 'notify_email'), notify_whatsapp: on(f, 'notify_whatsapp') }).eq('id', p.id));
    return { ok: 'Settings saved.' };
  });
}

// ───────────────────────── files ─────────────────────────
/** Gives the browser a one-time address to upload straight to storage. Storage checks type and size again. */
export async function startUpload(projectId: string, name: string, bytes: number) {
  const p = await requireUser();
  if (bytes > 26214400) return { error: `${name} is over 25 MB. Share a link instead.` };
  const safe = name.normalize('NFKD').replace(/[^\w.-]+/g, '-').slice(-80) || 'file';
  const path = `${projectId}/${p.role === 'admin' ? 'team' : `u/${p.id}`}/${randomUUID()}-${safe}`;
  const { data, error } = await (await db()).storage.from('project-files').createSignedUploadUrl(path);
  return error ? { error: 'You cannot add files here.' } : { path, url: data.signedUrl };
}

// ───────────────────────── both sides ─────────────────────────
export async function sendMessage(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireUser();
    const body = str(f, 'body'), attachments = files(f);
    if (!body && !attachments.length) throw new Invalid('Write a message or attach a file.');
    check(await (await db()).from('messages').insert({ project_id: id(f, 'project_id'), body, attachments, reply_to: optId(f, 'reply_to') }));
    return { ok: '' };
  });
}
export async function readMessages(projectId: string) { await requireUser(); await (await db()).rpc('mark_messages_read', { pid: projectId }); revalidatePath('/', 'layout'); }
export async function addFeedback(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireUser();
    check(await (await db()).from('feedback').insert({ project_id: id(f, 'project_id'), version_id: optId(f, 'version_id'), kind: oneOf(f, 'kind', ['comment', 'revision'] as const, 'type'), body: need(f, 'body', 'Your feedback'), attachments: files(f) }));
    return { ok: 'Feedback sent. You will see its status change here.' };
  });
}
export async function replyFeedback(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireUser();
    check(await (await db()).from('feedback_comments').insert({ project_id: id(f, 'project_id'), feedback_id: id(f, 'feedback_id'), body: need(f, 'body', 'Your reply'), attachments: files(f) }));
    return { ok: 'Reply sent.' };
  });
}
export async function approveVersion(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireUser(); check(await (await db()).rpc('approve_version', { vid: id(f, 'version_id') })); return { ok: 'Approved.' }; });
}
/** Runs when a client has an update on screen. The first time queues the automatic thank-you message. */
export async function seenUpdate(updateId: string) {
  if ((await me())?.role !== 'client') return;
  const { data } = await (await db()).rpc('mark_update_seen', { uid: updateId });
  if (data) after(flushQueue);
}
export async function openNotice(f: FormData) {
  await requireUser();
  const { data } = await (await db()).from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id(f, 'id')).select('href').single();
  revalidatePath('/', 'layout'); redirect(data?.href ?? '/');
}
export async function readAllNotices() { await requireUser(); await (await db()).from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null); revalidatePath('/', 'layout'); }

// ───────────────────────── team: clients and access ─────────────────────────
export async function saveClient(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const row = { name: need(f, 'name', 'The client name', 120), website: link(f, 'website', 'The website') }, cid = optId(f, 'id'), s = await db();
    if (cid) { check(await s.from('clients').update(row).eq('id', cid)); return { ok: 'Client saved.' }; }
    const r = await s.from('clients').insert(row).select('id').single(); check(r);
    redirect(`/admin/clients/${r.data!.id}`);
  });
}
export async function setClientActive(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireAdmin(); const live = str(f, 'active') === '1'; check(await (await db()).from('clients').update({ is_active: live }).eq('id', id(f, 'id'))); return { ok: live ? 'Access restored.' : 'Access turned off.' }; });
}
async function inviteMail(to: string, name: string, href: string) {
  if (!emailReady()) return { ok: 'Email is not set up yet, so send this link yourself. It works once, for 24 hours.', link: href };
  try {
    await sendEmail(to, 'Your Tecto Mark portal is ready', `Hi ${first(name)},\n\nYou can now follow your project online: what is done, what is next, the latest previews and a direct line to our team.\n\nChoose a password to get in. This link works once, for 24 hours.\n\n${href}`, { label: 'Open my portal', href });
    return { ok: `Invitation sent to ${to}. You can also share this link.`, link: href };
  } catch (e) { console.error('[portal] invite email', e); return { ok: 'The email did not go through, so send this link yourself. It works once, for 24 hours.', link: href }; }
}
export async function invite(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const mail = email(f), name = need(f, 'full_name', 'The name', 120), number = phone(f), cid = optId(f, 'client_id'), role: Role = cid ? 'client' : 'admin';
    const { data, error } = await root().auth.admin.generateLink({ type: 'invite', email: mail, options: { data: { full_name: name } } });
    if (error) throw new Invalid(/already|exists/i.test(error.message) ? 'That email already has an account.' : 'The invitation could not be created. Try again.');
    check(await root().from('profiles').update({ role, client_id: cid, full_name: name, phone: number }).eq('id', data.user.id));
    return { ...(await inviteMail(mail, name, linkFor(data.properties.hashed_token, 'invite'))), phone: number ?? undefined };
  });
}
export async function newLink(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const { data: p } = await root().from('profiles').select('email, full_name, phone').eq('id', id(f, 'id')).single();
    if (!p) throw new Invalid('That person no longer exists.');
    const { data, error } = await root().auth.admin.generateLink({ type: 'recovery', email: p.email });
    if (error) throw new Invalid('A new link could not be created. Try again.');
    return { ...(await inviteMail(p.email, p.full_name, linkFor(data.properties.hashed_token, 'recovery'))), phone: p.phone ?? undefined };
  });
}
export async function savePerson(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireAdmin(); check(await root().from('profiles').update({ full_name: need(f, 'full_name', 'The name', 120), phone: phone(f) }).eq('id', id(f, 'id'))); return { ok: 'Saved.' }; });
}
export async function setPersonActive(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    const admin = await requireAdmin(), pid = id(f, 'id'), live = str(f, 'active') === '1';
    if (pid === admin.id) throw new Invalid('You cannot turn off your own access.');
    check(await root().from('profiles').update({ is_active: live }).eq('id', pid)); // the database stops answering them at once
    const { error } = await root().auth.admin.updateUserById(pid, { ban_duration: live ? 'none' : '876000h' });
    if (error) throw error;
    return { ok: live ? 'Access restored.' : 'Access turned off.' };
  });
}

// ───────────────────────── team: projects ─────────────────────────
export async function saveProject(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const s = await db(), pid = optId(f, 'id'), start = day(f, 'start_date', 'The start date');
    if (!start) throw new Invalid('The start date is missing.');
    const row = { client_id: id(f, 'client_id'), name: need(f, 'name', 'The project name', 140), description: str(f, 'description', 4000), category: oneOf(f, 'category', keys(CATEGORY), 'category'), status: oneOf(f, 'status', keys(STATUS), 'stage'), start_date: start, target_date: day(f, 'target_date', 'The target date'), manager_id: optId(f, 'manager_id'), preview_url: link(f, 'preview_url', 'The preview link') };
    if (pid) {
      const before = await s.from('projects').select('client_id').eq('id', pid).single(); check(before);
      check(await s.from('projects').update(row).eq('id', pid));
      if (f.has('members_shown') && before.data!.client_id === row.client_id) {
        const want = f.getAll('member').map(String).filter(isId);
        const gone = s.from('project_members').delete().eq('project_id', pid);
        check(await (want.length ? gone.not('profile_id', 'in', `(${want.join(',')})`) : gone));
        if (want.length) check(await s.from('project_members').upsert(want.map((profile_id) => ({ project_id: pid, profile_id })), { onConflict: 'project_id,profile_id', ignoreDuplicates: true }));
      }
      return { ok: 'Project saved.' };
    }
    const r = await s.from('projects').insert(row).select('id').single(); check(r);
    redirect(`/admin/projects/${r.data!.id}/plan`);
  });
}
export async function setStatus(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireAdmin(); const status = oneOf(f, 'status', keys(STATUS), 'stage') as Status; check(await (await db()).from('projects').update({ status }).eq('id', id(f, 'id'))); return { ok: `Moved to ${STATUS[status].label.toLowerCase()}.` }; });
}
export async function archiveProject(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireAdmin(); const away = str(f, 'archive') === '1'; check(await (await db()).from('projects').update({ archived_at: away ? new Date().toISOString() : null }).eq('id', id(f, 'id'))); return { ok: away ? 'Project archived.' : 'Project restored.' }; });
}
export async function deleteProject(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const s = await db(), pid = id(f, 'id'), { data: p } = await s.from('projects').select('name').eq('id', pid).single();
    if (!p || str(f, 'confirm') !== p.name) throw new Invalid('Type the project name exactly to delete it.');
    check(await s.from('projects').delete().eq('id', pid));
    const box = s.storage.from('project-files');
    const sweep = async (dir: string): Promise<void> => {
      for (;;) {
        const { data } = await box.list(dir, { limit: 100 });
        if (!data?.length) return;
        const here = data.filter((x) => x.id).map((x) => `${dir}/${x.name}`);
        for (const sub of data.filter((x) => !x.id)) await sweep(`${dir}/${sub.name}`);
        if (!here.length) return;
        if ((await box.remove(here)).error) return;
      }
    };
    await sweep(pid);
    redirect('/admin/projects');
  });
}
export async function saveMilestone(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const s = await db(), mid = optId(f, 'id'), row = { title: need(f, 'title', 'The milestone name', 140), description: str(f, 'description', 2000), due_date: day(f, 'due_date', 'The date'), status: oneOf(f, 'status', keys(MILESTONE) as ('upcoming' | 'in_progress' | 'completed')[], 'status'), is_review: on(f, 'is_review') };
    if (mid) { check(await s.from('milestones').update(row).eq('id', mid)); return { ok: 'Milestone saved.' }; }
    const project_id = id(f, 'project_id'), { data: last } = await s.from('milestones').select('position').eq('project_id', project_id).order('position', { ascending: false }).limit(1).maybeSingle();
    check(await s.from('milestones').insert({ ...row, project_id, position: (last?.position ?? -1) + 1 }));
    return { ok: 'Milestone added.' };
  });
}
export async function moveMilestone(f: FormData) {
  await requireAdmin();
  const s = await db(), { data } = await s.from('milestones').select('id').eq('project_id', id(f, 'project_id')).order('position').order('created_at');
  const list = (data ?? []).map((m) => m.id), from = list.indexOf(id(f, 'id')), to = from + (str(f, 'dir') === 'up' ? -1 : 1);
  if (from < 0 || to < 0 || to >= list.length) return;
  [list[from], list[to]] = [list[to], list[from]];
  await Promise.all(list.map((mid, position) => s.from('milestones').update({ position }).eq('id', mid)));
  revalidatePath('/', 'layout');
}
export async function addTask(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireAdmin(); check(await (await db()).from('tasks').insert({ project_id: id(f, 'project_id'), milestone_id: id(f, 'milestone_id'), title: need(f, 'title', 'The task', 200), position: Math.floor(Date.now() / 1000) })); return { ok: '' }; });
}
export async function setTask(taskId: string, done: boolean) { await requireAdmin(); const { error } = await (await db()).from('tasks').update({ done }).eq('id', taskId); revalidatePath('/', 'layout'); return !error; }

const REMOVABLE = ['tasks', 'milestones', 'deliverables', 'scheduled_updates', 'internal_notes'] as const;
export async function remove(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const s = await db(), table = oneOf(f, 'table', REMOVABLE, 'item'), rid = id(f, 'id');
    if (table === 'deliverables') {
      const { data } = await s.from('deliverable_versions').select('file').eq('deliverable_id', rid);
      const paths = (data ?? []).map((v) => v.file?.path).filter(Boolean);
      check(await s.from(table).delete().eq('id', rid));
      if (paths.length) await s.storage.from('project-files').remove(paths);
      if (str(f, 'back')) redirect(`/admin/projects/${id(f, 'back')}/deliverables`);
    } else check(await s.from(table).delete().eq('id', rid));
    return { ok: 'Deleted.' };
  });
}

// ───────────────────────── team: work and updates ─────────────────────────
export async function addVersion(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    const admin = await requireAdmin(), s = await db(), project_id = id(f, 'project_id');
    const url = link(f, 'url', 'The link'), file = files(f)[0] ?? null;
    if (!url && !file) throw new Invalid('Add a link or a file.');
    let did = optId(f, 'deliverable_id');
    const made = !did;
    if (!did) {
      const r = await s.from('deliverables').insert({ project_id, milestone_id: optId(f, 'milestone_id'), title: need(f, 'title', 'The title', 140), kind: oneOf(f, 'kind', keys(KIND) as ('website' | 'figma' | 'image' | 'file')[], 'type') }).select('id').single();
      check(r); did = r.data!.id as string;
    }
    const r = await s.from('deliverable_versions').insert({ project_id, deliverable_id: did, url, file, notes: str(f, 'notes', 2000), created_by: admin.id });
    if (r.error && made) await s.from('deliverables').delete().eq('id', did);
    check(r);
    return { ok: 'Uploaded. The client has been notified.' };
  });
}
export async function setFeedbackStatus(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireAdmin(); check(await (await db()).from('feedback').update({ status: oneOf(f, 'status', keys(FEEDBACK), 'status') }).eq('id', id(f, 'id'))); return { ok: 'Status changed.' }; });
}
export async function scheduleUpdate(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const s = await db(), uid = optId(f, 'id'), milestone_id = optId(f, 'milestone_id');
    let when = day(f, 'scheduled_for', 'The date');
    if (milestone_id) {
      const { data } = await s.from('milestones').select('due_date').eq('id', milestone_id).single();
      if (!data?.due_date) throw new Invalid('That milestone has no date yet. Give it one first, or pick a date here.');
      when = data.due_date;
    }
    if (!when) throw new Invalid('Pick a date, or a milestone to follow.');
    const row = { title: need(f, 'title', 'What the update covers', 200), scheduled_for: when, milestone_id };
    check(uid ? await s.from('scheduled_updates').update(row).eq('id', uid).eq('status', 'scheduled') : await s.from('scheduled_updates').insert({ ...row, project_id: id(f, 'project_id') }));
    return { ok: uid ? 'Schedule changed.' : 'Scheduled. The client can see the date now.' };
  });
}
export async function publishUpdate(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const s = await db(), uid = optId(f, 'id'), row = { title: need(f, 'title', 'The title', 200), body: need(f, 'body', 'The update', 8000), status: 'published' };
    check(uid ? await s.from('scheduled_updates').update(row).eq('id', uid).eq('status', 'scheduled') : await s.from('scheduled_updates').insert({ ...row, project_id: id(f, 'project_id'), scheduled_for: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()) }));
    after(flushQueue);
    return { ok: 'Published. Messages to the client are on their way.' };
  });
}
export async function addNote(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => { await requireAdmin(); check(await (await db()).from('internal_notes').insert({ project_id: optId(f, 'project_id'), client_id: optId(f, 'client_id'), body: need(f, 'body', 'The note', 8000) })); return { ok: 'Note added.' }; });
}
export async function retryMessage(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    const byHand = str(f, 'by_hand') === '1';
    check(await root().from('outbound_messages').update(byHand ? { status: 'sent', sent_at: new Date().toISOString(), error: 'Sent by hand' } : { status: 'queued', error: null }).eq('id', id(f, 'id')).in('status', ['failed', 'not_configured']));
    if (!byHand) await flushQueue();
    return { ok: byHand ? 'Marked as sent.' : 'Tried again.' };
  });
}
export async function saveSettings(_: FormState, f: FormData): Promise<FormState> {
  return run(async () => {
    await requireAdmin();
    check(await (await db()).from('app_settings').update({ published_email: on(f, 'published_email'), published_whatsapp: on(f, 'published_whatsapp'), seen_email: on(f, 'seen_email'), seen_whatsapp: on(f, 'seen_whatsapp'), published_text: need(f, 'published_text', 'The first message', 1000), seen_text: need(f, 'seen_text', 'The second message', 1000) }).eq('id', true));
    return { ok: 'Messages saved.' };
  });
}
