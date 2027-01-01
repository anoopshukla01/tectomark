// Fictional sample data for development. Refuses to run against a hosted project
// unless ALLOW_SEED=yes, because it creates logins with a known password.
import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!/127\.0\.0\.1|localhost/.test(url) && process.env.ALLOW_SEED !== 'yes') {
  console.error('This is not a local database. Set ALLOW_SEED=yes if you really want sample data there.'); process.exit(1);
}
const db = createClient(url, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const PASSWORD = 'tectomark-demo';
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const day = (n) => new Date(Date.now() + n * 864e5 + 5.5 * 36e5).toISOString().slice(0, 10);
const as = async (email) => {
  const c = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  must(await c.auth.signInWithPassword({ email, password: PASSWORD })); return c;
};
if (must(await db.from('profiles').select('id').eq('email', 'admin@demo.test')).length) { console.log('Sample data is already there.'); process.exit(0); }

// sample data must never message anyone
must(await db.from('app_settings').update({ published_email: false, published_whatsapp: false, seen_email: false, seen_whatsapp: false }).eq('id', true));
const user = async (email, full_name, patch) => {
  const { user } = must(await db.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true, user_metadata: { full_name } }));
  must(await db.from('profiles').update(patch).eq('id', user.id)); return user.id;
};
const boss = await user('admin@demo.test', 'Demo Admin', { role: 'admin' });
const clients = {};
for (const [key, name] of [['mariner', "The Mariner's Cafe"], ['kafe', 'Dakshineshwaram Kafe'], ['gym', 'Ironline Gym']])
  clients[key] = must(await db.from('clients').insert({ name }).select('id').single()).id;
await user('mariner@demo.test', 'Kabir Sample', { client_id: clients.mariner });
await user('kafe@demo.test', 'Meera Sample', { client_id: clients.kafe });
await user('gym@demo.test', 'Dev Sample', { client_id: clients.gym });

const team = await as('admin@demo.test');
const project = async (p, plan) => {
  const { id } = must(await team.from('projects').insert({ manager_id: boss, ...p }).select('id').single());
  const ids = [];
  for (const [i, [title, due, status, tasks = [], is_review = false]] of plan.entries()) {
    const m = must(await team.from('milestones').insert({ project_id: id, title, due_date: day(due), position: i, is_review }).select('id').single());
    if (tasks.length) must(await team.from('tasks').insert(tasks.map(([t, done], k) => ({ project_id: id, milestone_id: m.id, title: t, done, position: k }))));
    if (status !== 'upcoming') must(await team.from('milestones').update({ status }).eq('id', m.id));
    ids.push(m.id);
  }
  return { id, ms: ids };
};
const mariner = await project({ client_id: clients.mariner, name: "The Mariner's Cafe website", category: 'website', status: 'development', start_date: day(-34), target_date: day(26), description: 'A fast website with the menu, table booking and directions, built to be read on a phone.' }, [
  ['Discovery and planning', -30, 'completed', [['Kick-off call', true], ['Page list agreed', true]]],
  ['Wireframing', -23, 'completed', [['Homepage wireframe', true], ['Menu wireframe', true]]],
  ['UI design', -9, 'completed', [['Homepage design', true], ['Menu and booking design', true]]],
  ['Frontend development', 4, 'in_progress', [['Homepage', true], ['Menu page', true], ['Booking form', false], ['Phone layout', false]], true],
  ['Backend integration', 12, 'upcoming', [['Booking messages', false], ['Menu editor', false]]],
  ['Testing and review', 20, 'upcoming', [['Speed and phone checks', false]], true],
  ['Launch', 26, 'upcoming', [['Move the domain', false]]],
]);
must(await team.from('projects').update({ preview_url: 'https://tectomark.online/cafe' }).eq('id', mariner.id));
const home = must(await team.from('deliverables').insert({ project_id: mariner.id, milestone_id: mariner.ms[2], title: 'Homepage design', kind: 'website' }).select('id').single());
must(await team.from('deliverable_versions').insert({ project_id: mariner.id, deliverable_id: home.id, url: 'https://tectomark.online/', notes: 'First layout.', created_by: boss }));
const v2 = must(await team.from('deliverable_versions').insert({ project_id: mariner.id, deliverable_id: home.id, url: 'https://tectomark.online/cafe', notes: 'Warmer colours and a bigger menu button.', created_by: boss }).select('id').single());
must(await team.from('scheduled_updates').insert({ project_id: mariner.id, title: 'Designs are finished', scheduled_for: day(-8), status: 'published', body: 'The homepage, menu and booking designs are done.\n\nNext we turn them into working pages. You can open the preview any time.' }));
must(await team.from('scheduled_updates').insert({ project_id: mariner.id, milestone_id: mariner.ms[3], title: 'Homepage progress and phone layout review', scheduled_for: day(4) }));
must(await team.from('internal_notes').insert({ project_id: mariner.id, body: 'Team only: confirm who owns the domain before launch week.' }));
const kabir = await as('mariner@demo.test');
const fb = must(await kabir.from('feedback').insert({ project_id: mariner.id, version_id: v2.id, kind: 'revision', body: 'The homepage looks great, but can we change the hero background?' }).select('id').single());
must(await team.from('feedback').update({ status: 'in_progress' }).eq('id', fb.id));
must(await team.from('feedback_comments').insert({ project_id: mariner.id, feedback_id: fb.id, body: 'Yes. We will show you two options in the next version.' }));
must(await kabir.from('messages').insert({ project_id: mariner.id, body: 'Hi, can we add the weekend brunch menu too?' }));
must(await team.from('messages').insert({ project_id: mariner.id, body: 'Of course. Send us the items and prices here and we will add them.' }));

const kafe = await project({ client_id: clients.kafe, name: 'Dakshineshwaram Kafe branding', category: 'branding', status: 'client_review', start_date: day(-20), target_date: day(15), description: 'Logo, menu cards and the first month of social posts.' }, [
  ['Brand research', -14, 'completed'], ['Logo directions', -2, 'completed', [['Three directions', true]]],
  ['Logo review', 2, 'in_progress', [['Collect feedback', false]], true], ['Menu cards', 9, 'upcoming', [['Print layout', false]]], ['Social launch kit', 15, 'upcoming', [['Nine posts', false], ['Two reels', false]]],
]);
const logo = must(await team.from('deliverables').insert({ project_id: kafe.id, milestone_id: kafe.ms[1], title: 'Logo directions', kind: 'figma' }).select('id').single());
must(await team.from('deliverable_versions').insert({ project_id: kafe.id, deliverable_id: logo.id, url: 'https://www.figma.com/design/sample', notes: 'Sample link. Replace it with a real Figma file.', created_by: boss }));
const gym = await project({ client_id: clients.gym, name: 'Ironline Gym Instagram', category: 'social_media', status: 'completed', start_date: day(-70), target_date: day(-10), description: 'Six weeks of reels, posts and local ads.' }, [
  ['Content plan', -60, 'completed'], ['Shoot day', -45, 'completed'], ['Posting and ads', -10, 'completed'],
]);
must(await team.from('scheduled_updates').insert({ project_id: gym.id, title: 'Campaign wrapped up', scheduled_for: day(-10), status: 'published', body: 'Every reel and post is live. Thank you for the shoot days.' }));
must(await db.from('app_settings').update({ published_email: true, published_whatsapp: true, seen_whatsapp: true }).eq('id', true));
console.log(`Sample data ready. Password for every login: ${PASSWORD}\n  admin@demo.test (team)\n  mariner@demo.test, kafe@demo.test, gym@demo.test (clients)`);
