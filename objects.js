/* The 3D objects, modelled in code. Each is built the first time it is needed. */
{
const { PI, sin, cos } = Math, cache = {}, arc = (...a) => G3.arc(...a);
const make = {
  snooker: b => { [['#e5232f', -.5, -.48, .26], ['#ffc51f', .5, -.48, .26], ['#1f4bff', 0, -.48, -.58], ['#ff7fb0', 0, .32, 0]].forEach(([c, x, y, z]) => b.c(c, .97).sphere(.5, { p: [x, y, z] }, 48)) },
  cafe: b => { b.c('#ffffff', .9).lathe([[0, -.8], [.55, -.8], [.95, -.66], [1.02, -.6], [.98, -.58], [.5, -.68], [0, -.7]]);
    b.c('#C3142D', .93).lathe([[0, -.66], [.36, -.66], [.42, -.6], [.62, -.3], [.74, .1], [.77, .48], [.74, .52], [.7, .48], [.66, .2], [.6, .12], [0, .12]]);
    b.c('#ffffff', .9).torus(.755, .035, { p: [0, .49, 0], r: [PI / 2, 0, 0] }); b.c('#5a2c12', .75).lathe([[.69, .36], [0, .37]]); b.c('#f3d9b0', .6); b.lathe([[.3, .38], [0, .385]], { p: [.03, 0, .08], s: [1, 1, .8] }, 30); b.torus(.42, .035, { p: [0, .38, 0], r: [PI / 2, 0, .5], s: [1, 1, .3] }, 5);
    b.c('#C3142D', .93).tube(arc(24, t => { const a = -1.25 + t * 2.7; return [.62 + cos(a) * .36, .02 + sin(a) * .36, 0] }), .085) },
  turf: b => b.c('#ffffff', .72, { kind: 1 }).sphere(.95, {}, 64),
  hotel: b => { b.c('#0E2C48', .85).lathe([[0, -.7], [.98, -.7], [1, -.66], [1, -.5], [.9, -.42], [0, -.42]]); b.c('#ffb45c', .93, { metal: .85 }).lathe([[.86, -.42], [.88, -.36], ...arc(18, t => [.84 * cos(t * 1.5), -.34 + .8 * sin(t * 1.5)]), [0, .46]], {}, 60); b.c('#ff7a5c', .9).cyl(.07, .18, { p: [0, .52, 0] }, .02); b.sphere(.15, { p: [0, .66, 0], s: [1, .75, 1] }) },
  gym: b => { b.c('#d9dde2', .85, { metal: 1 }).cyl(.11, 1.5, { r: [0, 0, PI / 2] }); for (const s of [-1, 1]) { b.c('#E10600', .82).lathe([[0, -.13], [.6, -.13], [.72, -.08], [.74, 0], [.72, .08], [.6, .13], [.52, .1], [.3, .1], [.26, .14], [0, .14]], { p: [s * .56, 0, 0], r: [0, 0, PI / 2] }, 56); b.c('#15171b', .7).lathe([[0, -.09], [.46, -.09], [.52, -.04], [.52, .04], [.46, .09], [0, .09]], { p: [s * .8, 0, 0], r: [0, 0, PI / 2] }, 48); b.c('#d9dde2', .85, { metal: 1 }).cyl(.15, .1, { p: [s * .93, 0, 0], r: [0, 0, PI / 2] }) } },
  salon: b => { b.c('#ff5fa2', .93).lathe([[0, -.62], [.3, -.62], [.42, -.5], [.47, -.2], [.42, .16], [.3, .42], [.27, .5], [0, .5]], { p: [-.12, .32, 0], r: [0, 0, -PI / 2] }, 52); b.c('#2B0F5E', .85).lathe([[.26, 0], [.29, .02], [.33, .34], [.31, .38], [.27, .36], [.24, .06]], { p: [.36, .32, 0], r: [0, 0, -PI / 2] }); b.c('#ffffff', .8).torus(.3, .04, { p: [-.72, .32, 0], r: [0, PI / 2, 0] }); b.torus(.17, .035, { p: [-.74, .32, 0], r: [0, PI / 2, 0] });
    b.c('#ff5fa2', .93).tube([[-.2, 0, 0], [-.18, -.3, 0], [-.12, -.62, 0], [-.08, -.74, 0]], .17, {}, 24); b.c('#ffffff', .8).box(.1, .3, .1, .04, { p: [.02, -.22, 0] }); b.c('#2B0F5E', .7).tube(arc(26, t => [-.06 + t * .95, -.88 + sin(t * 6) * .07, sin(t * 4) * .22]), .045) },
  banquet: b => { const pet = (n, R, y, s, c, tilt) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + y * 3; b.c(c, .45).sphere(1, { p: [cos(a) * R, y, sin(a) * R], r: [0, -a, tilt], s: [s, s * .34, s * .74] }, 12) } };
    pet(15, .68, -.3, .3, '#ff7a00', -.2); pet(15, .72, -.1, .3, '#ff8a10', .12); pet(14, .62, .1, .3, '#ff9a1f', .45); pet(12, .46, .28, .28, '#ffa82e', .75); pet(9, .29, .42, .24, '#ffb63f', 1); pet(5, .12, .5, .2, '#ffc658', 1.25); b.c('#ff8a10', .4).sphere(.6, { s: [1, .6, 1] }); b.c('#1f8a4d', .5).sphere(.3, { p: [0, -.42, 0] }) },
  library: b => { const bk = (y, h, w, c, a) => { const m = { p: [0, y, 0], r: [0, a, 0] }; b.c('#fff4dc', .3).box(w * .94, h * .74, 1.02, .02, m); const X = cos(a), Z = -sin(a); for (const s of [-1, 1]) b.c(c, .75).box(w, h * .13, 1.14, .025, { p: [0, y + s * h * .43, 0], r: [0, a, 0] }); b.box(h * .22, h * .98, 1.14, .05, { p: [-w / 2 * X, y, -w / 2 * Z], r: [0, a, 0] }); b.c('#FFCF5C', .6).box(h * .235, h * 1, .09, .02, { p: [-w / 2 * X + .25 * sin(a), y, -w / 2 * Z + .25 * cos(a)], r: [0, a, 0] }) };
    bk(-.52, .36, 1.62, '#4b57e8', .35); bk(-.17, .33, 1.46, '#e5383b', .12); bk(.13, .28, 1.5, '#18a06c', .5); b.c('#1a1d33', .85).torus(.23, .035, { p: [-.25, .46, .3], r: [-.35, .3, 0] }); b.torus(.23, .035, { p: [.29, .46, .13], r: [-.35, .3, 0] }); b.tube([[-.04, .49, .24], [.02, .53, .22], [.08, .49, .2]], .03) },
  /* the brand: logo tile and growth bars */
  tm: b => { const u = .0318, X = x => (x - 34) * u, Y = y => (33.5 - y) * u, Z = .3; b.c('#35B8FF', .9).box(2.02, 2.02, .42, .2, { p: [0, 0, -.03] }, 6); b.c('#0b0d12', .82).box(1.86, 1.86, .52, .16, {}, 6);
    const bar = (x0, x1, y0, y1) => b.box((x1 - x0) * u, (y1 - y0) * u, .16, .025, { p: [X((x0 + x1) / 2), Y((y0 + y1) / 2), Z] }), slope = (x0, y0, x1, y1, w) => { const dx = X(x1) - X(x0), dy = Y(y1) - Y(y0); b.box(w * u, Math.hypot(dx, dy) + .03, .16, .025, { p: [(X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, Z + .002], r: [0, 0, Math.atan2(dy, dx) - PI / 2] }) };
    b.c('#ffffff', .8); bar(11, 31, 19, 24.6); bar(18.2, 23.8, 19, 48); b.c('#2f8dff', .85); bar(33, 38.6, 19, 48); b.c('#38a9ff', .85); slope(36, 20.5, 44.8, 39, 5.4); b.c('#35D6F7', .85); slope(53.6, 20.5, 44.8, 39, 5.4); bar(51, 56.6, 19, 48) },
  grow: b => { b.c('#ffffff', .85); [.42, .74, 1.1, 1.5].forEach((h, i) => { b.c(['#ffffff', '#ffffff', '#ffffff', '#FFC83D'][i], .85).box(.38, h, .5, .07, { p: [-.75 + i * .5, -.9 + h / 2, 0] }, 4) });
    b.c('#ff6b2c', .85).tube(arc(24, t => [-1 + t * 1.45, -.15 + t * .45 + t * t * .5, .02]), .065); b.lathe([[0, -.16], [.2, -.16], [.2, -.12], [0, .2]], { p: [.5, .88, .02], r: [0, 0, -.75] }, 32) },
  /* small pieces that float beside the hero object */
  heart: b => { b.c('#ff3d6e', .95); for (const s of [-1, 1]) b.sphere(.46, { p: [s * .29, .12, 0], r: [0, 0, s * -.62], s: [1, 1.78, .8] }, 40) },
  coin: b => { const f = { r: [PI / 2, 0, 0] }; b.c('#ffb21f', .92, { metal: .55 }).lathe([[0, -.13], [.84, -.13], [.92, -.07], [.92, .07], [.84, .13], [.74, .13], [.7, .08], [0, .08]], f, 60); b.lathe([[.7, -.09], [.74, -.135], [0, -.135]], f, 60);
    b.c('#fff3cf', .8); const z = .13, t = (P, r = .05) => b.tube(P.map(p => [p[0], p[1], z]), r); t([[-.3, .42], [.32, .42]]); t([[-.3, .2], [.32, .2]]); t([[-.3, .42], [0, .42], [.13, .36], [.18, .22], [.13, .06], [0, -.01], [-.28, -.02]]); t([[-.24, -.02], [.24, -.48]]) },
  bill: b => { b.c('#ffffff', .6).box(1.15, 1.6, .1, .045, {}); const l = (c, w, x, y, h = .085) => b.c(c, .6).box(w, h, .05, .02, { p: [x, y, .055] }); l('#0b1340', .62, 0, .56, .13); l('#b9c6e4', .5, -.2, .26); l('#b9c6e4', .22, .36, .26); l('#b9c6e4', .4, -.25, .06); l('#b9c6e4', .22, .36, .06); l('#FFC83D', .92, 0, -.42, .3) },
  /* marketing */
  site: b => { b.c('#23262f', .8).box(1.9, 1.24, .1, .05, { p: [0, .2, 0], r: [-.12, 0, 0] }); b.c('#ffffff', .8).box(1.76, 1.1, .02, .01, { p: [0, .2, .055], r: [-.12, 0, 0] }); b.c('#2451F0', .7).box(1.76, .42, .03, .01, { p: [0, .53, .02], r: [-.12, 0, 0] }); const t = (c, w, h, x, y) => b.c(c, .7).box(w, h, .05, .02, { p: [x, y, .075 - (y - .2) * .12], r: [-.12, 0, 0] }); t('#ffffff', .8, .08, -.36, .6); t('#ffffff', .5, .07, -.51, .47); t('#FFC83D', .5, .38, -.53, .02); t('#35D6F7', .5, .38, 0, .02); t('#ff7fb0', .5, .38, .53, .02); b.c('#cfd4de', .85, { metal: .7 }).box(2, .09, 1.15, .04, { p: [0, -.5, .55] }); b.c('#23262f', .5).box(1.7, .02, .55, .01, { p: [0, -.45, .42] }) },
  chat: b => { const bub = (c, x, y, z, s) => { b.c(c, .92).box(1.35 * s, .8 * s, .34 * s, .16 * s, { p: [x, y, z] }, 6); b.sphere(.17 * s, { p: [x - .45 * s, y - .4 * s, z], r: [0, 0, .5], s: [.8, 1.5, .8] }) }; bub('#1fc466', -.16, .3, 0, 1.05); bub('#ffffff', .36, -.42, .36, .8); for (let i = 0; i < 3; i++) { b.c('#ffffff', .8).sphere(.095, { p: [-.52 + i * .34, .32, .19] }); b.c('#0f6b52', .8).sphere(.07, { p: [.1 + i * .25, -.4, .5] }) } },
  reel: b => { b.c('#15171b', .9).box(1.02, 1.84, .16, .08, { r: [0, 0, 0] }, 5); b.c('#7a4bff', .8).box(.9, 1.68, .02, .008, { p: [0, 0, .085] }); b.c('#ff5fa2', .8).box(.9, .7, .03, .008, { p: [0, -.49, .083] }); b.c('#ffffff', .85).lathe([[0, -.05], [.3, -.05], [.3, .05], [0, .05]], { p: [0, .1, .16], r: [PI / 2, 0, 0] }, 3); const h = (x, y, z, s) => { b.c('#ff2e55', .95); b.sphere(.17 * s, { p: [x - .11 * s, y + .06 * s, z], r: [0, 0, .75], s: [1, 1.45, .8] }); b.sphere(.17 * s, { p: [x + .11 * s, y + .06 * s, z], r: [0, 0, -.75], s: [1, 1.45, .8] }) }; h(.62, .55, .32, 1.3); h(-.6, -.1, .34, .85); h(.55, -.35, .4, .7) },
  ads: b => { const r = [0, 0, -PI / 2 + .28]; b.c('#ff5b1f', .6).lathe([[.2, -.5], [.24, -.48], [.34, 0], [.62, .5], [.8, .66], [.84, .66], [.82, .6], [.58, .42], [.28, -.05]], { r }, 56); b.c('#ffffff', .85).torus(.81, .055, { p: [.62, .18, 0], r: [0, PI / 2, .28] }); b.c('#ffffff', .88).lathe([[0, -.86], [.2, -.86], [.27, -.8], [.27, -.5], [0, -.5]], { r }, 40); b.c('#07080A', .7).tube([[-.42, -.2, 0], [-.36, -.55, 0], [-.3, -.74, 0]], .11); b.c('#FFC83D', .9).sphere(.16, { p: [.52, .15, 0] }) }
};
TM.obj = id => cache[id] ||= G3.mesh(make[id]);
/* resting height, collision radius and pose */
TM.pose = { snooker: [.98, 1, 0], cafe: [.8, .98, -.45], turf: [.95, .95, 0], hotel: [.7, .95, 0], gym: [.74, .98, .5], salon: [.9, .98, .25], banquet: [.62, .98, 0], library: [.7, .98, .1], tm: [1.01, 1, -.42], ads: [.88, 1, -.35], grow: [.9, 1, -.3] };

