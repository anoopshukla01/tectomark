// The icon stickers from tectomark.online, plus three drawn to match.
const P = '#FFFDF1', K = '#222B38', U = '#1046A0', Y = '#9EC2EA';
const s = (c: string, w = 7) => ({ fill: 'none', stroke: c, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;
const ART = {
  heart: [U, <path key="a" d="M50 76C24 58 20 46 23 36c4-12 20-13 27-1 7-12 23-11 27 1 3 10-1 22-27 40Z" fill={P} />],
  mega: [P, <g key="a"><path d="M24 43v14h12l28 16V27L36 43Z" fill={K} /><path d="M36 60l5 17" {...s(K, 8)} /><path d="M74 40c5 6 5 14 0 20" {...s(U, 6)} /></g>],
  camera: [K, <g key="a"><path d="M20 36h15l6-9h18l6 9h15v39H20Z" fill={P} stroke={P} strokeWidth="5" strokeLinejoin="round" /><circle cx="50" cy="54" r="14" fill={K} /><circle cx="50" cy="54" r="7" fill={Y} /></g>],
  browser: [P, <g key="a"><rect x="17" y="23" width="66" height="54" rx="6" fill={U} /><rect x="22" y="37" width="56" height="35" rx="2" fill={P} /><circle cx="26" cy="30" r="2.6" fill={P} /><circle cx="34" cy="30" r="2.6" fill={P} /><path d="M48 45l22 9-9 3 7 9-5 4-7-9-6 7Z" fill={K} stroke={P} strokeWidth="2.5" /></g>],
  globe: [U, <g key="a"><circle cx="50" cy="50" r="28" {...s(P, 6)} /><ellipse cx="50" cy="50" rx="12" ry="28" {...s(P, 5)} /><path d="M23 41h54M23 59h54" {...s(P, 5)} /></g>],
  calendar: [K, <g key="a"><rect x="20" y="24" width="60" height="54" rx="6" fill={P} /><path d="M20 38h60" stroke={K} strokeWidth="4" /><path d="M34 18v12M66 18v12" {...s(Y, 7)} /><path d="M33 50h1M50 50h1M67 50h1M33 65h1M50 65h1" {...s(Y, 10)} /><path d="M67 65h1" {...s(U, 10)} /></g>],
  ticks: [U, <g key="a"><path d="M20 25h60v40H46L32 79V65H20Z" fill={P} stroke={P} strokeWidth="5" strokeLinejoin="round" /><path d="M32 46l8 8 15-16M50 53l3 2 15-17" {...s(U, 5.5)} /></g>],
  bell: [P, <g key="a"><path d="M50 20c-15 0-20 11-20 22 0 15-8 19-8 25h56c0-6-8-10-8-25 0-11-5-22-20-22Z" fill={K} /><path d="M42 75c2 7 14 7 16 0Z" fill={K} /><circle cx="68" cy="29" r="11" fill={U} stroke={P} strokeWidth="3" /></g>],
  pen: [Y, <g key="a"><path d="M27 73l5-19 31-31 14 14-31 31Z" fill={P} stroke={K} strokeWidth="5" strokeLinejoin="round" /><path d="M55 31l14 14" {...s(K, 5)} /></g>],
  search: [Y, <g key="a"><circle cx="45" cy="45" r="19" fill={P} stroke={K} strokeWidth="7" /><path d="M60 60l17 17" {...s(K, 10)} /></g>],
  flag: [U, <g key="a"><path d="M32 22v57" {...s(P, 7)} /><path d="M34 26h38l-9 13 9 13H34Z" fill={P} /></g>],
} as const;
export type StickerName = keyof typeof ART;
export function Sticker({ name, size = 44, tilt = 0 }: { name: StickerName; size?: number; tilt?: number }) {
  const [bg, body] = ART[name];
  return (
    <svg viewBox="-4 -4 108 108" width={size} height={size} aria-hidden="true" className="flex-none" style={tilt ? { rotate: `${tilt}deg` } : undefined}>
      <rect x="-4" y="-4" width="108" height="108" rx="27" fill={P} /><rect width="100" height="100" rx="23" fill={bg} />
      {bg === P && <rect x="1" y="1" width="98" height="98" rx="22" fill="none" stroke={K} strokeWidth="2.5" />}{body}
    </svg>
  );
}
export const categorySticker = (c: string) => (({ website: 'browser', web_app: 'globe', ui_ux: 'pen', social_media: 'heart', marketing: 'mega', seo: 'search', branding: 'pen', creative: 'camera' }) as Record<string, StickerName>)[c] ?? 'browser';
export const eventSticker = (t: string) => (({ milestone: 'flag', deliverable: 'browser', approval: 'heart', feedback: 'mega', schedule: 'calendar', review: 'calendar', update: 'ticks', status: 'bell', project: 'globe' }) as Record<string, StickerName>)[t] ?? 'bell';
