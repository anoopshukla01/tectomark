/* Tecto Mark site: routing, themes, menu, hero stickers, enquiry form.
   Each service page lives in pages/<id>.js and is loaded only when someone heads for it. */
{
const $ = i => document.getElementById(i), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
TM.R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
TM.inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
TM.calm = () => calm.matches || TM.still;
const R = TM.R, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- the eight services and their themes ---------- */
const S = TM.S = [
 { id: 'snooker', n: 'Snooker & gaming', w: 'snooker club', biz: 'Gaming parlour', bg: '#0A6B48', fg: '#fff', a: '#0A5C3E', b: '#FFD23F', c: '#DDF0E6',
   ic: `<g stroke="#07080A" stroke-width="3"><circle cx="32" cy="64" r="17" fill="#e5383b"/><circle cx="68" cy="64" r="17" fill="#FFD23F"/><circle cx="50" cy="34" r="17" fill="#ff8fb4"/></g><g fill="#fff"><circle cx="26" cy="57" r="4"/><circle cx="62" cy="57" r="4"/><circle cx="44" cy="27" r="4"/></g>` },
 { id: 'cafe', n: 'Cafe & restaurant', w: 'cafe', biz: 'Cafe or restaurant', bg: '#FFB8CB', fg: '#8E0F24', a: '#C3142D', b: '#FFC94D', c: '#FFE6EC',
   ic: `<path d="M22 44h48v18a20 20 0 0 1-20 20h-8a20 20 0 0 1-20-20z" fill="#fff" stroke="#8E0F24" stroke-width="4"/><path d="M70 50h6a9 9 0 0 1 0 18h-7" fill="none" stroke="#8E0F24" stroke-width="5"/><path d="M22 52h48" stroke="#C3142D" stroke-width="6"/><path d="M36 36q-6-7 0-14M52 36q-6-7 0-14" fill="none" stroke="#8E0F24" stroke-width="4" stroke-linecap="round"/>` },
 { id: 'turf', n: 'Turf & sports', w: 'turf', biz: 'Turf or sports club', bg: '#FF6B2C', fg: '#180A04', a: '#B93605', b: '#FFD23F', c: '#FFE9DD',
   ic: `<circle cx="50" cy="50" r="30" fill="#fff" stroke="#180A04" stroke-width="4"/><path d="M50 37l12 9-5 14H43l-5-14z" fill="#180A04"/><path d="M50 37V21M62 46l15-5M57 60l9 13M43 60l-9 13M38 46l-15-5" stroke="#180A04" stroke-width="4"/>` },
 { id: 'hotel', n: 'Hotel', w: 'hotel', biz: 'Hotel', bg: '#8FDDE0', fg: '#0E2C48', a: '#12506B', b: '#FF9A7F', c: '#DFF5F5',
   ic: `<path d="M20 66a30 30 0 0 1 60 0z" fill="#FF9A7F" stroke="#0E2C48" stroke-width="4"/><rect x="14" y="66" width="72" height="10" rx="4" fill="#0E2C48"/><rect x="45" y="25" width="10" height="11" rx="3" fill="#0E2C48"/><path d="M32 58a19 19 0 0 1 12-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` },
 { id: 'gym', n: 'Gym', w: 'gym', biz: 'Gym', bg: '#D5D8DB', fg: '#0A0A0A', a: '#0A0A0A', b: '#FF5B4D', c: '#E8EAEC',
   ic: `<path d="M12 50h76" stroke="#0A0A0A" stroke-width="7"/><rect x="24" y="24" width="13" height="52" rx="4" fill="#E10600"/><rect x="63" y="24" width="13" height="52" rx="4" fill="#E10600"/><rect x="15" y="33" width="9" height="34" rx="3" fill="#0A0A0A"/><rect x="76" y="33" width="9" height="34" rx="3" fill="#0A0A0A"/>` },
 { id: 'salon', n: 'Salon & spa', w: 'salon', biz: 'Salon or spa', bg: '#C7B2FF', fg: '#2B0F5E', a: '#5B2BBF', b: '#FF8DBB', c: '#EFE8FF',
   ic: `<path d="M30 20l28 42M70 20L42 62" stroke="#2B0F5E" stroke-width="8" stroke-linecap="round"/><circle cx="35" cy="71" r="10" fill="#FF8DBB" stroke="#2B0F5E" stroke-width="6"/><circle cx="65" cy="71" r="10" fill="#FF8DBB" stroke="#2B0F5E" stroke-width="6"/><circle cx="50" cy="49" r="3" fill="#fff"/>` },
 { id: 'banquet', n: 'Banquet hall', w: 'banquet hall', biz: 'Banquet hall', bg: '#D10F62', fg: '#FFF3D6', a: '#B00D52', b: '#FFB03A', c: '#FFE9F1',
   ic: `<g fill="#FF8A1F">${R(12, i => `<circle cx="${50 + 24 * Math.cos(i * .5236)}" cy="${50 + 24 * Math.sin(i * .5236)}" r="9.500"/>`)}</g><g fill="#FFB03A">${R(8, i => `<circle cx="${50 + 13 * Math.cos(i * .785)}" cy="${50 + 13 * Math.sin(i * .785)}" r="8"/>`)}</g><circle cx="50" cy="50" r="8" fill="#FF8A1F"/>` },
 { id: 'library', n: 'Library', w: 'library', biz: 'Library', bg: '#1D2146', fg: '#F6EED8', a: '#343B82', b: '#FFCF5C', c: '#E8EAF8',
   ic: `<path d="M50 34c-9-7-20-8-32-7v42c12-1 23 0 32 7 9-7 20-8 32-7V27c-12-1-23 0-32 7z" fill="#F6EED8" stroke="#07080A" stroke-width="4"/><path d="M50 34v42" stroke="#07080A" stroke-width="4"/><path d="M27 40q8 0 15 4M27 52q8 0 15 4M58 44q7-4 15-4M58 56q7-4 15-4" fill="none" stroke="#343B82" stroke-width="4"/>` }
];
const PERKS = {"snooker": ["Live timers", "Prepaid hours", "Tournaments"], "cafe": ["QR ordering", "Split bills", "Stock by recipe"], "turf": ["Hourly slots", "Split payments", "Rain plan"], "hotel": ["Room board", "One bill per stay", "Season pricing"], "gym": ["Renewals", "Attendance", "Freeze a plan"], "salon": ["Client history", "Chair calendar", "Reminders"], "banquet": ["Date holds", "Instant quotes", "Function sheet"], "library": ["Seat map", "Monthly fees", "Waiting list"]};
const HOMETITLE = document.title;
const HOME = { bg: '#2451F0', fg: '#fff', a: '#2451F0', b: '#FFC83D', c: '#E6ECFF' };
const by = id => S.find(s => s.id === id);
const icon = s => `<svg viewBox="0 0 100 100" aria-hidden="true">${s.ic}</svg>`;

/* ---------- small circle physics, shared by the hero and the snooker table ---------- */
TM.step = (bs, o) => {               /* o: w,h,g gravity, f friction, e bounce, hold */
  let move = 0;
  for (const b of bs) b.px = b.x, b.py = b.y;
  for (let k = 0; k < 4; k++) {
    for (const b of bs) {
      if (b.off) continue;
      if (b === o.hold) { b.vx = (o.tx - b.x) * .3; b.vy = (o.ty - b.y) * .3 } else b.vy += o.g / 4;
      b.vx *= o.f; b.vy *= o.f; b.x += b.vx / 4; b.y += b.vy / 4;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * o.e } if (b.x > o.w - b.r) { b.x = o.w - b.r; b.vx = -Math.abs(b.vx) * o.e }
      if (b.y > o.h - b.r) { b.y = o.h - b.r; b.vy = Math.abs(b.vy) < 1.2 && o.g ? 0 : -Math.abs(b.vy) * o.e; if (o.g) b.vx *= .985 }
      if (b.y < b.r && !o.g) { b.y = b.r; b.vy = Math.abs(b.vy) * o.e }
    }
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const p = bs[i], q = bs[j]; if (p.off || q.off) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, m = p.r + q.r - d;
      if (m <= 0) continue;
      const nx = dx / d, ny = dy / d, v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      p.x -= nx * m / 2; p.y -= ny * m / 2; q.x += nx * m / 2; q.y += ny * m / 2;
      if (v < 0) { const z = -v * (1 + (v > -1.2 && o.g ? 0 : o.e)) / 2; p.vx -= z * nx; p.vy -= z * ny; q.vx += z * nx; q.vy += z * ny }
    }
  }
  for (const b of bs) move = Math.max(move, Math.hypot(b.x - b.px, b.y - b.py));
  return move;
};

