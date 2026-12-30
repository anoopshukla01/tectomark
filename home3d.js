/* Home page in 3D: the hero pile you can grab and throw, and the receipt printer. */
TM.home3d = H => {                      /* H: hero element, S services, els labels, paint(i,x,y), touch(), isCalm */
const { hero, S, els } = H, cv = document.createElement('canvas'); cv.id = 'cv0'; cv.setAttribute('aria-hidden', 'true'); hero.append(cv); hero.classList.add('is3');
let B = [], hold = null, W = 10, U = 90, mood = G3.mood(S[0].bg), tgt = mood, hov = -1, moved = 0, sx = 0, sy = 0, aim = [0, 0, 0], grab = [0, 0, 0], drops = 0;
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const lay = V => {
  const w = V.w, h = V.h; U = Math.max(46, Math.min(Math.max(w / 12.5, 61), innerHeight * .108)); const per = Math.max(1, Math.floor(w / (2 * U + 4)));
  hero.style.setProperty('--room', (Math.ceil(8 / per) * 1.86 + .45) * U + 'px');
  const Hw = V.h / U, D = Hw / 2 / Math.tan(15 * Math.PI / 180); W = w / U / 2; V.at = [0, Hw / 2 - .62, 0]; V.eye = [0, Hw / 2 + 1.9, D]; V.span = Math.max(W + 1, 6); V.centre = [0, 2.4, 0];
};
const spawn = calm => { B = S.map((s, i) => { const [hb, r, ry] = TM.pose[s.id], per = Math.max(1, Math.floor(W)), k = i % per; return { i, r, hb, ry, p: [(k + .5) / per * 2 * W - W + (i % 3 - 1) * .1, calm ? hb + (i / per | 0) * 1.9 : 6 + ((i * 5) % 8) * 1.7, ((i * 7) % 5 - 2) * .22], v: [0, 0, 0], a: calm ? 0 : 2 + i, w: calm ? 0 : (i % 2 ? 5 : -5), tz: [-.12, .08, 0, .06, -.1, .1, -.06, .05][i], b: 0, sq: 0 } }) };
const sub = dt => {
  for (const b of B) {
    if (b === hold) { for (let k = 0; k < 3; k++) b.v[k] = (aim[k] - b.p[k]) * 14 } else { b.v[1] -= 26 * dt; if (Math.abs(b.p[2]) > .45) b.v[2] -= b.p[2] * 40 * dt }
    for (let k = 0; k < 3; k++) { b.v[k] *= 1 - .25 * dt; b.p[k] += b.v[k] * dt }
    const m = W - b.r * 1.14; if (b.p[0] < -m) { b.p[0] = -m; b.v[0] = Math.abs(b.v[0]) * .5 } if (b.p[0] > m) { b.p[0] = m; b.v[0] = -Math.abs(b.v[0]) * .5 }
    if (b.p[1] < b.hb) { const v = b.v[1]; b.p[1] = b.hb; if (v < -2.2) { b.v[1] = -v * .36; b.sq = Math.min(.2, -v * .014) } else b.v[1] = 0; const f = Math.exp(-5 * dt); b.v[0] *= f; b.v[2] *= f }
  }
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const p = B[i], q = B[j], d = [q.p[0] - p.p[0], q.p[1] - p.p[1], (q.p[2] - p.p[2]) * .2], l = Math.hypot(...d) || .01, o = p.r + q.r - l; if (o <= 0) continue; const n = d.map(x => x / l), pw = p === hold ? 0 : .5, qw = q === hold ? 0 : .5, s = pw + qw || 1; for (let k = 0; k < 3; k++) { p.p[k] -= n[k] * o * pw / s; q.p[k] += n[k] * o * qw / s } const v = G3.dot(G3.sub(q.v, p.v), n); if (v < 0) { const z = -v * (v < -1.5 ? 1.32 : 1); for (let k = 0; k < 3; k++) { p.v[k] -= z * n[k] * pw / s; q.v[k] += z * n[k] * qw / s } const sp = Math.min(3, -v * .5); p.w += sp * n[0]; q.w -= sp * n[0] } }
};
const V = G3.view(cv, { fov: 30, eye: [0, 5, 17], at: [0, 4, 0], sun: [-.55, 1, .75], fade: 30, shadow: .62, sway: 1.5, resize: V => { const w = W; lay(V); if (Math.abs(w - W) > .3) B.forEach(b => { b.p[0] *= W / w }) },
  frame(dt, t, V) {
    if (!B.length) { lay(V); spawn(H.calm()) }
    const k = 1 - Math.exp(-dt * 5); mood = { sky: mix(mood.sky, tgt.sky, k), ground: mix(mood.ground, tgt.ground, k) }; V.sky = mood.sky; V.ground = mood.ground;
    if (dt) { const n = Math.ceil(dt * 240); for (let i = 0; i < n; i++) sub(dt / n) }
    B.forEach((b, i) => {
      b.w += (-b.v[0] * .9 - b.w) * (1 - Math.exp(-dt * 3)); b.a += b.w * dt; const goal = Math.round((b.a - b.tz) / 6.2832) * 6.2832 + b.tz, sp = Math.hypot(...b.v); b.a += (goal - b.a) * (1 - Math.exp(-dt * (sp < 2 ? 5 : .8))); b.sq *= Math.exp(-dt * 9); b.b += ((hov === i ? 1 : 0) - b.b) * (1 - Math.exp(-dt * 10));
      const s = 1 + b.b * .1; V.draw(TM.obj(S[i].id), [b.p[0], b.p[1] + b.b * .14, b.p[2]], [.12, b.ry + Math.sin(t * .7 + i) * .16 + b.b * .5, b.a], [s * (1 + b.sq * .5), s * (1 - b.sq), s * (1 + b.sq * .5)]);
      const q = V.project([b.p[0], b.p[1] - b.hb * .74, b.p[2] + b.r * .9]), e = els[i]; e.style.transform = `translate3d(${q[0]}px,${q[1]}px,0) translate(-50%,-50%)`;
    });
  } });