/* a small person: the clothes take the tint colour */
const skins = ['#8d5430', '#c98b5f', '#6b3d22'];
TM.person = (k = 0, seated = 0, phones = 0) => cache['p' + k + seated + phones] ||= G3.mesh(b => {
  b.c('#ffffff', .45, { tint: 1 }).lathe(seated ? [[0, 0], [.24, 0], [.3, .1], [.29, .4], [.2, .62], [.09, .7], [0, .7]] : [[0, .34], [.2, .34], [.26, .42], [.28, .75], [.2, 1], [.09, 1.08], [0, 1.08]], { s: [1, 1, .72] }, 26);
  const y = seated ? .92 : 1.3; if (!seated) for (const s of [-1, 1]) b.c('#171923', .4).tube([[s * .11, .4, 0], [s * .11, .06, 0], [s * .11, .05, .06]], .085, {}, 10);
  for (const s of [-1, 1]) { b.c('#ffffff', .45, { tint: 1 }).tube(seated ? [[s * .25, .5, 0], [s * .33, .28, .14], [s * .2, .2, .36]] : [[s * .24, .92, 0], [s * .33, .68, .03], [s * .32, .5, .08]], .07, {}, 10); b.c(skins[k % 3], .4).sphere(.075, { p: seated ? [s * .18, .2, .42] : [s * .32, .44, .09] }, 12) }
  b.c(skins[k % 3], .45).sphere(.215, { p: [0, y, 0], s: [1, 1.08, 1] }, 24); b.c('#120c10', .6).sphere(.232, { p: [0, y + .045, -.035], s: [1, 1, .98] }, 24); if (k % 2) b.sphere(.1, { p: [0, y + .22, -.12] }, 14);
  if (phones) { b.c('#ffffff', .8).torus(.25, .03, { p: [0, y + .02, 0] }, PI, 20, 8); for (const s of [-1, 1]) b.sphere(.085, { p: [s * .235, y, 0], s: [.6, 1, 1] }, 14) }
});
/* flat drawings for devices without 3D */
{ const v = (b, x = '') => `<svg class="mini" viewBox="0 0 100 100" aria-hidden="true">${b}</svg>`; TM.flat = {
  tm: v('<rect x="6" y="6" width="88" height="88" rx="19" fill="#35B8FF"/><rect x="10" y="10" width="80" height="80" rx="15" fill="#0b0d12"/><path d="M19 32h30v8.300H38.300V72H29.800V40.300H19z" fill="#fff"/><path d="M51 72V32h9l7.500 19L75 32h9v40h-8V49.500L70 65h-5l-6-15.500V72z" fill="#35D6F7"/>'),
  ads: v('<path d="M20 42h16l42-24v64L36 60H20a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="#ff5b1f"/><path d="M36 42v18H20a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="#fff"/><path d="M29 62h11l4 22H33z" fill="#0A1030"/><rect x="75" y="14" width="7" height="72" rx="3.500" fill="#fff"/>'),
  grow: v('<g fill="#fff"><rect x="12" y="66" width="15" height="22" rx="3"/><rect x="32" y="54" width="15" height="34" rx="3"/><rect x="52" y="41" width="15" height="47" rx="3"/></g><rect x="72" y="28" width="15" height="60" rx="3" fill="#FFC83D"/><path d="M10 52Q40 48 62 20" fill="none" stroke="#ff6b2c" stroke-width="6" stroke-linecap="round"/><path d="M68 10l1 17-14-9z" fill="#ff6b2c"/>'),
  chat: v('<rect x="8" y="16" width="60" height="38" rx="11" fill="#1fc466"/><path d="M18 50v16l16-13z" fill="#1fc466"/><g fill="#fff"><circle cx="25" cy="35" r="4.500"/><circle cx="38" cy="35" r="4.500"/><circle cx="51" cy="35" r="4.500"/><rect x="42" y="50" width="50" height="32" rx="10"/><path d="M50 78v14l14-11z"/></g><g fill="#0f6b52"><circle cx="56" cy="66" r="3.500"/><circle cx="67" cy="66" r="3.500"/><circle cx="78" cy="66" r="3.500"/></g>') } }
