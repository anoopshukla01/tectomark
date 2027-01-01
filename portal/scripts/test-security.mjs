// Signs in as real users and tries things they must not be able to do, then checks
// the automatic behaviour. Needs the sample data: npm run seed, then npm run test:db
import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!/127\.0\.0\.1|localhost/.test(url)) { console.error('Run this only against a local database.'); process.exit(1); }
const opt = { auth: { persistSession: false } };
const root = createClient(url, process.env.SUPABASE_SECRET_KEY, opt), anon = createClient(url, key, opt);
const as = async (email) => { const c = createClient(url, key, opt); const { error } = await c.auth.signInWithPassword({ email, password: 'tectomark-demo' }); if (error) throw error; c.uid = (await c.auth.getUser()).data.user.id; return c; };
let bad = 0, n = 0;
const ok = (name, pass, extra = '') => { n++; if (!pass) bad++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${pass ? '' : ' ' + JSON.stringify(extra)}`); };
const blocked = (r) => !!r.error || (r.data ?? []).length === 0;

const [team, kabir, meera] = await Promise.all(['admin@demo.test', 'mariner@demo.test', 'kafe@demo.test'].map(as));
const all = (await root.from('projects').select('*')).data;
const mine = all.find((p) => p.name.startsWith('The Mariner')), other = all.find((p) => p.name.startsWith('Daksh'));

// ── reading ──
const tables = ['clients', 'profiles', 'projects', 'project_members', 'milestones', 'tasks', 'deliverables', 'deliverable_versions', 'feedback', 'feedback_comments', 'messages', 'message_reads', 'scheduled_updates', 'update_views', 'project_activities', 'notifications', 'internal_notes', 'outbound_messages', 'app_settings', 'project_next_update'];
for (const t of tables) ok(`signed out: ${t}`, blocked(await anon.from(t).select('*')));
const seen = (await kabir.from('projects').select('id')).data;
ok('client sees exactly their own project', seen.length === 1 && seen[0].id === mine.id, seen);
for (const t of ['milestones', 'tasks', 'deliverables', 'deliverable_versions', 'feedback', 'messages', 'scheduled_updates', 'project_activities', 'project_next_update']) {
  const r = await kabir.from(t).select('project_id');
  ok(`client reads only own ${t}`, !r.error && r.data.every((x) => x.project_id === mine.id) && r.data.length > 0, r);
}
for (const t of ['internal_notes', 'outbound_messages', 'app_settings']) ok(`client cannot read ${t}`, blocked(await kabir.from(t).select('*')));
ok('client reads only own profile', (await kabir.from('profiles').select('id')).data.length === 1);
const people = (await kabir.rpc('people')).data;
ok('people() gives names only, and no other client', people.every((p) => Object.keys(p).join() === 'id,full_name,role') && !people.some((p) => p.full_name === 'Meera Sample'), people);

// ── writing ──
const ms = (await root.from('milestones').select('*').eq('project_id', mine.id).order('position')).data;
for (const [t, patch, id] of [['projects', { progress: 100 }, mine.id], ['projects', { status: 'completed' }, mine.id], ['projects', { target_date: '2030-01-01' }, mine.id], ['milestones', { status: 'completed' }, ms[4].id], ['feedback', { status: 'resolved' }, (await root.from('feedback').select('id').eq('project_id', mine.id)).data[0].id]])
  ok(`client cannot change ${t} ${Object.keys(patch)}`, blocked(await kabir.from(t).update(patch).eq('id', id).select()));
ok('client cannot tick tasks', blocked(await kabir.from('tasks').update({ done: true }).eq('project_id', mine.id).select()));
ok('client cannot schedule updates', blocked(await kabir.from('scheduled_updates').insert({ project_id: mine.id, title: 'x', scheduled_for: '2030-01-01' }).select()));
ok('client cannot become admin', blocked(await kabir.from('profiles').update({ role: 'admin' }).eq('id', kabir.uid).select('id')));
ok('client cannot move to another client', blocked(await kabir.from('profiles').update({ client_id: other.client_id }).eq('id', kabir.uid).select('id')));
ok('client cannot join a project', blocked(await kabir.from('project_members').insert({ project_id: other.id, profile_id: kabir.uid }).select()));
ok('client cannot post to another project', blocked(await kabir.from('messages').insert({ project_id: other.id, body: 'hi' }).select()));
ok('client cannot leave feedback on another project', blocked(await kabir.from('feedback').insert({ project_id: other.id, body: 'hi' }).select()));
ok('client cannot write as someone else', blocked(await kabir.from('messages').insert({ project_id: mine.id, body: 'hi', author_id: team.uid }).select()));
const otherV = (await root.from('deliverable_versions').select('id').eq('project_id', other.id)).data[0].id;
ok('feedback cannot point at another project\'s file', blocked(await kabir.from('feedback').insert({ project_id: mine.id, version_id: otherV, body: 'hi' }).select()));
ok('client cannot approve another project\'s work', !!(await kabir.rpc('approve_version', { vid: otherV })).error);
ok('attachments cannot point at another project', blocked(await kabir.from('messages').insert({ project_id: mine.id, body: 'x', attachments: [{ path: `${other.id}/a.png`, name: 'a' }] }).select()));
ok('public sign-up is closed', !!(await anon.auth.signUp({ email: `x${Date.now()}@demo.test`, password: 'password123', options: { data: { role: 'admin' } } })).error);
ok('reminder job cannot be called from outside', !!(await kabir.rpc('remind_reviews')).error);

// ── files ──
const png = new Blob([Buffer.from('iVBORw0KGgo=', 'base64')], { type: 'image/png' }), b = (c) => c.storage.from('project-files');
const secret = `${other.id}/secret-${Date.now()}.png`, own = `${mine.id}/u/${kabir.uid}/${Date.now()}.png`;
ok('team uploads', !(await b(team).upload(secret, png)).error);
ok('client cannot download another project\'s file', !!(await b(kabir).download(secret)).error);
ok('client cannot make a link to another project\'s file', !!(await b(kabir).createSignedUrl(secret, 60)).error);
ok('owner of the project can', !(await b(meera).download(secret)).error);
ok('client uploads to own folder', !(await b(kabir).upload(own, png)).error);
ok('client cannot upload elsewhere', !!(await b(kabir).upload(`${other.id}/u/${kabir.uid}/a.png`, png)).error && !!(await b(kabir).upload(`${mine.id}/a.png`, png)).error);
ok('client cannot delete files', ((await b(kabir).remove([own])).data ?? []).length === 0);
ok('HTML uploads refused', !!(await b(team).upload(`${mine.id}/a.html`, new Blob(['<script>'], { type: 'text/html' }))).error);

// ── automatic behaviour, on a throwaway project ──
const day = (k) => new Date(Date.now() + k * 864e5 + 5.5 * 36e5).toISOString().slice(0, 10);
await root.from('profiles').update({ phone: '+919999900000' }).eq('id', kabir.uid);
const p = (await team.from('projects').insert({ client_id: mine.client_id, name: 'Test run', category: 'seo', start_date: day(0) }).select().single()).data;
const progress = async () => (await team.from('projects').select('progress').eq('id', p.id).single()).data.progress;
const next = async () => (await kabir.from('project_next_update').select('*').eq('project_id', p.id).maybeSingle()).data;
ok('client is assigned automatically', (await kabir.from('projects').select('id').eq('id', p.id)).data.length === 1);
ok('no next update is invented', (await next()) === null);
const mk = async (v) => (await team.from('milestones').insert({ project_id: p.id, ...v }).select().single()).data;
const a = await mk({ title: 'A', due_date: day(5) }), c = await mk({ title: 'B', due_date: day(9), position: 1 });
ok('falls back to the next milestone', (await next())?.scheduled_for === day(5));
const t = (await team.from('tasks').insert([{ project_id: p.id, milestone_id: a.id, title: '1' }, { project_id: p.id, milestone_id: a.id, title: '2' }]).select()).data;
ok('starts at 0', (await progress()) === 0);
await team.from('tasks').update({ done: true }).eq('id', t[0].id);
ok('1 of 2 tasks in 1 of 2 milestones is 25', (await progress()) === 25, await progress());
await team.from('milestones').update({ status: 'completed' }).eq('id', a.id);
ok('one milestone of two is 50', (await progress()) === 50);
await team.from('projects').update({ progress: 99 }).eq('id', p.id);
ok('progress cannot be typed in, even by the team', (await progress()) === 50);
const u = (await team.from('scheduled_updates').insert({ project_id: p.id, milestone_id: c.id, title: 'U', scheduled_for: day(1) }).select().single()).data;
ok('a tied update takes the milestone date', (await next())?.scheduled_for === day(9), await next());
await team.from('milestones').update({ due_date: day(12) }).eq('id', c.id);
ok('and moves with it', (await next())?.scheduled_for === day(12) && (await next())?.source === 'update');
ok('publishing needs text', !!(await team.from('scheduled_updates').update({ status: 'published' }).eq('id', u.id)).error);
ok('client cannot mark an unpublished update seen', (await kabir.rpc('mark_update_seen', { uid: u.id })).data === false);
await team.from('scheduled_updates').update({ status: 'published', body: 'Done' }).eq('id', u.id);
const out = async (e) => (await team.from('outbound_messages').select('channel').eq('update_id', u.id).eq('event', e)).data.map((x) => x.channel).sort().join();
ok('publishing queues email and WhatsApp', (await out('update_published')) === 'email,whatsapp', await out('update_published'));
ok('other clients cannot mark it seen', (await meera.rpc('mark_update_seen', { uid: u.id })).data === false);
const first = (await kabir.rpc('mark_update_seen', { uid: u.id })).data, second = (await kabir.rpc('mark_update_seen', { uid: u.id })).data;
ok('seeing it queues one thank-you, once', first === true && second === false && (await out('update_seen')) === 'whatsapp');
const kinds = new Set((await kabir.from('notifications').select('type').eq('project_id', p.id)).data.map((x) => x.type));
ok('client was notified', ['milestone', 'schedule', 'update'].every((k) => kinds.has(k)), [...kinds]);
await root.from('profiles').update({ is_active: false }).eq('id', kabir.uid);
ok('revoked client sees nothing', blocked(await kabir.from('projects').select('id')) && blocked(await kabir.from('messages').select('id')));
await root.from('profiles').update({ is_active: true, phone: null }).eq('id', kabir.uid);
await root.from('clients').update({ is_active: false }).eq('id', mine.client_id);
ok('disabled client company sees nothing', blocked(await kabir.from('projects').select('id')));
await root.from('clients').update({ is_active: true }).eq('id', mine.client_id);
await team.from('projects').delete().eq('id', p.id); await b(root).remove([secret, own]);
ok('deleting a project removes what belongs to it', (await root.from('project_activities').select('id').eq('project_id', p.id)).data.length === 0);
console.log(`\n${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
