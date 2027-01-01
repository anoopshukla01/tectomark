import { addNote } from '@/app/actions';
import { Remove } from '@/components/admin';
import { Form, Submit } from '@/components/form';
import { requireAdmin } from '@/lib/auth';
import { isId, people } from '@/lib/data';
import { when } from '@/lib/format';
import { db, rows } from '@/lib/supabase';
import { notFound } from 'next/navigation';
export default async function Notes({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params; if (!isId(id)) notFound();
  const [list, names] = await Promise.all([rows<{ id: string; body: string; author_id: string; created_at: string }[]>((await db()).from('internal_notes').select('*').eq('project_id', id).order('created_at', { ascending: false })), people()]);
  return (<div className="max-w-[820px]"><p className="mb-4 text-soft">Only the Tecto Mark team can see these. Clients never can.</p><Form action={addNote} clear className="grid gap-3"><input type="hidden" name="project_id" value={id} /><textarea className="in" name="body" aria-label="Note" required maxLength={8000} /><div><Submit>Add note</Submit></div></Form>
    <ul className="rows mt-8">{list.map((n) => <li key={n.id} className="py-4"><p className="whitespace-pre-line">{n.body}</p><div className="flex items-center justify-between text-[15px] text-soft">{names.get(n.author_id)?.full_name}, {when(n.created_at)}<Remove table="internal_notes" id={n.id} name="this note" /></div></li>)}</ul></div>);
}
