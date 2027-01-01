import { archiveProject, deleteProject } from '@/app/actions';
import { ProjectForm } from '@/components/admin';
import { Form, Submit } from '@/components/form';
import { Field, Fold } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { getProject } from '@/lib/data';
import { db, rows } from '@/lib/supabase';
import type { Client, Profile } from '@/lib/types';
export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params, p = await getProject(id), s = await db();
  const [clients, team, all, on] = await Promise.all([rows<Client[]>(s.from('clients').select('*').order('name')), rows<Profile[]>(s.from('profiles').select('*').eq('role', 'admin').eq('is_active', true)), rows<Profile[]>(s.from('profiles').select('*').eq('client_id', p.client_id)), rows<{ profile_id: string }[]>(s.from('project_members').select('profile_id').eq('project_id', id))]);
  return (<><ProjectForm p={p} clients={clients} team={team} members={{ all, on: new Set(on.map((m) => m.profile_id)) }} />
    <section className="mt-12 grid max-w-[820px] gap-5 border-t border-line pt-7"><Form action={archiveProject}><input type="hidden" name="id" value={id} /><input type="hidden" name="archive" value={p.archived_at ? '0' : '1'} /><Submit className="btn line">{p.archived_at ? 'Restore project' : 'Archive project'}</Submit><p className="mt-2 text-soft">Archived projects leave the dashboards. The client can still open them under My projects.</p></Form>
      <Fold quiet label="Delete project"><p className="mb-4">This removes the project with its files, messages and feedback for good.</p><Form action={deleteProject} className="grid gap-4"><input type="hidden" name="id" value={id} /><Field label={`Type "${p.name}" to confirm`}><input className="in" name="confirm" autoComplete="off" required /></Field><div><Submit className="btn !bg-bad !text-bg">Delete project</Submit></div></Form></Fold></section></>);
}
