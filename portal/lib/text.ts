import type { Outbound, Settings } from './types';
export function messageText(m: Pick<Outbound, 'event' | 'vars'>, s: Settings, link: string) {
  const v: Record<string, string> = { ...m.vars, link };
  return (m.event === 'update_seen' ? s.seen_text : s.published_text).replace(/\{(name|project|title|link)\}/g, (_, k) => v[k]);
}
export const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
