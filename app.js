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
const HOME = { bg: '#2451F0', fg: '#fff', a: '#2451F0', b: '#FFC83D', c: '#EAF3FF' };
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
  pvi = -1; player(Math.max(0, S.findIndex(s => s.id === view) >= 0 ? S.findIndex(s => s.id === view) : 0)) };
$('mb').addEventListener('click', () => menu($('menu').hidden));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu').hidden) { menu(false); $('mb').focus() } });
document.addEventListener('click', e => { if (!e.target.closest('nav')) menu(false); else if (e.target.closest('#menu a')) menu(false) });

/* ---------- hero: build, promote, grow. It stays pinned while the page scrolls through the three ---------- */
const hero = $('top'), stick = hero.firstElementChild, stage = $('stage'), tabs = $('tabs'), word = $('word'), pinQ = matchMedia('(min-height:600px) and (min-width:861px) and (prefers-reduced-motion:no-preference),(min-height:670px) and (prefers-reduced-motion:no-preference)'); let cur = -1, heroOn = true, picked = false, formed = false;
const short = ['Snooker', 'Cafe', 'Turf', 'Hotel', 'Gym', 'Salon', 'Banquet hall', 'Library'];
const ACT = [['build', 'tm', '#2451F0', '#fff', $('subt').textContent], ['promote', 'ads', '#A9DBFF', '#0B1340', 'Reels, posts and ads put your place in front of the people who live and work nearby.'], ['grow', 'grow', '#0B1340', '#fff', 'WhatsApp replies and reminders bring customers back, and clear reports show you what worked.']].map((a, i) => ({ w: a[0], id: a[1], bg: a[2], fg: a[3], t: a[4], g: ['rgba(255,255,255,.13)', 'rgba(255,255,255,.5)', 'rgba(92,130,255,.26)'][i] }));
const H = TM.H = { stage, S: ACT, turn: 0 };
const paint = i => {
  if (i === cur) return; const up = i < cur ? -1 : 1, one = cur < 0; cur = i; const s = ACT[i];
  stick.style.backgroundColor = s.bg; if (!$('home').hidden) document.querySelector('[name=theme-color]').content = s.bg; stick.style.color = s.fg; stick.style.setProperty('--glow', s.g); word.textContent = s.w; $('subt').textContent = s.t;
  if (!one && !TM.calm()) for (const [e, d] of [[word, '.5em'], [$('subt'), '.8em']]) e.animate([{ transform: `translateY(${up < 0 ? '-' : ''}${d})`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  [...tabs.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i) }); H.show?.(i);
  if (!one && !TM.calm()) $('disc').animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.035)', offset: .55 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.7,.2,1)' });
};
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (pinQ.matches) return scrollTo({ top: hero.offsetTop + (hero.offsetHeight - stick.offsetHeight) * (i ? (i + .45) / 3 : 0), behavior: 'smooth' }); picked = true; tabs.classList.remove('auto'); paint(i) });
const start3 = () => { if (H.on || !hero.clientWidth) return; H.on = 1; if (G3.ok) TM.home3d(H, cur) };
if (!G3.ok) { root.classList.add('flat'); H.show = i => { stage.querySelector('svg')?.remove(); stage.insertAdjacentHTML('beforeend', TM.flat[ACT[i].id]) } }
/* where the hero cannot be pinned (very short screens) it moves on by itself until someone picks one */
const paused = () => pinQ.matches || picked || !heroOn || TM.calm() || document.hidden || $('home').hidden || tabs.matches(':hover,:focus-within');
let turn = performance.now(); setInterval(() => { if (paused()) { turn = performance.now(); tabs.classList.remove('auto'); return } if (!tabs.classList.contains('auto')) { tabs.classList.add('auto'); turn = performance.now() } if (performance.now() - turn >= 5200) { turn = performance.now(); paint((cur + 1) % 3) } }, 100);
new IntersectionObserver(a => { heroOn = a[0].isIntersecting }).observe(hero);

