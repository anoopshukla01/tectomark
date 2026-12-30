/* Turf & sports: match-day poster with a penalty shoot-out. */
TM.pages.turf = {
screen: ['The ground, sold hour by hour', 'Bookings from calls, WhatsApp and your website share one calendar. When an advance is late, the slot opens up again on its own.'],
css: `
.v-turf{--head:Anton,Gabarito,Impact,sans-serif}.v-turf h1,.v-turf h2,.v-turf h3{font-weight:400;letter-spacing:.005em}
.v-turf .ph{padding-bottom:0}.v-turf .ph h1{font-size:clamp(50px,10.500vw,150px);line-height:.98;text-transform:uppercase;max-width:none}
.tf{display:flex;flex-wrap:wrap;gap:18px 40px;justify-content:space-between;align-items:end;margin:20px 0 26px}
.gl{display:block;width:100%;height:auto;cursor:pointer}
.sb{background:#180A04;color:#fff}.sb b{color:#FFD23F;font-size:clamp(26px,3.400vw,44px)}
.kk{display:flex;gap:10px;flex-wrap:wrap;background:#180A04;padding:0 max(20px,3vw) 24px}.kk .in{display:flex;gap:10px;flex-wrap:wrap;width:100%;align-items:center;color:#fff}
#kp,#bal{transition:transform .5s cubic-bezier(.2,.7,.3,1)}
.v-turf .pf{background:#138048;color:#fff;overflow:hidden}.v-turf .pf::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,#138048 0 120px,#178a4f 120px 240px)}.v-turf .pf .in{position:relative}
.v-turf .pf h2{font-size:clamp(36px,5.600vw,72px);text-transform:uppercase}
.js{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 32px;margin-top:40px}.js svg{width:112px;display:block;margin-bottom:12px}.js h3{font-size:28px;margin-bottom:6px}
@media(max-width:760px){.js{grid-template-columns:minmax(0,1fr);gap:26px}.js div{display:grid;grid-template-columns:76px minmax(0,1fr);gap:0 16px}.js svg{width:76px;grid-row:span 2;margin:0}}
/*@@3d*/.v-turf .g3{height:clamp(300px,45vw,680px);cursor:pointer;margin-top:clamp(-44px,-3vw,-12px)}
@media(max-width:760px){.v-turf .g3{margin-top:0}}`,
html: `<section class="ph"><div class="in" style="position:relative;z-index:1;pointer-events:none"><h1>Full squad, full payment</h1><div class="tf" style="margin-bottom:0"><p class="lead">Every player gets a payment link, so the captain stops chasing. Score a penalty and one more teammate pays up.</p></div></div>
 <canvas class="g3" id="cv" role="img" aria-label="3D penalty kick. Tap anywhere in the goal to shoot"></canvas>
 <div class="sb"><div class="in"><div class="out"><div><b id="gs">0 of 5</b>goals scored</div><div><b id="pd">4 of 10</b>players paid</div><div><b id="cl">₹480</b>of ₹1,200 collected</div></div></div></div>
 <div class="kk"><div class="in"><button class="btn" type="button" data-x="-2.1">Left</button><button class="btn" type="button" data-x="0">Middle</button><button class="btn" type="button" data-x="2.1">Right</button><span id="ms" aria-live="polite">Tap the goal or pick a side.</span></div></div></section>
<section class="pf"><div class="in"><h2>The starting six</h2><div class="js">${[
 ['#FFD23F', 'Hourly slots', 'Cricket, football or box nets, each with its own hours and price.'],
 ['#fff', 'Advance to confirm', 'No advance, no slot. It goes back on sale by itself.'],
 ['#FF6B2C', 'Split payments', 'One link per player, and you see who still owes.'],
 ['#8FDDE0', 'Weekly regulars', 'Hold every Thursday at 8 pm for the same team.'],
 ['#ff8fb4', 'Rain plan', 'Shift a washed-out game and message both teams at once.'],
 ['#180A04', 'Academy batches', 'Student attendance, monthly fees and coach timings.']
].map((f, i) => `<div><svg viewBox="0 0 120 104" aria-hidden="true"><path d="M38 6q22 14 44 0l32 20-13 25-14-7v56H33V44l-14 7L6 26z" fill="${f[0]}" stroke="#180A04" stroke-width="4" stroke-linejoin="round"/><path d="M38 6q22 14 44 0" fill="none" stroke="#180A04" stroke-width="8"/><path d="M33 62h54M33 74h54" stroke="${i === 5 ? '#fff' : '#180A04'}" stroke-width="5"/></svg><h3>${f[1]}</h3><p>${f[2]}</p></div>`).join('')}</div></div></section>`,
init(el) {
  const q = i => el.querySelector('#' + i), PI = Math.PI, rnd = (i, n) => (Math.sin(i * 127.1 + n * 311.7) * 43758.5 % 1 + 1) % 1;
  const pitch = G3.mesh(b => { b.c('#1fa055', .12, { kind: 4 }).quad(70, 34, { p: [0, 0, 6], r: [-PI / 2, 0, 0] }); b.c('#ffffff', .1); const L = (w, d, x, z) => b.box(w, .012, d, .004, { p: [x, .008, z] }, 1); L(60, .11, 0, 0); L(.11, 3.2, -5.2, 1.6); L(.11, 3.2, 5.2, 1.6); L(10.5, .11, 0, 3.2); b.cyl(.13, .014, { p: [0, .008, 7] }, .004) });
  const goal = G3.mesh(b => { b.c('#ffffff', .9).tube([[-3.05, 0, 0], [-3.05, 2.7, 0], [-3.04, 2.77, 0], [-3, 2.8, 0], [3, 2.8, 0], [3.04, 2.77, 0], [3.05, 2.7, 0], [3.05, 0, 0]], .085); b.c('#c9ced8', .8); for (const s of [-3.05, 3.05]) b.tube([[s, 2.75, 0], [s, 2.6, -1], [s, 0, -1.9]], .035); b.tube([[-3.05, .02, -1.9], [3.05, .02, -1.9]], .035) });
  const net = G3.mesh(b => { b.c('#ffffff', .1, { kind: 3 }); b.quad(6.1, 2.75, { p: [0, 1.32, -1.48], r: [.31, 0, 0] }); b.quad(6.1, 1.02, { p: [0, 2.68, -.5], r: [PI / 2 - .15, 0, 0] }); for (const s of [-1, 1]) b.quad(1.7, 2.6, { p: [s * 3.05, 1.3, -.8], r: [0, PI / 2, 0] }) });
  const crowd = h => G3.mesh(b => { const C = ['#ffffff', '#FFD23F', '#2451F0', '#FF6B2C', '#180A04', '#8FDDE0', '#e5232f']; for (let r = 0; r < 6; r++) for (let i = 0; i < 44; i++) { if ((i * 3 + r) % 3 !== h) continue; const x = (i - 21.5) * .74 + rnd(i, r) * .3, y = 1.15 + r * .62, z = -6.4 - r * 1.05; b.c(C[(rnd(i, r + 9) * 7) | 0], .35).lathe([[0, 0], [.24, 0], [.27, .3], [.12, .56], [0, .58]], { p: [x, y, z] }, 9); b.c(['#8d5430', '#c98b5f', '#6b3d22'][(i + r) % 3], .35).sphere(.17, { p: [x, y + .72, z] }, 9); b.c('#120c10', .3).sphere(.18, { p: [x, y + .77, z - .04] }, 8) } });
  const cr = [0, 1, 2].map(crowd), stand = G3.mesh(b => { for (let r = 0; r < 6; r++) b.c(r % 2 ? '#c9400f' : '#a8330a', .3).box(36, .62, 1.1, .04, { p: [0, .85 + r * .62, -6.5 - r * 1.05] }, 1); b.c('#7d2405', .3).box(36, 1, .3, .04, { p: [0, .45, -5.7] }, 1);
    for (const s of [-1, 1]) { b.c('#180A04', .6).cyl(.14, 6, { p: [s * 7.6, 3, -5] }, .02); b.box(3.2, 1.7, .3, .1, { p: [s * 7.6, 6.1, -4.9], r: [.25, -s * .3, 0] }); b.c('#fff3c4', .5, { em: 1.6 }); for (let i = 0; i < 8; i++) b.sphere(.3, { p: [s * 7.6 + (i % 4 - 1.5) * .72 * Math.cos(.3), 6.45 - (i / 4 | 0) * .75, -4.72 + s * (i % 4 - 1.5) * .72 * Math.sin(.3) + (i / 4 | 0) * -.18], s: [1, 1, .5] }, 12) } });
  const bt = document.createElement('canvas'); bt.width = 2048; bt.height = 128; const boards = () => { const c = bt.getContext('2d'); c.fillStyle = '#180A04'; c.fillRect(0, 0, 2048, 128); c.font = '400 84px Anton,sans-serif'; c.textBaseline = 'middle'; const w = ['TECTO MARK', 'BOOK YOUR SLOT', 'TECTO MARK', 'SPLIT THE BILL']; w.forEach((x, i) => { c.fillStyle = i % 2 ? '#fff' : '#FFD23F'; c.fillText(x, 60 + i * 512, 68, 420) }); bt.ver = (bt.ver || 0) + 1 }; boards(); document.fonts?.load('40px Anton').then(boards);
  const board = G3.mesh(b => b.tex(17, 1.06, { p: [0, .55, -5.5] }));
  const keeper = G3.mesh(b => { b.c('#ffcf24', .5).lathe([[0, .72], [.3, .72], [.36, .82], [.42, 1.35], [.3, 1.62], [.12, 1.7], [0, 1.7]], { s: [1, 1, .68] }, 30); b.c('#180A04', .45).lathe([[0, .55], [.33, .55], [.35, .8], [0, .8]], { s: [1, 1, .72] }, 26); for (const s of [-1, 1]) { b.c('#a8683f', .45).tube([[s * .18, .6, 0], [s * .27, .32, .03]], .115); b.c('#ffcf24', .5).tube([[s * .27, .36, .03], [s * .32, .1, 0]], .1); b.c('#180A04', .7).box(.2, .15, .38, .06, { p: [s * .33, .08, .07] }); b.c('#ffcf24', .5).tube([[s * .36, 1.5, 0], [s * .66, 1.55, .05], [s * .85, 1.95, .1]], .105); b.c('#ffffff', .6).sphere(.17, { p: [s * .9, 2.1, .11], s: [1, 1.2, .8] }, 16) }
    b.c('#a8683f', .45).cyl(.11, .2, { p: [0, 1.74, 0] }); b.sphere(.265, { p: [0, 2, 0], s: [1, 1.08, 1] }); b.c('#120c10', .5).sphere(.285, { p: [0, 2.06, -.05] }); b.c('#120c10', .5); for (const s of [-1, 1]) b.sphere(.032, { p: [s * .095, 2, .255] }, 10) });
  const ring = G3.mesh(b => b.c('#ffffff', .2, { em: 1 }).torus(.3, .03, {}, 2 * PI, 40, 8));
  let g = 0, k = 0, busy = false, a = 0, b2 = 0, fl = 0, T0 = null, dive = 1, kx = 0, kr = 0, ky = 0, cheer = 0, over = null, roll = 0, land = [0, 0, 0]; const md = G3.mood('#FF6B2C');
  const V = G3.view(q('cv'), { fov: 32, eye: [0, 2, 14], at: [0, 1.6, 0], floor: false, span: 8.5, centre: [0, 1.5, 0], sway: 2.4, sun: [-.55, 1, .6], sunColor: [1.25, 1.08, .84], sky: md.sky, ground: [.2, .24, .16], resize: V => { const m = V.a < 1.5; V.eye = [0, m ? 2.9 : 2.3, m ? 7 / (.287 * V.a) * .56 + 1.5 : 15.8]; V.at = [0, m ? 1.4 : 2, 0] },
    frame(dt, t, V) {
      V.draw(pitch, [0, 0, 0]); V.draw(stand, [0, 0, 0], [0, 0, 0], 1, { noShadow: 1 }); V.draw(board, [0, 0, 0], [0, 0, 0], 1, { tex: bt, noShadow: 1 }); cheer *= Math.exp(-dt * 1.1); cr.forEach((c, i) => V.draw(c, [0, Math.max(0, Math.sin(t * (3 + cheer * 7) + i * 2.1)) * (.05 + cheer * .42), 0], [0, 0, 0], 1, { noShadow: 1 }));
      V.draw(goal, [0, 0, 0]); V.draw(net, [0, 0, 0], [0, 0, 0], 1, { blend: 1 }); for (const s of [-1, 1]) V.glow([s * 7.6, 6.1, -4.2], 7, [1, .8, .45], .6);
      const e = 1 - Math.exp(-dt * 9), go = busy && fl > .12; kx += ((go ? (dive - 1) * 1.7 : Math.sin(t * 1.7) * .22) - kx) * e; kr += ((go ? (1 - dive) * 1.05 : Math.sin(t * 3.4) * .03) - kr) * e; ky += ((go ? (dive === 1 ? .32 : .4) : Math.abs(Math.sin(t * 3.4)) * .05) - ky) * e; V.draw(keeper, [kx, ky, .35], [0, 0, kr]);
      let p = [0, .23, 7]; if (T0) { fl += dt / .5; if (fl < 1) { const u = fl; p = [T0.x * u, .23 + (T0.y - .23) * u + Math.sin(u * PI) * .55, 7 - (7 - T0.z) * u]; land = [...p]; T0.v = [T0.saved ? -T0.x * .8 + (dive - 1) : 0, T0.saved ? 2 : 0, T0.saved ? 5 : -.6] } else { T0.v[1] -= 12 * dt; for (let i = 0; i < 3; i++) land[i] += T0.v[i] * dt; if (land[1] < .23) { land[1] = .23; T0.v[1] *= -.45 } if (!T0.saved) land[2] = Math.max(-1.35, land[2]); p = land } roll -= dt * 15 } V.draw(TM.obj('turf'), p, [roll, .4, 0], .245);
      if (over && !busy) V.draw(ring, [over[0], over[1], .1], [0, 0, 0], 1 + Math.sin(t * 6) * .06, { noShadow: 1 });
    } });
  const shoot = (x, y) => { if (busy) return; if (k === 5) g = k = 0; busy = true; k++; const side = x < -1 ? 0 : x > 1 ? 2 : 1; dive = Math.random() * 3 | 0; const saved = dive === side; fl = 0; T0 = { x, y, z: saved ? .55 : -.4, saved, v: [0, 0, 0] };
    a = setTimeout(() => { if (!saved) { g++; cheer = 1 } q('gs').textContent = g + ' of 5'; q('pd').textContent = 4 + g + ' of 10'; q('cl').textContent = TM.inr((4 + g) * 120); q('ms').textContent = k === 5 ? `Full time: ${g} of 5. Shoot again to restart.` : saved ? 'Saved. Try another corner.' : 'Goal! One more ₹120 is in.' }, 500);
    b2 = setTimeout(() => { T0 = null; roll = 0; busy = false }, 1500) };
  const aim = e => { const p = V.plane(V.ray(e.clientX, e.clientY), 2, 0); return p && [Math.min(2.7, Math.max(-2.7, p[0])), Math.min(2.45, Math.max(.35, p[1]))] };
  q('cv').addEventListener('pointermove', e => { over = e.pointerType === 'mouse' ? aim(e) : null }); q('cv').addEventListener('pointerleave', () => { over = null }); q('cv').addEventListener('click', e => { const p = aim(e); if (p) shoot(...p) });
  el.querySelectorAll('[data-x]').forEach(e => e.addEventListener('click', () => shoot(+e.dataset.x + (Math.random() - .5) * .5, .6 + Math.random() * 1.7)));
  return () => { clearTimeout(a); clearTimeout(b2); V.destroy() };
}};
