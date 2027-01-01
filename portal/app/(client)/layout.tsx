import { Shell } from '@/components/shell';
import { requireClient } from '@/lib/auth';
import { unread, unreadNotices } from '@/lib/data';
export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const p = await requireClient(), [counts, notices] = await Promise.all([unread(), unreadNotices()]);
  return <Shell userId={p.id} notices={notices} items={[{ href: '/', label: 'Home', icon: 'home' }, { href: '/projects', label: 'My projects', icon: 'projects' }, { href: '/messages', label: 'Messages', icon: 'messages', count: [...counts.values()].reduce((a, b) => a + b, 0) }, { href: '/settings', label: 'Settings', icon: 'settings' }]}>{children}</Shell>;
}
