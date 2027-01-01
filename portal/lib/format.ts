import type { Status } from './types';
const TZ = 'Asia/Kolkata';
const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
const shortFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: TZ });
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: TZ });
const keyFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });

/** Plain dates ("2027-01-05") are read as midday in India so they never slip a day. */
const at = (v: string) => new Date(v.length === 10 ? `${v}T12:00:00+05:30` : v);
export const date = (v: string | null | undefined) => (v ? dateFmt.format(at(v)) : 'Not set');
export const shortDate = (v: string) => shortFmt.format(at(v));
export const time = (v: string) => timeFmt.format(at(v));
export const today = () => keyFmt.format(new Date());
export const daysUntil = (v: string) => Math.round((at(v.length === 10 ? v : keyFmt.format(at(v))).getTime() - at(today()).getTime()) / 864e5);
export function dayLabel(v: string) {
  const n = daysUntil(v);
  return n === 0 ? 'Today' : n === -1 ? 'Yesterday' : n === 1 ? 'Tomorrow' : v.slice(0, 4) === today().slice(0, 4) ? shortDate(v) : date(v);
}
export const when = (v: string) => `${dayLabel(v)}, ${time(v)}`;
export const inDays = (v: string) => { const n = daysUntil(v); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 0 ? `in ${n} days` : n === -1 ? 'yesterday' : `${-n} days ago`; };
export const size = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export const STATUS: Record<Status, { label: string; word: string }> = {
  planning: { label: 'Planning', word: 'PLANNING' },
  designing: { label: 'Designing', word: 'DESIGNING' },
  development: { label: 'In development', word: 'BUILDING' },
  internal_review: { label: 'Internal review', word: 'CHECKING' },
  client_review: { label: 'Ready for client review', word: 'REVIEW' },
  revision: { label: 'Revision', word: 'REVISION' },
  completed: { label: 'Completed', word: 'COMPLETE' },
};
export const CATEGORY: Record<string, string> = {
  website: 'Website design and development', web_app: 'SaaS or web app', ui_ux: 'UI/UX design', social_media: 'Social media management',
  marketing: 'Digital marketing and ads', seo: 'SEO', branding: 'Branding', creative: 'Creative services',
};
export const FEEDBACK: Record<string, string> = { submitted: 'Submitted', under_review: 'Under review', in_progress: 'In progress', resolved: 'Resolved' };
export const MILESTONE: Record<string, string> = { upcoming: 'Upcoming', in_progress: 'In progress', completed: 'Completed' };
export const KIND: Record<string, string> = { website: 'Website preview', figma: 'Figma', image: 'Image', file: 'File' };
export const first = (name: string) => name.trim().split(/\s+/)[0] || 'there';
