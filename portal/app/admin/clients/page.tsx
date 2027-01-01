import Link from 'next/link';
import type { Metadata } from 'next';
import { saveClient } from '@/app/actions';
import { Form, Submit } from '@/components/form';
import { Empty, Field, Fold, Title } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { db, rows } from '@/lib/supabase';
import type { Client } from '@/lib/types';
export const metadata: Metadata = { title: 'Clients' };
export default async function Clients() {
  await requireAdmin();
  const list = await rows<(Client & { projects: { id: string; status: string; archived_at: string | null }[]; profiles: { full_name: string; email: string }[] })[]>((await db()).from('clients').select('*, projects(id, status, archived_at), profiles(full_name, email)').order('name'));
  return (<><Title>Clients</Title>
    <div className="mb-8"><Fold label="Add a client" open={!list.length}><Form action={saveClient} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><Field label="Business name"><input className="in" name="name" required maxLength={120} /></Field><Field label="Website (optional)"><input className="in" name="website" inputMode="url" /></Field><Submit>Add client</Submit></Form></Fold></div>
    {!list.length ? <Empty title="No clients yet">Add a business first, then invite the people who should see its projects.</Empty> :
      <ul className="rows">{list.map((c) => { const n = c.projects.filter((p) => p.status !== 'completed' && !p.archived_at).length; return <li key={c.id}><Link href={`/admin/clients/${c.id}`} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-5 hover:bg-tint"><span><span className="block text-[21px] font-medium">{c.name}</span><span className="text-soft">{c.profiles.length ? c.profiles.map((p) => p.full_name || p.email).join(', ') : 'Nobody invited yet'}</span></span><span>{c.is_active ? `${n} active ${n === 1 ? 'project' : 'projects'}` : 'Access is off'}</span></Link></li>; })}</ul>}</>);
}