const at = i => { const p = V.project(B[i].p); return p };
const pick = (x, y) => { const r = V.ray(x, y); let best = 1e9, h = -1; B.forEach((b, i) => { const d = G3.hitSphere(r, b.p, b.r * .98); if (d > 0 && d < best) { best = d; h = i } }); return h };
const set = i => { tgt = G3.mood(S[i].bg) };
H.where = i => { set(i); return B[i] ? at(i) : [0, 0] };
hero.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button')) return; const i = pick(e.clientX, e.clientY); if (i < 0) return; hold = B[i]; moved = 0; sx = e.clientX; sy = e.clientY; const p = V.plane(V.ray(sx, sy), 2, hold.p[2]); grab = G3.sub(hold.p, p); aim = [...hold.p]; H.touch(); H.go(i); if (e.pointerType === 'mouse') e.preventDefault() });
const mv = e => { if (hold) { moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy)); const p = V.plane(V.ray(e.clientX, e.clientY), 2, hold.p[2]); if (p) aim = [p[0] + grab[0], Math.max(hold.hb, p[1] + grab[1]), hold.p[2] + (.5 - hold.p[2]) * .2] } else if (e.pointerType === 'mouse' && cv.isConnected && hero.contains(e.target)) { const i = e.target.closest?.('a,button') ? -1 : pick(e.clientX, e.clientY); if (i !== hov) { hov = i; hero.style.cursor = i < 0 ? '' : 'grab'; if (i >= 0) { H.touch(); H.go(i); H.near(i) } } } };
const up = e => { if (!hold) return; const b = hold; hold = null; if (e.type === 'pointerup' && moved < 7) { b.v = [0, 7, 9]; setTimeout(() => { location.hash = S[b.i].id }, TM.calm() ? 0 : 170) } else b.v = b.v.map(x => Math.max(-22, Math.min(22, x))) };
addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
hero.style.touchAction = 'pan-y';
els.forEach((e, i) => { e.addEventListener('pointerenter', () => { hov = i }); e.addEventListener('pointerleave', () => { hov = -1 }) });
H.reset = () => { B.forEach(b => { if (b.p[2] > 1) b.p[2] = .3; b.v = [0, 0, 0] }) };
H.set = set;