TM.srOnly = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';

/* small live 3D pictures: one hidden renderer paints them all */
let RS = {}, want = [], ro;      /* two hidden renderers: one for small pictures, one for the big menu preview */
const maker = big => { let R3 = RS[big]; if (!R3) { const px = big ? 340 : 130; const g = document.createElement('canvas'); g.setAttribute('aria-hidden', 'true'); g.style.cssText = `position:fixed;left:-999px;top:0;width:${px}px;height:${px}px;pointer-events:none`; document.body.append(g); let cur; R3 = RS[big] = { g, set: x => { cur = x }, v: G3.view(g, { manual: 1, fov: 24, eye: [0, .9, 6.1], at: [0, -.02, 0], span: 2.6, floorY: -.86, shadow: .45, fade: 1.75, sun: [-.18, 1, .4], frame: (dt, t, v) => { const m = G3.mood(cur.hex); v.sky = m.sky; v.ground = m.ground; v.draw(TM.obj(cur.id), [0, Math.sin(cur.t * 1.6) * .05, 0], [.06, cur.pose + Math.sin(cur.t * .9) * .5 + cur.h, 0], .98 + cur.b) } }) }; } return R3 };
/* after a lost graphics context: new renderers, and every picture is painted again */
TM.miniReset = () => { for (const k in RS) { RS[k].v.destroy(); RS[k].g.remove() } RS = {}; want = want.filter(w => w.c.isConnected); want.forEach(w => { w.R = maker(w.big); w.drawn = 0 }); kick() };
TM.mini = (el, id, hex, pose = 0, big = 0, idle = 0) => {
  if (!G3.ok) { if (!el.querySelector('svg') && TM.flat[id]) el.insertAdjacentHTML('beforeend', TM.flat[id]); return } const c = document.createElement('canvas'); c.className = 'mini'; const old = el.querySelector('svg'); old ? old.replaceWith(c) : el.append(c);
  const R3 = maker(big);
  ro ||= new IntersectionObserver(a => a.forEach(e => { const w = want.find(x => x.c === e.target); if (w) { w.on = e.isIntersecting; kick() } }));
  const w = { c, x: c.getContext('2d'), id, hex, pose, t: want.length * 1.3, h: 0, b: 0, on: false, drawn: 0, R: R3, idle, big }; want = want.filter(x => x.c.isConnected || !x.drawn); want.push(w); ro.observe(c);
  const host = el.closest('a') || el; host.addEventListener('pointerenter', () => { w.hot = 1; kick() }); host.addEventListener('pointerleave', () => { w.hot = 0 }); return w;
};
let raf = 0, last = 0;
const kick = TM.kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } };
const few = matchMedia('(pointer:coarse)').matches; let odd = 0;
const loop = now => { raf = 0; if (few && (odd ^= 1)) { raf = requestAnimationFrame(loop); return } const dt = Math.min(.05, (now - last) / 1000); last = now; let any = 0;
  for (const w of want) { if (!w.on || w.hide || !w.c.clientWidth) continue; const calm = TM.calm(); if ((calm || w.idle && !w.sel) && w.drawn && !w.hot && w.b < .004) continue; any = 1; if (!calm) w.t += dt; const k = 1 - Math.exp(-dt * 7); w.h += ((w.hot ? .9 : 0) - w.h) * k; w.b += ((w.hot || w.sel ? .12 : 0) - w.b) * k;
    const R3 = w.R; if (w.c.width !== R3.g.width) w.c.width = w.c.height = R3.g.width; R3.set(w); R3.v.render(0, now); w.x.clearRect(0, 0, w.c.width, w.c.height); w.x.drawImage(R3.g, 0, 0); w.drawn = 1 }
  if (any && !document.hidden) raf = requestAnimationFrame(loop) };
document.addEventListener('visibilitychange', kick);
}
