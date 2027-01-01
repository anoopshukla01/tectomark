import Link from 'next/link';
import type { Metadata } from 'next';
import { ProjectForm } from '@/components/admin';
import { Empty, Title } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { db, rows } from '@/lib/supabase';
import type { Client, Profile } from '@/lib/types';
export const metadata: Metadata = { title: 'New project' };
export default async function New({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  await requireAdmin();
  const s = await db(), [clients, team] = await Promise.all([rows<Client[]>(s.from('clients').select('*').order('name')), rows<Profile[]>(s.from('profiles').select('*').eq('role', 'admin').eq('is_active', true))]);
  return <><Title sub="Everyone invited from the client gets access right away.">New project</Title>{clients.length ? <ProjectForm clients={clients} team={team} clientId={(await searchParams).client} /> : <Empty title="Add a client first"><Link className="link" href="/admin/clients">Go to clients</Link></Empty>}</>;
}
