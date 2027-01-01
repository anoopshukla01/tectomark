import Link from 'next/link';
import type { ReactNode } from 'react';
import { Dock, HeaderTools, TopNav, type NavItem } from './nav';
import { Live } from './live';

export function Shell({ items, notices, admin, userId, children }: { items: NavItem[]; notices: number; admin?: boolean; userId: string; children: ReactNode }) {
  const root = admin ? '/admin' : '';
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-bg focus:p-3">Skip to content</a>
      <header className="sticky top-0 z-30 flex h-(--h) items-center gap-4 bg-bg px-(--g)">
        <Link href={root || '/'} className="logo" aria-label="Tecto Mark portal home" />
        <TopNav items={items} />
        <HeaderTools notices={notices} noticesHref={admin ? '/admin/activity' : '/notifications'} settingsHref={`${root}/settings`} />
      </header>
      <main id="main" className="shell dock-space pt-4 pb-20">{children}</main>
      <Dock items={items} />
      <Live name={`me-${userId}`} tables={[{ table: 'notifications', filter: `profile_id=eq.${userId}` }, { table: 'messages' }]} />
    </>
  );
}