/* ---------- everything that follows the scroll ---------- */
const say = $('say'); say.innerHTML = say.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); const words = [...say.children];
const run = $('run'); run.innerHTML = S.map((s, i) => `<a href="#${s.id}">${icon(s)}${short[i]}</a>`).join('');
const cards = [...document.querySelectorAll('.pile li')]; const PICS = [['tm', '#2451F0'], ['hotel', '#A9DBFF'], ['chat', '#FFC83D'], ['grow', '#0B1340']]; let cardPics = [];
/* the 3D pictures further down are made only when the page gets near them */
const near = (el, f) => new IntersectionObserver((a, o) => { if (a[0].isIntersecting) { o.disconnect(); f() } }, { rootMargin: '500px' }).observe(el);
const rail = run.parentNode; near(rail, () => [...run.children].forEach((a, i) => TM.mini(a, S[i].id, '#FFC83D', TM.pose[S[i].id][2], 0, 1)));
near(cards[0].parentNode, () => { TM.flat.hotel ||= icon(by('hotel')).replace('<svg', '<svg class="mini"'); cardPics = PICS.map((m, i) => TM.mini(cards[i], m[0], m[1], (TM.pose[m[0]]?.[2] ?? 0) * .6, 1)); onS() });
/* the row of businesses follows the page until someone swipes it, then it is theirs */
let mine = false; for (const t of ['pointerdown', 'touchstart', 'focusin']) rail.addEventListener(t, () => { mine = true }, { passive: true }); rail.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) mine = true }, { passive: true });
/* phones hide and show the address bar while scrolling: ignore that, or everything would jump */
let VH = innerHeight, VW = innerWidth; addEventListener('resize', () => { if (innerWidth !== VW || Math.abs(innerHeight - VH) > 160) { VH = innerHeight; VW = innerWidth } });
const calmQ = calm; const seen = (r, vh) => r.bottom > -80 && r.top < vh + 80;
const onS = () => {
  const vh = VH, still = calmQ.matches;
  if (!$('home').hidden) {
    if (pinQ.matches) { const p = clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - stick.offsetHeight), 0, .9999) * 3, i = p | 0; paint(i); H.turn = (p - i - (i ? .5 : 0)) * 1.1; [...tabs.children].forEach((b, k) => { b.firstChild.style.transform = `scaleX(${clamp(p - k, k ? 0 : .06, 1)})` }) }
    else { H.turn = 0; [...tabs.children].forEach(b => { b.firstChild.style.transform = '' }) }
    const a = say.getBoundingClientRect(); if (seen(a, vh)) { const p = still ? 2 : (vh * .82 - a.top) / (a.height + vh * .22); words.forEach((w, i) => w.style.setProperty('--o', clamp(p * (words.length + 3) - i, 0, 1).toFixed(2))) }
    const b = $('who').getBoundingClientRect(); if (!still && !mine && seen(b, vh)) rail.scrollLeft = clamp((vh * .58 - b.top) / (vh * .52 + b.height * .35), 0, 1) * (rail.scrollWidth - rail.clientWidth); else if (b.top > vh * 1.5 || b.bottom < -vh) mine = false;
    const cr = cards.map(c => c.offsetHeight ? c.getBoundingClientRect() : null); if (cr[0] && pinQ.matches && seen({ top: cr[0].top, bottom: cr[3].bottom }, vh)) cards.forEach((c, i) => { let k = 0; for (let n = i + 1; n < 4; n++) k += clamp(1 - (cr[n].top - (92 + n * 14)) / cards[n].offsetHeight, 0, 1); c.style.transform = `scale(${(1 - k * .035).toFixed(4)})`; if (cardPics[i]) { const h = k >= .97; if (cardPics[i].hide && !h) TM.kick(); cardPics[i].hide = h } }); else if (!pinQ.matches) cards.forEach(c => { c.style.transform = '' });
  } else for (const [e, f] of rise) { const q = e.parentNode.getBoundingClientRect(); if (still) e.style.cssText = e.style.cssText.replace(/(translate|scale):[^;]*;?/g, ''); else if (seen(q, vh)) f(e, clamp((vh - q.top) / (vh * .62), 0, 1)) }
  const f = wmB.getBoundingClientRect(); if (seen(f, vh)) [...wmB.children].forEach((e, i) => { const p = still ? 1 : clamp((vh + f.height * .35 - f.top) / (f.height * 1.25 + 44) * 1.6 - i * .06, 0, 1); e.style.translate = `0 ${((1 - p * (2 - p)) * 100).toFixed(1)}%` });
};
const wmB = $('wm'); let rise = [];
let tk = 0; const ask = () => { if (!tk) tk = requestAnimationFrame(() => { tk = 0; onS() }) };
let lastY = 0; addEventListener('scroll', () => { lastY = scrollY; ask() }, { passive: true }); addEventListener('resize', ask); pinQ.addEventListener?.('change', ask);

