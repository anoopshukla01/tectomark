'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Bell, FolderOpen, House, LogOut, Megaphone, MessageSquare, Settings, Users } from 'lucide-react';
import { signOut } from '@/app/actions';

const ICON = { home: House, projects: FolderOpen, clients: Users, messages: MessageSquare, feedback: Megaphone, activity: Activity, bell: Bell, settings: Settings };
export type NavItem = { href: string; label: string; icon: keyof typeof ICON; count?: number };
const active = (path: string, href: string) => (href === '/' || href === '/admin' ? path === href : path.startsWith(href));

export function TopNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="mx-auto hidden gap-[clamp(14px,2vw,28px)] min-[901px]:flex">
      {items.map((i) => <Link key={i.href} href={i.href} aria-current={active(path, i.href) ? 'page' : undefined} className="tab flex items-center gap-2 !border-b-2 !font-normal">{i.label}{!!i.count && <span className="pill">{i.count}</span>}</Link>)}
    </nav>
  );
}
export function Dock({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] min-[901px]:hidden">
      {items.map((i) => { const I = ICON[i.icon]; const on = active(path, i.href); return (
        <Link key={i.href} href={i.href} aria-current={on ? 'page' : undefined} className={`relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[13px] ${on ? 'font-medium text-hl' : ''}`}>
          <I size={22} strokeWidth={on ? 2.4 : 1.8} aria-hidden />{i.label}{!!i.count && <span className="pill absolute top-1 left-[calc(50%+6px)]">{i.count}</span>}
        </Link>); })}
    </nav>
  );
}
export function Tabs({ base, items }: { base: string; items: { href: string; label: string; count?: number }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Project" className="-mx-(--g) flex gap-6 overflow-x-auto border-b border-line px-(--g) [scrollbar-width:none]">
      {items.map((t) => { const href = base + t.href, on = t.href ? path.startsWith(href) : path === base; return <Link key={t.href} href={href} aria-current={on ? 'page' : undefined} className="tab -mb-px flex items-center gap-2">{t.label}{!!t.count && <span className="pill">{t.count}</span>}</Link>; })}
    </nav>
  );
}
export function HeaderTools({ notices, noticesHref, settingsHref }: { notices: number; noticesHref: string; settingsHref: string }) {
  const flip = () => {
    const r = document.documentElement, dark = r.toggleAttribute('data-dark');
    try { localStorage.setItem('tm-theme', dark ? 'dark' : 'light'); } catch {}
  };
  const cls = 'relative grid size-11 place-items-center hover:text-hl';
  return (
    <div className="ml-auto flex items-center min-[901px]:ml-0">
      <button type="button" className={cls} onClick={flip} aria-label="Switch between light and dark">
        <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.500a7 7 0 0 0 10.700 10.700Z" /></svg>
        <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400" /></svg>
      </button>
      <Link href={noticesHref} className={cls} aria-label={notices ? `Notifications, ${notices} unread` : 'Notifications'}><Bell size={22} strokeWidth={1.8} />{notices > 0 && <span className="pill absolute top-0 right-0">{notices > 99 ? '99+' : notices}</span>}</Link>
      <Link href={settingsHref} className={cls} aria-label="Settings"><Settings size={22} strokeWidth={1.8} /></Link>
      <form action={signOut}><button className={cls} aria-label="Sign out"><LogOut size={21} strokeWidth={1.8} /></button></form>
    </div>
  );
}
