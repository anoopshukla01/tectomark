import type { FileRef } from './types';
export class Invalid extends Error {}

export const str = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? '').trim().slice(0, max);
export function need(f: FormData, k: string, label: string, max?: number) { const v = str(f, k, max); if (!v) throw new Invalid(`${label} is missing.`); return v; }
export const on = (f: FormData, k: string) => f.get(k) === 'on';
export function id(f: FormData, k: string) { const v = str(f, k); if (!/^[0-9a-f-]{36}$/.test(v)) throw new Invalid('Something is missing. Reload the page and try again.'); return v; }
export const optId = (f: FormData, k: string) => (str(f, k) ? id(f, k) : null);
export function oneOf<T extends string>(f: FormData, k: string, list: readonly T[], label: string) { const v = str(f, k) as T; if (!list.includes(v)) throw new Invalid(`Choose a ${label}.`); return v; }
export function day(f: FormData, k: string, label: string) {
  const v = str(f, k); if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) throw new Invalid(`${label} is not a valid date.`);
  return v;
}
export function link(f: FormData, k: string, label: string) {
  const v = str(f, k, 2000); if (!v) return null;
  const full = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try { const u = new URL(full); if (!u.hostname.includes('.') && u.hostname !== 'localhost') throw 0; return u.href; } catch { throw new Invalid(`${label} is not a valid link.`); }
}
export function email(f: FormData) { const v = str(f, 'email', 254).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Invalid('Enter a valid email address.'); return v; }
/** Ten digits are read as an Indian number. */
export function phone(f: FormData) {
  const raw = str(f, 'phone', 30); if (!raw) return null;
  const d = raw.replace(/\D/g, '').replace(/^0+/, ''), v = raw.startsWith('+') ? `+${d}` : d.length === 10 ? `+91${d}` : `+${d}`;
  if (!/^\+[1-9]\d{9,14}$/.test(v)) throw new Invalid('Enter the WhatsApp number with its country code, like +91 98765 43210.');
  return v;
}
export function files(f: FormData, k = 'files'): FileRef[] {
  const list = f.getAll(k).map(String).filter(Boolean).map((v) => { try { return JSON.parse(v); } catch { throw new Invalid('A file did not upload properly. Add it again.'); } });
  if (list.length > 10) throw new Invalid('Attach up to 10 files.');
  return list.map((x) => ({ path: String(x.path), name: String(x.name).slice(0, 200), type: String(x.type).slice(0, 120), size: Number(x.size) || 0 }));
}