/* ---------- menu ---------- */
$('grid').innerHTML = S.map((s, i) => `<a href="#${s.id}" data-i="${i}" style="background:${s.bg};color:${s.fg}">${icon(s)}<span>${s.n.replace('&', '&amp;')}</span></a>`).join('');
let pvm = null, pvi = -1;
const wipe = (el, host, bg, x, y) => { if (TM.calm()) { host.style.backgroundColor = bg; el.style.background = bg; return } el.style.background = bg; const c = `at ${x}px ${y}px`; el.animate([{ clipPath: `circle(0 ${c})` }, { clipPath: `circle(150% ${c})` }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => { host.style.backgroundColor = bg } };
const player = i => { if (i === pvi) return; pvi = i; const s = S[i], p = $('pv'), h = p.querySelector('h3'); p.href = '#' + s.id; p.style.color = s.fg; wipe($('pw'), p, s.bg, p.clientWidth, p.clientHeight / 2); h.textContent = s.n; h.style.fontFamily = `'w-${s.id}',Gabarito,sans-serif`; if (!TM.calm()) h.animate([{ transform: 'translateX(40px) skewX(-12deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.3,.4,1)' });
  p.querySelector('.pks').innerHTML = PERKS[s.id].map(x => `<span>${x}</span>`).join(''); [...$('grid').children].forEach((a, k) => a.classList.toggle('on', k === i)); if (pvm) { pvm.id = s.id; pvm.hex = s.bg; pvm.pose = TM.pose[s.id][2]; pvm.h = -3; pvm.drawn = 0; TM.kick() } };
for (const t of ['pointerover', 'focusin']) $('grid').addEventListener(t, e => { const a = e.target.closest('a'); if (a) player(+a.dataset.i) });
let icons = 0;
const menu = o => { $('menu').hidden = !o; $('mb').setAttribute('aria-expanded', o); if (!o) return;
  if (!icons++) { [...$('grid').children].forEach((a, i) => TM.mini(a, S[i].id, S[i].bg, TM.pose[S[i].id][2], 0, 1)); pvm = TM.mini($('pv'), S[0].id, S[0].bg, 0, 1) }
  pvi = -1; player(Math.max(0, S.findIndex(s => s.id === view) >= 0 ? S.findIndex(s => s.id === view) : cur)) };
$('mb').addEventListener('click', () => menu($('menu').hidden));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu').hidden) { menu(false); $('mb').focus() } });
document.addEventListener('click', e => { if (!e.target.closest('nav')) menu(false); else if (e.target.closest('#menu a')) menu(false) });

/* ---------- hero ---------- */
const hero = $('top'), pile = $('pile'); let bodies = [], hold = null, raf = 0, calmFrames = 0, heroOn = true, O = { g: .9, f: .9985, e: .38, w: 1, h: 1 }, cur = -1, touched = 0, drag = 0;
pile.innerHTML = S.map((s, i) => `<a href="#${s.id}" draggable="false" data-i="${i}" style="background:${s.bg};color:${s.fg}">${icon(s)}<b>${s.n.replace('&', '&amp;')}</b></a>`).join('');
const els = [...pile.children];
const put = () => bodies.forEach((b, i) => { els[i].style.transform = `translate3d(${b.x - b.r}px,${b.y - b.r}px,0) rotate(${b.a}deg)` });
const loop = () => {
  O.hold = hold; const m = TM.step(bodies, O);
  bodies.forEach(b => { b.a += clamp(b.vx, -14, 14) * .7; b.a += (b.t - b.a) * .05 });
  put(); calmFrames = m < .12 && !hold ? calmFrames + 1 : 0;
  raf = calmFrames < 30 && heroOn && !TM.still ? requestAnimationFrame(loop) : 0;     /* sleeps once everything has settled */
};
let flat = false;                                     /* true only where WebGL is missing: the 2D stickers take over */
const wake = () => { calmFrames = 0; if (flat && !raf && !TM.calm() && heroOn) raf = requestAnimationFrame(loop) };
const lay = drop => {
  const w = hero.clientWidth, r = Math.max(46, Math.min(Math.max(w / 12.5, 61), innerHeight * .108)), per = Math.max(1, Math.floor(w / (2 * r + 4)));
  hero.style.setProperty('--r', r + 'px'); hero.style.setProperty('--room', (Math.ceil(8 / per) * 1.86 + .35) * r + 'px');
  const h = hero.clientHeight; O.w = w; O.h = h;
  bodies = S.map((s, i) => { const row = i / per | 0, n = Math.min(per, 8 - row * per), gap = w / n; const o = bodies[i];
    return { r, t: [-7, 5, -4, 8, -6, 4, -8, 6][i], a: drop ? i * 40 - 140 : 0, vx: drop ? (i % 2 ? 2 : -2) : 0, vy: 0, x: o && !drop ? clamp(o.x, r, w - r) : gap * (i % per + .5), y: TM.calm() ? h - r - row * r * 1.86 : drop ? -r - ((i * 5) % 8) * r * 1.5 : Math.min(o.y, h - r) } });
  if (flat) put(); wake();
};
const word = $('word');
const paint = (i, x, y) => {
  if (i === cur) return; cur = i; const s = S[i] || HOME;
  const w = $('wash'), set = () => { hero.style.backgroundColor = s.bg };
  hero.style.color = s.fg; hero.style.setProperty('--ac', s.b);
  if (TM.calm()) set(); else { w.style.background = s.bg; const c = `at ${x}px ${y}px`; w.animate([{ clipPath: `circle(0 ${c})` }, { clipPath: `circle(150% ${c})` }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).onfinish = () => { if (cur === i) set() } }
  word.textContent = s.w; word.style.fontFamily = `'w-${s.id}',Gabarito,sans-serif`; word.dataset.w = s.id;
  if (!TM.calm()) word.animate([{ transform: 'translateY(.5em) rotate(3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' });
};
const H = TM.H = { hero, S, els, calm: () => TM.calm(), touch: () => { touched = Date.now() }, go: i => { paintFrom(i) }, near: i => { load(S[i].id); screens() } };
const paintFrom = i => { const b = bodies[i], p = H.where ? H.where(i) : [b?.x || 0, b?.y || 0]; paint(i, p[0], p[1]) };
const start3 = () => { if (H.on || !hero.clientWidth) return; H.on = 1; if (G3.ok) TM.home3d(H); else { flat = true; hero.classList.add('is2'); lay(true) } };
pile.addEventListener('pointerdown', e => { if (!flat) return; const a = e.target.closest('a'); if (!a || e.button) return; const i = +a.dataset.i, q = hero.getBoundingClientRect(); touched = Date.now(); hold = bodies[i]; drag = 0; O.sx = e.clientX; O.sy = e.clientY; O.ox = hold.x - (e.clientX - q.left); O.oy = hold.y - (e.clientY - q.top); O.tx = hold.x; O.ty = hold.y; wake(); paintFrom(i) });
addEventListener('pointermove', e => { if (!hold) return; const q = hero.getBoundingClientRect(); O.tx = e.clientX - q.left + O.ox; O.ty = e.clientY - q.top + O.oy; drag = Math.max(drag, Math.hypot(e.clientX - O.sx, e.clientY - O.sy)); wake() });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { hold = null });
pile.addEventListener('click', e => { if (drag > 7) e.preventDefault(); drag = 0 });
for (const t of ['pointerover', 'focusin']) pile.addEventListener(t, e => { const a = e.target.closest('a'); if (a && !hold) { touched = Date.now(); paintFrom(+a.dataset.i); load(S[a.dataset.i].id) } });
new IntersectionObserver(a => { heroOn = a[0].isIntersecting; if (heroOn) wake() }).observe(hero);
setInterval(() => { if (!heroOn || TM.calm() || document.hidden || Date.now() - touched < 6000 || !$('home').offsetParent) return; paintFrom((cur + 1) % 8) }, 2800);
let lastW = 0; new ResizeObserver(() => { if (hero.clientWidth && hero.clientWidth !== lastW) { const first = !lastW; lastW = hero.clientWidth; lay(first) } }).observe(hero);

/* ---------- service pages ---------- */
const loading = {};
const load = id => loading[id] ||= new Promise((ok, no) => {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `fonts/${id}.css`; document.head.append(l);
  const s = document.createElement('script'); s.src = `pages/${id}.js`; s.onload = ok; s.onerror = () => { delete loading[id]; no() }; document.head.append(s);
});
const screens = () => loading.screens ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'screens.js'; s.onload = ok; s.onerror = no; document.head.append(s) });
document.addEventListener('pointerover', e => { const a = e.target.closest?.('a[href^="#"]'), id = a?.hash.slice(1); if (by(id)) { load(id); screens() } });
let stop = null, view = null, first = true;
const theme = s => { root.style.setProperty('--blue', s.a); root.style.setProperty('--sun', s.b); root.style.setProperty('--ice', s.c); root.style.setProperty('--bg', s.bg); root.style.setProperty('--fg', s.fg); document.querySelector('[name=theme-color]').content = s.bg };
const swap = f => document.startViewTransition && !TM.calm() && !first ? document.startViewTransition(f) : f();
const top0 = () => scrollTo({ top: 0, behavior: 'instant' });
const go = async () => {
  const h = location.hash.slice(1), s = by(h);
  if (!s) {
    const show = () => { H.reset?.(); requestAnimationFrame(start3) };
    if (h === 'demo' && view) return $('demo').scrollIntoView();
    const was = view; view = 'home';
    if (was !== 'home') swap(() => { stop?.(); stop = null; $('page').innerHTML = ''; $('page').hidden = true; $('home').hidden = false; theme(HOME); document.title = HOMETITLE; const t = h && $(h); t ? t.scrollIntoView({ behavior: 'instant' }) : was && top0(); onS(); show() });
    else if (h && $(h)) $(h).scrollIntoView();
    first = false; return;
  }
  try { await Promise.all([load(s.id), screens()]) } catch { $('page').hidden = false; $('page').innerHTML = '<p class="in" style="padding-block:120px">This page did not load. Check your connection and open it again from Our services.</p>'; return }
  if (location.hash.slice(1) !== h) return;
  view = h;
  swap(() => {
    stop?.(); const p = TM.pages[h], i = S.indexOf(s), nx = S[(i + 1) % 8];
    theme(s); $('home').hidden = true; const el = $('page'); el.hidden = false; el.className = 'v-' + h;
    el.innerHTML = `<style>${p.css}</style>${p.html}${TM.screen(i, p.screen)}<a class="next" href="#${nx.id}" style="background:${nx.bg};color:${nx.fg}"><span class="in"><span>Next up</span><b style="font-family:'w-${nx.id}',Gabarito">${nx.n.replace('&', '&amp;')}</b>${icon(nx)}</span></a>`;
    stop = p.init(el) || null; TM.mini(el.querySelector('.next .in'), nx.id, nx.bg, TM.pose[nx.id][2]); tilt(el.querySelector('.frame')); document.title = s.n + ' software, Tecto Mark';
    const r = document.querySelector(`[name=biz][value="${s.biz}"]`); if (r) { r.checked = true; upd() }
    if (!first) { top0(); el.focus({ preventScroll: true }) } onS();
  });
  first = false;
};

/* the counter screen leans towards the pointer */
const tilt = f => { if (!f) return; const p = f.parentNode; p.style.perspective = '1400px'; const set = (x, y) => { f.style.transform = `rotateY(${x}deg) rotateX(${y}deg)` }; set(-13, 5); p.addEventListener('pointermove', e => { if (TM.calm()) return; const r = p.getBoundingClientRect(); set(((e.clientX - r.left) / r.width - .5) * 20, (.5 - (e.clientY - r.top) / r.height) * 14) }); p.addEventListener('pointerleave', () => set(-13, 5)) };

/* ---------- receipt and footer shutter follow the scroll ---------- */
const li = [...$('steps').children];
const onS = () => {
  const vh = innerHeight;
  if ($('home').hidden) return;
  let p = 1;
  if (!calm.matches) { const d = $('day').getBoundingClientRect(); if (d.height > vh * 1.8) p = clamp((90 - d.top) / (d.height - vh) * 1.15, 0, 1); else { const r = $('rc').parentNode.getBoundingClientRect(); p = clamp((vh * .95 - r.top) / (r.height * .95), 0, 1) } }
  $('rc').style.setProperty('--p', .2 + .8 * p); li.forEach((e, i) => e.classList.toggle('on', p >= [0, .1, .28, .5, .85][i]));
};
let tk = 0; const ask = () => { if (!tk) tk = requestAnimationFrame(() => { tk = 0; onS() }) };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);

/* ---------- enquiry keyboard ---------- */
const need = ['Counter software', 'Website', 'WhatsApp automation', 'Social media', 'Ads'], short = ['Gaming', 'Cafe', 'Turf', 'Hotel', 'Gym', 'Salon', 'Banquet hall', 'Library'];
$('biz').innerHTML = S.map((b, i) => `<label class="key" style="--k:${b.bg};--t:${b.fg}">${icon(b)}<span>${short[i]}</span><input type="radio" name="biz" id="b${i}" value="${b.biz}" ${i ? '' : 'checked'}></label>`).join('') + `<label class="key"><b class="q" aria-hidden="true">?</b><span>Something else</span><input type="radio" name="biz" id="b8" value="other business"></label>`;
$('need').innerHTML = need.map((n, i) => `<label class="key"><span>${n}</span><input type="checkbox" id="n${i}" value="${n}" ${i ? '' : 'checked'}></label>`).join('');
let bi = -1, km = null, lastMark = {};
new IntersectionObserver((a, o) => { if (a[0].isIntersecting && G3.ok) { o.disconnect(); km = S.map((s, i) => TM.mini($('biz').children[i], s.id, s.bg, TM.pose[s.id][2], 0, 1)); km.forEach((w, i) => { w.sel = i === bi }) } }, { rootMargin: '300px' }).observe($('demo'));
const pickTheme = i => { if (i === bi) return; const was = bi; bi = i; const s = S[i] || HOME, d = $('demo'); root.style.setProperty('--pf', s.fg); root.style.setProperty('--pa', s.b); km?.forEach((w, k) => { w.sel = k === i }); TM.kick?.();
  if (was < 0) { root.style.setProperty('--pk', s.bg); return } const r = d.getBoundingClientRect(), k = $('b' + i).parentNode.getBoundingClientRect(); wipe($('dw'), d, s.bg, k.left - r.left + k.width / 2, k.top - r.top + k.height / 2); root.style.setProperty('--pk', s.bg) };
const upd = () => { const r = document.querySelector('[name=biz]:checked'), b = r.value, n = [...document.querySelectorAll('#need input:checked')].map(e => e.value), a = $('nm').value.trim(), c = $('ct').value.trim(), m = $('msg'), now = {};
  m.textContent = ''; const say = (t, k) => { if (!k) return m.append(t); const e = document.createElement('mark'); e.textContent = t; if (lastMark[k] === t || k === 'a' || k === 'c') e.style.animation = 'none'; now[k] = t; m.append(e) };
  say('Hi Tecto Mark'); if (a) { say(", I'm "); say(a, 'a') } say('.\nI run '); if (b === 'other business') say('another kind of business', 'b'); else { say('a '); say(b.toLowerCase(), 'b') } if (c) { say(' in '); say(c, 'c') } say('.\n'); if (n.length) { say('I need '); n.forEach((x, i) => { if (i) say(i === n.length - 1 ? ' and ' : ', '); say(x === 'Ads' ? 'ads' : x === 'WhatsApp automation' ? x : x.toLowerCase(), 'n' + x) }); say('.\n') } say('Please show me a demo.');
  lastMark = now; $('wago').href = 'https://wa.me/918840046842?text=' + encodeURIComponent(m.textContent); pickTheme(+r.id.slice(1)) };
/* a soft key click, made in code */
let ac = null, snd = true;
const thock = () => { if (!snd) return; try { ac ||= new AudioContext; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), n = ac.createBufferSource(), b = ac.createBuffer(1, 1600, ac.sampleRate), d = b.getChannelData(0), f = ac.createBiquadFilter(), h = ac.createGain(); for (let i = 0; i < 1600; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 1600) ** 6; n.buffer = b; f.type = 'lowpass'; f.frequency.value = 2300; h.gain.value = .13; n.connect(f).connect(h).connect(ac.destination); n.start(t); o.frequency.setValueAtTime(190 + Math.random() * 25, t); o.frequency.exponentialRampToValueAtTime(75, t + .06); g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + .08); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .09) } catch { snd = false } };
$('f').addEventListener('click', e => { if (e.target.matches('input[type=radio],input[type=checkbox],button,#wago') && e.isTrusted) thock() });
$('snd').addEventListener('click', () => { snd = !snd; $('snd').textContent = snd ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', snd) });
$('f').addEventListener('input', upd); $('f').addEventListener('submit', e => e.preventDefault());
const copy = async (txt, el, back) => { try { await navigator.clipboard.writeText(txt); el.textContent = 'Copied' } catch { el.textContent = "Couldn't copy" } setTimeout(() => { el.textContent = back }, 1800) };
$('cp').addEventListener('click', () => copy($('msg').textContent, $('cp'), 'Copy text'));
upd();

/* ---------- footer ---------- */
const ph1 = '<path d="M6.600 2.800l3 .8 1.200 4-2.200 1.700a13 13 0 0 0 6.100 6.100l1.700-2.200 4 1.200.8 3c-.4 2.200-2 3.800-4.300 3.800C9.500 21.200 2.800 14.500 2.800 7.100c0-2.300 1.600-3.900 3.800-4.300z" fill="currentColor"/>', ch1 = '<path d="M12 3c5.200 0 9.300 3.700 9.300 8.300S17.200 19.600 12 19.600c-1.200 0-2.300-.2-3.300-.5L3.800 21l1.400-4.100A7.800 7.800 0 0 1 2.700 11.300C2.700 6.700 6.800 3 12 3z" fill="currentColor"/>', cp1 = '<rect x="8" y="8" width="12" height="13" rx="3" fill="currentColor"/><path d="M15.500 5V5a2 2 0 0 0-2-2H6a2.500 2.500 0 0 0-2.500 2.500V14a2 2 0 0 0 2 2" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', sv = p => `<i><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></i>`;
$('dm').innerHTML = [['88400 46842', '918840046842', 'Hit us up'], ['94578 13408', '919457813408', 'Or this one']].map(n => `<div class="cc1"><div><p>${n[2]}</p><b>${n[0]}</b></div><div class="rb"><a href="tel:+${n[1]}" aria-label="Call ${n[0]}">${sv(ph1)}<span>Call</span></a><a href="https://wa.me/${n[1]}" target="_blank" rel="noopener" aria-label="WhatsApp ${n[0]}">${sv(ch1)}<span>WhatsApp</span></a><button type="button" data-n="+${n[1]}" aria-label="Copy ${n[0]}">${sv(cp1)}<span>Copy</span></button></div></div>`).join('');
$('dm').addEventListener('click', e => { const b = e.target.closest('button'); if (b) copy(b.dataset.n, b.querySelector('span'), 'Copy') });
/* the name at the bottom swells under the pointer, or rolls in a wave when nobody is pointing */
{ const wm = $('wm'); wm.innerHTML = [...'TECTO MARK'].map(c => c === ' ' ? '<span style="width:.24em"></span>' : `<span>${c}</span>`).join(''); const L = [...wm.children].filter(e => e.textContent), v = L.map(() => 0); let on = false, px = -1, id = 0, seenAt = 0;
  const fit = () => { L.forEach(e => { e.style.width = ''; e.style.fontWeight = 900 }); L.forEach(e => { e.dataset.w = e.offsetWidth }); L.forEach(e => { e.style.width = e.dataset.w + 'px'; e.style.fontWeight = 700 }) };
  const run = t => { id = 0; if (!on || TM.calm()) return; const w = wm.clientWidth || 1; if (t - seenAt > 1600) px = -1; L.forEach((e, i) => { const x = (e.offsetLeft - wm.offsetLeft + e.offsetWidth / 2) / w, g = px >= 0 ? Math.exp(-(((x - px) * 5) ** 2)) : .5 + .5 * Math.sin(t / 520 - i * .62); v[i] += (g - v[i]) * .12; e.style.fontWeight = Math.round(480 + v[i] * 420); e.style.transform = `scaleY(${(.62 + v[i] * .4).toFixed(3)})` }); id = requestAnimationFrame(run) };
  TM.wave = () => { if (on && !id) id = requestAnimationFrame(run) }; $('ft').addEventListener('pointermove', e => { const r = wm.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; seenAt = performance.now() });
  document.fonts?.ready.then(fit); addEventListener('resize', fit); new IntersectionObserver(a => { on = a[0].isIntersecting; TM.wave() }).observe(wm) }
$('still').addEventListener('click', () => { TM.still = !TM.still; root.classList.toggle('still', TM.still); $('still').textContent = TM.still ? 'Play motion' : 'Pause motion'; $('still').setAttribute('aria-pressed', TM.still); wake(); TM.wave(); TM.kick() });

paint(0, 0, 0); addEventListener('hashchange', go); go(); onS();
}
