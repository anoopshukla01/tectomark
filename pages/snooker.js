/* Snooker & gaming: 8-bit games room. You can play the table while the bill counts. */
TM.pages.snooker = {
screen: ['The whole floor on one screen', 'Every table, console and PC shows who is on it, for how long and what they owe. Start, pause or move a game with one tap.'],
css: `
.v-snooker{--head:'Pixelify Sans',Gabarito,monospace}
.v-snooker h1,.v-snooker h2{letter-spacing:0}
.v-snooker .ph{background:#0A6B48}
.sn{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px 40px;align-items:end;margin-bottom:24px}
.tbl{display:block;width:100%;height:auto;touch-action:none;cursor:crosshair}
.hud{background:#07080A;color:#fff;border-radius:0;margin-top:-1px}.hud div b{color:#FFD23F;font-family:Gabarito,sans-serif}.hud div:last-child{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap}
.sn2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;border:4px solid #07080A}
.sn2 article{padding:24px 22px 28px;border:2px solid #07080A;background:#fff}.sn2 i{display:block;width:34px;height:34px;margin-bottom:16px;border-radius:50%;border:3px solid #07080A;background-image:radial-gradient(circle at 32% 32%,#fff 0 4px,transparent 5px)}
.sn2 h3{font-size:25px;margin-bottom:8px}.v-snooker .pf{background:#FFD23F}.v-snooker .pf h2{margin-bottom:32px}
@media(max-width:640px){.hud{grid-auto-flow:row;grid-template-columns:repeat(3,minmax(0,1fr))}.hud div:last-child{grid-column:1/-1}.hud .btn{width:100%}}@media(max-width:860px){.sn,.sn2{grid-template-columns:minmax(0,1fr)}}
/*@@3d*/.v-snooker .g3{height:clamp(270px,43vw,560px);touch-action:pan-y;cursor:crosshair;margin:0 auto}
.v-snooker .ph{padding-bottom:clamp(30px,4vw,56px)}.hud{border-radius:14px}`,
html: `<section class="ph"><div class="in">
 <div class="sn" style="margin-bottom:0"><h1>Take a shot. The bill is already counting.</h1><p class="lead" style="max-width:32ch">Pull back from the white ball and let go.</p></div></div>
 <canvas class="g3" id="cv" role="img" aria-label="Playable 3D snooker table"></canvas>
 <div class="in"><div class="out hud"><div><b id="tm">0:47</b>played on table 2</div><div><b id="bi">₹157</b>at ₹200 an hour</div><div><b id="pt">0</b>your break</div><div><button class="btn" id="sh" type="button">Random shot</button></div></div>
 <p class="tip">Demo clock: one second here is one minute at the table.</p></div></section>
<section class="pf"><div class="in"><h2>What you get</h2><div class="sn2">${[
 ['#e5383b', 'Live timers', 'Start, pause or shift a table without losing the time already played.'],
 ['#FFD23F', 'Peak and off-peak rates', 'The right price is picked by hour, day, table or console.'],
 ['#18a06c', 'Play and food together', 'Cold coffee and fries land on the same bill as the frame.'],
 ['#8a5330', 'Prepaid hours', 'Members buy hours in advance and use them as they play.'],
 ['#2451F0', 'Bookings on WhatsApp', 'Players ask for a slot, get the free ones and book it there.'],
 ['#ff8fb4', 'Tournaments', 'Collect entries and fees, then share fixtures with players.']
].map(f => `<article><i style="background-color:${f[0]}"></i><h3>${f[1]}</h3><p>${f[2]}</p></article>`).join('')}</div></div></section>`,
init(el) {
  const q = i => el.querySelector('#' + i), W = 940, H = 380, PI = Math.PI, X = x => (x - 470) / 100, Z = y => (y - 190) / 100;
  const table = G3.mesh(b => {
    b.c('#1aa870', .08, { kind: 2 }).box(9.9, .2, 4.3, .02, { p: [0, -.1, 0] }); b.c('#12885a', .2, { kind: 2 });
    for (const s of [-1, 1]) { for (const t of [-1, 1]) b.box(4.16, .24, .24, .07, { p: [t * 2.4, .1, s * 2.02] }); b.box(.24, .24, 3.36, .07, { p: [s * 4.82, .1, 0] }) }
    b.c('#7a4122', .88, { kind: 7 }); for (const s of [-1, 1]) { b.box(10.9, .5, .52, .13, { p: [0, .02, s * 2.4] }, 5); b.box(.52, .5, 5.2, .13, { p: [s * 5.2, .02, 0] }, 5); for (const t of [-1, 1]) b.c('#5b2f18', .8, { kind: 7 }).cyl(.34, 2.1, { p: [s * 4.6, -1.3, t * 1.9] }, .06, .26); b.c('#7a4122', .88, { kind: 7 }) } b.box(10.4, .7, 4.7, .1, { p: [0, -.5, 0] });
    for (const s of [-1, 1]) for (const x of [-4.68, 0, 4.68]) { const p = [x, .02, s * (x ? 1.88 : 2.02)]; b.c('#020303', 0).cyl(.27, .05, { p }, .01); b.c('#d9a441', .9, { metal: .9 }).torus(.29, .035, { p: [p[0], .27, p[2] + (x ? 0 : s * .06)], r: [PI / 2, 0, 0] }); b.c('#020303', 0).cyl(.27, .3, { p: [p[0], .135, p[2] + (x ? 0 : s * .06)] }, .01) }
    b.c('#ffffff', .1).box(.025, .006, 3.8, .002, { p: [X(200), .003, 0] }); b.torus(.7, .012, { p: [X(200), .003, 0], r: [PI / 2, 0, PI / 2], s: [1, 1, .3] }, PI);
    b.c('#ffffff', .7); for (const s of [-1, 1]) for (const x of [1.2, 2.4, 3.6]) for (const t of [-1, 1]) b.sphere(.035, { p: [t * x, .275, s * 2.4], s: [1, .3, 1] }, 10) });
  const ball = G3.mesh(b => b.c('#ffffff', .98, { tint: 1 }).sphere(.15, {}, 40)), dotm = G3.mesh(b => b.c('#ffffff', .2, { em: .5 }).sphere(.03, { s: [1, .3, 1] }, 10));
  const cue = G3.mesh(b => { const r = { r: [0, 0, PI / 2] }; b.c('#f1cd93', .85, { kind: 0 }).lathe([[.032, .07], [.075, 3.3]], r, 24); b.c('#ffffff', .8).lathe([[.031, .02], [.033, .08]], r, 20); b.c('#3b82f6', .1).lathe([[0, 0], [.03, 0], [.031, .02]], r, 20); b.c('#1c1210', .92).lathe([[.076, 3.3], [.095, 5], [.08, 5.05], [0, 5.05]], r, 24); b.c('#d9a441', .9, { metal: 1 }).lathe([[.078, 3.28], [.08, 3.36]], r, 24) });
  const kinds = [['#ffffff', 0], ['#d9121f', 1], ['#d9121f', 1], ['#d9121f', 1], ['#1744ee', 5], ['#ff6fa6', 6], ['#0c0d10', 7], ['#ffc51f', 2]].map(k => [G3.lin(k[0]), k[1]]);
  let bs, aim = null, pts = 0, min = 47, moving = 0, acc = 0, dir = [1, 0], pull = 0, cueT = 0;
  const rack = () => { bs = kinds.map((k, i) => ({ r: 15, vx: 0, vy: 0, c: k[0], p: k[1], h: 0, ...[{ x: 150, y: 190 }, { x: 660, y: 190 }, { x: 688, y: 173 }, { x: 688, y: 207 }, { x: 470, y: 190 }, { x: 628, y: 190 }, { x: 840, y: 190 }, { x: 200, y: 260 }][i] })); bs.forEach(b => { b.px = b.x; b.py = b.y }) };
  const holes = [[4, 4], [470, -4], [936, 4], [4, 376], [470, 384], [936, 376]]; rack();
  const step = () => { const m = TM.step(bs, { w: W, h: H, g: 0, f: .9965, e: .93 });
    bs.forEach((b, i) => { if (b.off) return; const h = holes.find(h => Math.hypot(b.x - h[0], b.y - h[1]) < 27); if (!h) return; b.vx = b.vy = 0; if (i) { b.off = 1; b.x = b.px = h[0]; b.y = b.py = h[1]; pts += b.p } else { b.x = b.px = 150; b.y = b.py = 190; pts = 0 } q('pt').textContent = pts });
    if (bs.slice(1).every(b => b.off)) rack(); if (m <= .06) { moving = 0; bs.forEach(b => { b.vx = b.vy = 0; b.px = b.x; b.py = b.y }) } };
  const m = G3.mood('#0A6B48'), V = G3.view(q('cv'), { fov: 26, eye: [0, 7, 8], at: [0, -.35, .1], span: 6.6, sway: 2.4, floorY: -2.3, fade: 11, shadow: .6, sun: [-.35, 1, .35], sunColor: [1.15, 1.08, .95], sky: m.sky, ground: m.ground,
    resize: V => G3.fit(V, [0, .78, .72], [0, -.35, .1], 12.2, 5.6),
    frame(dt, t, V) {
      if (moving) { acc += dt; while (acc > 1 / 60 && moving) { acc -= 1 / 60; step() } }
      const k = moving ? Math.min(1, acc * 60) : 1; V.draw(table, [0, 0, 0]);
      bs.forEach(b => { if (b.off) { b.h += dt * 3; if (b.h > 1) return } V.draw(ball, [X(b.px + (b.x - b.px) * k), .15 - b.h * .6, Z(b.py + (b.y - b.py) * k)], [0, 0, 0], 1, { tint: b.c }) });
      cueT += ((moving ? 1 : 0) - cueT) * (1 - Math.exp(-dt * 7)); const w = bs[0], x = X(w.x), z = Z(w.y);
      if (cueT < .97) { const d = .2 + pull + (aim ? 0 : .12 + Math.sin(t * 2) * .05) + cueT * 1.6; V.draw(cue, [x - dir[0] * d, .17 + cueT * 2, z - dir[1] * d], [0, -Math.atan2(dir[1], dir[0]), -.085]) }
      if (!moving) for (let i = 1; i < 13; i++) { const a = x + dir[0] * i * .26, c = z + dir[1] * i * .26; if (Math.abs(a) < 4.6 && Math.abs(c) < 1.8) V.draw(dotm, [a, .02, c], [0, 0, 0], 1 - i * .05, { noShadow: 1 }) }
    } });
  const hit = (vx, vy) => { bs[0].vx = vx; bs[0].vy = vy; moving = 1; acc = 0; pull = 0 };
  const pos = e => { const p = V.plane(V.ray(e.clientX, e.clientY), 1, .15); return p && [p[0] * 100 + 470, p[2] * 100 + 190] };
  const point = e => { const p = pos(e); if (!p) return 0; const dx = bs[0].x - p[0], dy = bs[0].y - p[1], d = Math.hypot(dx, dy) || 1; dir = [dx / d, dy / d]; pull = Math.min(1.7, d * .0065); return d };
  const cv = q('cv');
  /* a finger on the white ball pulls the cue; anywhere else on the table it scrolls the page */
  const onBall = e => { const p = V.project([X(bs[0].x), .15, Z(bs[0].y)]), r = cv.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - p[0], e.clientY - r.top - p[1]) < 54 };
  cv.addEventListener('touchstart', e => { if (!moving && onBall(e.touches[0])) e.preventDefault() }, { passive: false });
  cv.addEventListener('pointerdown', e => { if (moving || e.pointerType === 'touch' && !onBall(e)) return; aim = 1; try { cv.setPointerCapture(e.pointerId) } catch { } point(e) });
  cv.addEventListener('pointermove', e => { if (aim) point(e) });
  cv.addEventListener('pointerup', e => { if (!aim) return; const d = point(e); aim = null; if (d > 14) { const k = Math.min(32, d * .13); hit(dir[0] * k, dir[1] * k) } else pull = 0 }); cv.addEventListener('pointercancel', () => { aim = null; pull = 0 });
  q('sh').addEventListener('click', () => { if (moving) return; const g = bs.slice(1).filter(b => !b.off), b = g[Math.random() * g.length | 0], dx = b.x - bs[0].x, dy = b.y - bs[0].y + (Math.random() * 16 - 8), d = Math.hypot(dx, dy); dir = [dx / d, dy / d]; hit(dx / d * 25, dy / d * 25) });
  const iv = setInterval(() => { if (TM.still || document.hidden) return; min++; q('tm').textContent = (min / 60 | 0) + ':' + String(min % 60).padStart(2, '0'); q('bi').textContent = TM.inr(min * 200 / 60) }, 1000);
  return () => { clearInterval(iv); V.destroy() };
}};