/* ---------- service pages ---------- */
const loading = {};
const load = id => loading[id] ||= new Promise((ok, no) => {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `fonts/${id}.css`; const css = new Promise(r => { l.onload = l.onerror = r }); document.head.append(l);
  const s = document.createElement('script'); s.src = `pages/${id}.js`; s.onload = () => Promise.race([css.then(() => Promise.all([...document.fonts].filter(f => f.status === 'unloaded' && !/^['"]?w-/.test(f.family)).map(f => f.load()))), new Promise(r => setTimeout(r, 900))]).then(ok, ok); s.onerror = () => { s.remove(); l.remove(); delete loading[id]; no() }; document.head.append(s);
});
const screens = () => loading.screens ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'screens.js'; s.onload = ok; s.onerror = () => { s.remove(); delete loading.screens; no() }; document.head.append(s) });
document.addEventListener('pointerover', e => { const a = e.target.closest?.('a[href^="#"]'), id = a?.hash.slice(1); if (by(id)) { load(id).catch(() => { }); screens().catch(() => { }) } });
let stop = null, view = null, first = true;
const theme = s => { root.style.setProperty('--blue', s.a); root.style.setProperty('--sun', s.b); root.style.setProperty('--ice', s.c); root.style.setProperty('--bg', s.bg); root.style.setProperty('--fg', s.fg); document.querySelector('[name=theme-color]').content = s.bg };
/* a quick second click cancels the first page change: that is fine, so no error for it */
const swap = f => { if (!document.startViewTransition || TM.calm() || first) return f(); const v = document.startViewTransition(f); v.ready.catch(() => { }); v.finished.catch(() => { }) };
/* the back button returns to the place you left; a tapped link starts where it points */
let here = 0; const left = {}; try { history.scrollRestoration = 'manual' } catch { }
const visit = () => { left[here] = lastY; const old = history.state?.tm; here = old || Date.now() + Math.random(); if (!old) try { history.replaceState({ tm: here }, '') } catch { } return !first && old && left[here] >= 0 ? left[here] : -1 };   /* -1: a new visit */
const put = y => scrollTo({ top: y, behavior: 'instant' });
const top0 = () => scrollTo({ top: 0, behavior: 'instant' });
const go = async () => {
  const h = location.hash.slice(1), s = by(h), y = visit();
  if (!s) {
    const show = () => requestAnimationFrame(() => { onS(); start3() });
    if ((h === 'demo' || h === 'ft') && by(view)) return y >= 0 ? put(y) : $(h).scrollIntoView();
    const was = view; view = 'home';
    if (was !== 'home') swap(() => { stop?.(); stop = null; $('page').innerHTML = ''; $('page').hidden = true; $('home').hidden = false; theme(HOME); if (ACT[cur]) document.querySelector('[name=theme-color]').content = ACT[cur].bg; document.title = HOMETITLE; if (!formed) { const c = document.querySelector('[name=biz]:checked'); if (c) c.checked = false; upd() } const t = h && $(h); y >= 0 ? put(y) : t ? t.scrollIntoView({ behavior: 'instant' }) : was && top0(); show() });
    else if (y >= 0) put(y); else if (h && $(h)) $(h).scrollIntoView();
    first = false; return;
  }
  if (h === view) return y >= 0 ? put(y) : top0();
  try { await Promise.all([load(s.id), screens()]) } catch { if (location.hash.slice(1) !== h) return; stop?.(); stop = null; rise = []; view = 'x'; first = false; theme(HOME); $('home').hidden = true; const el = $('page'); el.hidden = false; el.className = ''; el.innerHTML = `<section class="oops"><div class="in"><h1>This page did not load</h1><p>Check your internet connection, then try again.</p><button class="btn" type="button">Try again</button></div></section>`; el.querySelector('button').onclick = go; document.title = s.n + ', Tecto Mark'; return top0() }
  if (location.hash.slice(1) !== h) return;
  view = h;
  swap(() => {
    stop?.(); const p = TM.pages[h], i = S.indexOf(s), nx = S[(i + 1) % 8];
    theme(s); $('home').hidden = true; const el = $('page'); el.hidden = false; el.className = 'v-' + h;
    el.innerHTML = `<style>${p.css}</style>${p.html}${TM.screen(i, p.screen)}<a class="next" href="#${nx.id}" style="background:${nx.bg};color:${nx.fg}"><span class="in"><span>Next up</span><b style="font-family:'w-${nx.id}',Gabarito">${nx.n.replace('&', '&amp;')}</b>${icon(nx)}</span></a>`;
    stop = p.init(el) || null; TM.mini(el.querySelector('.next .in'), nx.id, nx.bg, TM.pose[nx.id][2]); tilt(el.querySelector('.frame')); rise = [[el.querySelector('.ps .frame'), (e, p) => { const q = 1 - p * (2 - p); e.style.translate = `0 ${(q * 110).toFixed(1)}px`; e.style.scale = (1 - q * .16).toFixed(4) }], [el.querySelector('.next .mini,.next svg'), (e, p) => { e.style.translate = `${((1 - Math.min(1, p * 2.4)) * 160).toFixed(1)}px 0` }]].filter(x => x[0]); requestAnimationFrame(onS); document.title = s.n + ' software, Tecto Mark';
    const r = document.querySelector(`[name=biz][value="${s.biz}"]`); if (r && !formed) { r.checked = true; upd() }
    if (!first) { y >= 0 ? put(y) : top0(); el.focus({ preventScroll: true }) }
  });
  first = false;
};

/* phones can take the graphics memory back while you are in another app: rebuild what was lost */
let hurt = new Set, mend = 0; const heal = () => { if (document.hidden || !hurt.size) return; const l = [...hurt]; hurt.clear(); if (l.some(c => stage.contains(c))) H.redo?.(); if (l.some(c => c.parentNode === document.body)) TM.miniReset(); if (by(view) && l.some(c => $('page').contains(c))) { const y = scrollY; view = null; first = true; go().then(() => scrollTo({ top: y, behavior: 'instant' })) } };
document.addEventListener('g3lost', e => { hurt.add(e.detail); clearTimeout(mend); mend = setTimeout(heal, 400) }); document.addEventListener('visibilitychange', () => setTimeout(heal, 300));

/* the counter screen leans towards the pointer */
const tilt = f => { if (!f) return; const p = f.parentNode; p.style.perspective = '1400px'; const set = (x, y) => { f.style.transform = `rotateY(${x}deg) rotateX(${y}deg)` }; set(-13, 5); p.addEventListener('pointermove', e => { if (TM.calm()) return; const r = p.getBoundingClientRect(); set(((e.clientX - r.left) / r.width - .5) * 20, (.5 - (e.clientY - r.top) / r.height) * 14) }); p.addEventListener('pointerleave', () => set(-13, 5)) };

/* ---------- enquiry keyboard ---------- */
const need = ['Counter software', 'Website', 'WhatsApp automation', 'Social media', 'Ads'], keys = ['Gaming', ...short.slice(1)];
$('biz').innerHTML = S.map((b, i) => `<label class="key" style="--k:${b.bg};--t:${b.fg}">${icon(b)}<span>${keys[i]}</span><input type="radio" name="biz" id="b${i}" value="${b.biz}"></label>`).join('') + `<label class="key"><b class="q" aria-hidden="true">?</b><span>Something else</span><input type="radio" name="biz" id="b8" value="other business"></label>`;
$('need').innerHTML = need.map((n, i) => `<label class="key"><span>${n}</span><input type="checkbox" id="n${i}" value="${n}" ${i ? '' : 'checked'}></label>`).join('');
let bi = -2, km = null, lastMark = {};
new IntersectionObserver((a, o) => { if (a[0].isIntersecting && G3.ok) { o.disconnect(); km = S.map((s, i) => TM.mini($('biz').children[i], s.id, s.bg, TM.pose[s.id][2], 0, 1)); km.forEach((w, i) => { w.sel = i === bi }) } }, { rootMargin: '300px' }).observe($('demo'));
const pickTheme = i => { if (i === bi) return; const was = bi; bi = i; const s = S[i] || HOME, d = $('demo'); root.style.setProperty('--pf', s.fg); root.style.setProperty('--pa', s.b); km?.forEach((w, k) => { w.sel = k === i }); TM.kick?.();
  if (was < 0 || !formed) { root.style.setProperty('--pk', s.bg); return } const r = d.getBoundingClientRect(), k = $('b' + i).parentNode.getBoundingClientRect(); wipe($('dw'), d, s.bg, k.left - r.left + k.width / 2, k.top - r.top + k.height / 2); root.style.setProperty('--pk', s.bg) };
const upd = () => { const r = document.querySelector('[name=biz]:checked'), b = r ? r.value : 'local business', n = [...document.querySelectorAll('#need input:checked')].map(e => e.value), a = $('nm').value.trim(), c = $('ct').value.trim(), m = $('msg'), now = {};
  m.textContent = ''; const say = (t, k) => { if (!k) return m.append(t); const e = document.createElement('mark'); e.textContent = t; if (lastMark[k] === t || k === 'a' || k === 'c') e.style.animation = 'none'; now[k] = t; m.append(e) };
  say('Hi Tecto Mark'); if (a) { say(", I'm "); say(a, 'a') } say('.\nI run '); if (b === 'other business') say('another kind of business', 'b'); else { say('a '); say(b.toLowerCase(), 'b') } if (c) { say(' in '); say(c, 'c') } say('.\n'); if (n.length) { say('I need '); n.forEach((x, i) => { if (i) say(i === n.length - 1 ? ' and ' : ', '); say(x === 'Ads' ? 'ads' : x === 'WhatsApp automation' ? x : x.toLowerCase(), 'n' + x) }); say('.\n') } say('Please show me a demo.');
  lastMark = now; $('wago').href = 'https://wa.me/918840046842?text=' + encodeURIComponent(m.textContent); pickTheme(r ? +r.id.slice(1) : -1) };
/* a soft key click, made in code */
let ac = null, snd = true;
const thock = () => { if (!snd) return; try { ac ||= new AudioContext; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), n = ac.createBufferSource(), b = ac.createBuffer(1, 1600, ac.sampleRate), d = b.getChannelData(0), f = ac.createBiquadFilter(), h = ac.createGain(); for (let i = 0; i < 1600; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 1600) ** 6; n.buffer = b; f.type = 'lowpass'; f.frequency.value = 2300; h.gain.value = .13; n.connect(f).connect(h).connect(ac.destination); n.start(t); o.frequency.setValueAtTime(190 + Math.random() * 25, t); o.frequency.exponentialRampToValueAtTime(75, t + .06); g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + .08); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .09) } catch { snd = false } };
$('f').addEventListener('click', e => { if (e.target.matches('input[type=radio],input[type=checkbox],button,#wago') && e.isTrusted) thock() });
$('f').addEventListener('input', () => { formed = true; upd() }); $('f').addEventListener('submit', e => e.preventDefault());
const copy = async (txt, el, back) => { try { await navigator.clipboard.writeText(txt); el.textContent = 'Copied' } catch { el.textContent = "Couldn't copy" } setTimeout(() => { el.textContent = back }, 1800) };
$('cp').addEventListener('click', () => copy($('msg').textContent, $('cp'), 'Copy text'));
upd();

/* ---------- footer ---------- */
const ph1 = '<path d="M6.600 2.800l3 .8 1.200 4-2.200 1.700a13 13 0 0 0 6.100 6.100l1.700-2.200 4 1.200.8 3c-.4 2.200-2 3.800-4.300 3.800C9.500 21.200 2.800 14.500 2.800 7.100c0-2.300 1.600-3.900 3.800-4.300z" fill="currentColor"/>', ch1 = '<path d="M12 3c5.200 0 9.300 3.700 9.300 8.300S17.200 19.600 12 19.600c-1.200 0-2.300-.2-3.300-.5L3.800 21l1.400-4.100A7.800 7.800 0 0 1 2.700 11.300C2.700 6.700 6.800 3 12 3z" fill="currentColor"/>', cp1 = '<rect x="8" y="8" width="12" height="13" rx="3" fill="currentColor"/><path d="M15.500 5V5a2 2 0 0 0-2-2H6a2.500 2.500 0 0 0-2.500 2.500V14a2 2 0 0 0 2 2" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', sv = p => `<i><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></i>`;
$('dm').innerHTML = [['88400 46842', '918840046842'], ['94578 13408', '919457813408']].map(n => `<div class="cc1"><b>${n[0]}</b><div class="rb"><a href="tel:+${n[1]}" aria-label="Call ${n[0]}">${sv(ph1)}<span>Call</span></a><a href="https://wa.me/${n[1]}" target="_blank" rel="noopener" aria-label="WhatsApp ${n[0]}">${sv(ch1)}<span>WhatsApp</span></a><button type="button" data-n="+${n[1]}" aria-label="Copy ${n[0]}">${sv(cp1)}<span>Copy</span></button></div></div>`).join('');
$('dm').addEventListener('click', e => { const b = e.target.closest('button'); if (b) copy(b.dataset.n, b.querySelector('span'), 'Copy') });
/* the name at the bottom swells under the pointer, or rolls in a wave when nobody is pointing */
{ const wm = $('wm'); wm.innerHTML = [...'TECTO MARK'].map(c => c === ' ' ? '<span style="width:.24em"></span>' : `<span>${c}</span>`).join(''); const L = [...wm.children].filter(e => e.textContent), v = L.map(() => 0); let on = false, px = -1, id = 0, seenAt = 0;
  const run = t => { id = 0; if (!on || TM.calm()) return; const w = wm.clientWidth || 1; if (t - seenAt > 1600) px = -1; L.forEach((e, i) => { const x = (e.offsetLeft - wm.offsetLeft + e.offsetWidth / 2) / w, g = px >= 0 ? Math.exp(-(((x - px) * 5) ** 2)) : 0; v[i] += (g - v[i]) * .12; e.style.transform = `translateY(${(-v[i] * 7).toFixed(2)}%)` }); id = px >= 0 || v.some(x => x > .004) ? requestAnimationFrame(run) : 0 };
  TM.wave = () => { if (on && !id) id = requestAnimationFrame(run) }; $('ft').addEventListener('pointermove', e => { const r = wm.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; seenAt = performance.now(); TM.wave() });
  new IntersectionObserver(a => { on = a[0].isIntersecting; TM.wave() }).observe(wm) }
$('still').addEventListener('click', () => { TM.still = !TM.still; root.classList.toggle('still', TM.still); $('still').textContent = TM.still ? 'Play motion' : 'Pause motion'; $('still').setAttribute('aria-pressed', TM.still); TM.wave(); TM.kick() });

onS(); if (cur < 0) paint(0); addEventListener('hashchange', go); go();
}