/* ---------- receipt printer ---------- */
const box = document.getElementById('prn'); if (!box) return;
const pc = document.createElement('canvas'); pc.setAttribute('aria-hidden', 'true'); box.append(pc); box.classList.add('is3');
const tx = document.createElement('canvas'); tx.width = 760; tx.height = 1280; const LEN = 5.1, WID = 3.02, N = 72;
const paintR = () => { const c = tx.getContext('2d'), F = (w, s, f = 'Instrument Sans') => { c.font = `${w} ${s}px '${f}',sans-serif` }; c.fillStyle = '#fff'; c.fillRect(0, 0, 760, 1280); c.fillStyle = '#07080A'; let y = 130; F(800, 74, 'Gabarito'); c.textAlign = 'center'; c.fillText('Corner Pocket', 380, y); F(500, 34); c.fillText('Sample bill', 380, y += 52); y += 26;
  const rule = () => { c.strokeStyle = '#8b92a5'; c.lineWidth = 4; c.setLineDash([14, 11]); c.beginPath(); c.moveTo(50, y); c.lineTo(710, y); c.stroke(); y += 8 };
  for (const g of document.querySelectorAll('#rc dl')) { rule(); const big = g.classList.contains('tot'); for (const d of g.children) { y += big ? 74 : 58; F(big ? 800 : 500, big ? 66 : 36, big ? 'Gabarito' : undefined); c.textAlign = 'left'; c.fillText(d.children[0].textContent, 50, y); F(big ? 800 : 700, big ? 66 : 36, big ? 'Gabarito' : undefined); c.textAlign = 'right'; c.fillText(d.children[1].textContent, 710, y) } y += 32 } rule(); tx.ver = (tx.ver || 0) + 1 };
paintR(); document.fonts?.ready.then(paintR);
const paper = { v: new Float32Array((N + 1) * 2 * 14), i: new Uint32Array(G3.arc(N - 1, i => { const k = Math.round(i * (N - 1)) * 2; return [k, k + 2, k + 1, k + 1, k + 2, k + 3] }).flat()), n: N * 6, ver: 0 };
const curl = L => { let y = 0, z = 0; const ds = L / N; for (let k = 0; k <= N; k++) { const s = k * ds, th = .05 + Math.pow(s / LEN, 2.2) * .95; if (k) { y += Math.cos(th) * ds; z += Math.sin(th) * ds } const nz = Math.cos(th), ny = -Math.sin(th); for (let j = 0; j < 2; j++) paper.v.set([(j - .5) * WID, y, z, 0, ny, nz, j, Math.min(.999, (L - s) / LEN), 0, .25, 0, 0, 6, 0], (k * 2 + j) * 14) } paper.ver++ };
const body = G3.mesh(b => { b.c('#14161c', .88).box(4.3, 1.5, 2.6, .3, { p: [0, .75, 0] }, 6); b.c('#2451F0', .9).box(4.32, .2, 2.62, .09, { p: [0, .34, 0] }); b.c('#050608', .3).box(3.3, .06, .34, .02, { p: [0, 1.5, .18] }); b.c('#c9ced8', .85, { metal: 1 }).box(3.4, .09, .07, .03, { p: [0, 1.53, .39] }); b.c('#3be08a', .8, { em: 1.2 }).sphere(.075, { p: [1.72, 1.02, 1.29] }); b.c('#FFC83D', .92).cyl(.17, .12, { p: [1.3, 1.02, 1.3], r: [Math.PI / 2, 0, 0] }); b.c('#ffffff', .8).box(.9, .16, .02, .008, { p: [-1.45, .98, 1.3] }) });
let P = .2; const pm = G3.mood('#FFC83D');
G3.view(pc, { fov: 26, eye: [-2.4, 4.6, 15.6], at: [0, 3.05, 0], span: 7, centre: [0, 2.6, 0], sway: 2.2, shadow: .55, fade: 5.2, sky: pm.sky, ground: pm.ground, sun: [-.25, 1, .55], frame(dt, t, v) { const want = +(document.getElementById('rc').style.getPropertyValue('--p') || .2); P += (want - P) * (1 - Math.exp(-dt * 9)); const busy = Math.abs(want - P) > .003; curl(Math.max(.4, P * LEN)); const j = busy ? Math.sin(t * 90) * .008 : 0; v.draw(body, [j, 0, 0], [0, 0, 0]); v.draw(paper, [j, 1.5, .16], [0, 0, 0], 1, { tex: tx }) } });

/* ---------- marketing pictures ---------- */
[['site', '#E6ECFF', -.3], ['chat', '#E6ECFF', 0], ['reel', '#E6ECFF', -.2], ['ads', '#E6ECFF', -.2]].forEach((m, i) => TM.mini(document.querySelectorAll('.four>div')[i], ...m));
};
