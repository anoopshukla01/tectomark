'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { readMessages, seenUpdate } from '@/app/actions';

/** Listens for changes and refreshes the page. The library loads only after the page is idle. */
export function Live({ name, tables }: { name: string; tables: { table: string; filter?: string }[] }) {
  const router = useRouter(), spec = JSON.stringify(tables);
  useEffect(() => {
    let stop = () => {}, gone = false, timer: ReturnType<typeof setTimeout>;
    const start = async () => {
      const { createBrowserClient } = await import('@supabase/ssr');
      if (gone) return;
      const s = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
      const { data } = await s.auth.getSession();
      if (gone || !data.session) return;
      await s.realtime.setAuth(data.session.access_token);
      const channel = s.channel(name);
      for (const t of JSON.parse(spec)) channel.on('postgres_changes', { event: 'INSERT', schema: 'public', ...t }, () => { clearTimeout(timer); timer = setTimeout(() => router.refresh(), 250); });
      channel.subscribe();
      stop = () => { s.removeChannel(channel); };
    };
    const wait = setTimeout(start, 600);
    // phones drop the live connection in the background, so catch up when the person comes back
    let away = 0;
    const back = () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 10000) router.refresh(); };
    document.addEventListener('visibilitychange', back);
    return () => { gone = true; document.removeEventListener('visibilitychange', back); clearTimeout(wait); clearTimeout(timer); stop(); };
  }, [name, spec, router]);
  return null;
}
/** Marks the conversation read while it is open, and keeps the newest message in view. */
export function ReadMark({ projectId, last, unread }: { projectId: string; last?: string; unread: number }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); if (unread) readMessages(projectId); }, [projectId, last, unread]);
  return <div ref={end} className="scroll-mb-64" />;
}
/** Tells the team an update was seen, once half of it has really been on screen. */
export function SeenMark({ id }: { id: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); seenUpdate(id); } });
    o.observe(ref.current!); return () => o.disconnect();
  }, [id]);
  return <span ref={ref} className="block h-px" />;
}
