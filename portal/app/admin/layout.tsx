import { Shell } from '@/components/shell';
import { requireAdmin } from '@/lib/auth';
import { unread, unreadNotices } from '@/lib/data';
import { db } from '@/lib/supabase';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const p = await requireAdmin(), [counts, notices, fresh] = await Promise.all([unread(), unreadNotices(), (await db()).from('feedback').select('id', { count: 'exact', head: true }).eq('status', 'submitted')]);
  return <Shell admin userId={p.id} notices={notices} items={[{ href: '/admin', label: 'Overview', icon: 'home' }, { href: '/admin/clients', label: 'Clients', icon: 'clients' }, { href: '/admin/projects', label: 'Projects', icon: 'projects' }, { href: '/admin/feedback', label: 'Feedback', icon: 'feedback', count: fresh.count ?? 0 }, { href: '/admin/messages', label: 'Messages', icon: 'messages', count: [...counts.values()].reduce((a, b) => a + b, 0) }]}>{children}</Shell>;
}
